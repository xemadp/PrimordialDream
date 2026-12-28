import { homeland, localName, cultures, ancestry } from './regions.mjs';
import { occupation } from './work.mjs';
import { picker, validateSeed } from './random.mjs';
import { pressures, incidents, affinities, families, ties, traits, mentors, additions } from './content.mjs';

export function identity(personSeed) {
  personSeed = validateSeed(personSeed);
  const pick = picker(personSeed);
  const place = homeland(pick);
  const used = new Set();
  const race = ancestry(pick, place.culture);
  const name = localName(pick, place.culture, used);
  const age = pick(Array.from({length: 37}, (_,i) => 28 + i));
  const temperament = pick(traits);
  const roles = [pick(families), pick(mentors)];
  const count = pick([3,4,5,6,7]);
  while (roles.length < count) roles.push(pick(ties.filter(r => !roles.includes(r))));

  const relationships = roles.map((role, id) => {
    const culture = id >= 2 && pick([0,1,2,3,4]) === 0 ? pick(cultures) : place.culture;
    const other = localName(pick, culture, used);
    const seniority = id === 1 ? 16 : id !== 0 ? 0
      : role.startsWith('grand') ? 42 : role.startsWith('older') ? 4 : pick([20,25,30]);
    return { id, role, race: id === 0 ? race : ancestry(pick,culture), culture, name: other, birthOffset: 0 - seniority, status: 'alive', attitudes: [] };
  });
  return { personSeed, name, race, age, relationships, place,
    belief: pick(['observant','doubtful','devout','indifferent','lapsed']),
    traits: [temperament, pick(traits.filter(t => t !== temperament))],
    ...occupation(pick, place), means: pick(['in debt','barely fed','getting by','comfortable']),
    home: pick(['a room behind the bakery','a tower with no roof','a house on the old road','a widow’s spare room','a courtyard full of cousins','a rented attic','a room above the stables','a house shared with two families']) };
}


function adultOptions(person, tie) {
  const pool = [...additions.adult,'burial','flight','refusal','betrayal','care','bread','pardon','festival','oath'];
  if (person.belief === 'devout') pool.push('fast','pilgrim','rite');
  if (person.belief === 'doubtful') pool.push('sign','decree','pilgrim');
  if (['in debt','barely fed'].includes(person.means)) pool.push('debt','refusal','bread');
  if (tie.role === 'former lover') return ['parting','invitation',...additions.love];
  return pool;
}

export function biography(personSeed) {
  const p = identity(personSeed);
  const pick = picker((personSeed ^ 0x7f4a7c15) >>> 0);
  const history = [];
  function record(age, tie, kind) {
    const [fact, , first, second] = incidents[kind];
    const id = history.length;
    history.push({ id, age, tie: tie.id, kind, fact });
    tie.attitudes.push({ source: id, feelings: [first, second] });
    if (kind === 'burial') tie.status = 'dead';
    if (kind === 'flight') tie.status = 'absent';
    if (['refusal','betrayal','parting','disown'].includes(kind)) tie.status = 'estranged';
    if (['reunion','pardon'].includes(kind)) tie.status = 'reconciled';
  }
  record(8, p.relationships[0], pick(['summer','vigil','rite',...additions.child]));
  record(15, p.relationships[1], pick(['lesson','rebuke',...additions.youth]));
  // One adult encounter per tie. Reserve the most recent for a current concern.
  const remaining = [...p.relationships];
  while (remaining.length) {
    const tie = pick(remaining);
    remaining.splice(remaining.indexOf(tie), 1);
    const age = p.age - Math.floor(remaining.length * (p.age - 19) / p.relationships.length);
    const options = adultOptions(p, tie);
    const unused = options.filter(k => !history.some(e => e.kind === k));
    record(age, tie, pick(unused.length ? unused : options));
  }
  // Some ties have a later consequence. Never revisit a burial as a living encounter.
  const consequences = {
    betrayal:['pardon','disown'], refusal:['pardon','trial'], flight:['reunion'],
    debt:['bargain','pardon'], oath:['care','betrayal'], shelter:['trial','reunion'],
    famine:['bread','theft'], truce:['festival','betrayal'], care:['burial','pardon'],
    flood:['shelter','reunion'], theft:['trial'], fire:['debt'], secret:['parting'],
  };
  const causes = history.filter(e => consequences[e.kind]);
  if (causes.length) {
    const cause = pick(causes);
    const latest = history.at(-1);
    latest.age--;
    const start = history.length - 1;
    for (let i=start-1; i>=2 && history[i].age >= history[i+1].age; i--) history[i].age--;
    record(p.age, p.relationships[cause.tie], pick(consequences[cause.kind]));
    history.at(-1).cause = cause.id;
  }
  const memories = history.filter(e => e.id === 0 || e.id >= history.length-4 || pick([true,false]))
    .slice(-8).map(e => ({
      source: e.id, detail: e.kind === 'spell' ? p.place.magic : e.kind === 'observance' ? p.place.custom : incidents[e.kind][1], yearsAgo: p.age - e.age,
      clarity: pick(['fragmentary','vivid','uncertain']),
    }));
  return remember(p,history,memories);
}

export function remember(p,history,memories) {
  const emotions = {};
  for (const e of history) {
    const feelings = p.relationships[e.tie].attitudes.find(a => a.source === e.id).feelings;
    for (const [rank, feeling] of feelings.entries()) {
      const entry = emotions[feeling] ??= { strength: 0, sources: [] };
      entry.sources.push(e.id);
      entry.strength += (rank ? 1 : 2) + (p.age - e.age <= 3 ? 2 : 0);
    }
  }
  return { ...p, history, memories, emotions };
}

export function life(personSeed) {
  return prioritize(biography(personSeed));
}

export function prioritize(p) {
  const candidates = p.memories.map(memory => {
    const { source } = memory;
    const event = p.history[source];
    const [want, fear] = event.motive ?? pressures[event.kind];
    const feelings = p.relationships[event.tie].attitudes.find(a => a.source === source).feelings;
    const affinity = p.traits.filter(t => feelings.some(f => affinities[t].includes(f))).length;
    const weight = 1 + (memory.attachment??0) + (memory.echo?.strength??0) + (event.dream?4:0) + (event.night!==undefined && memory.yearsAgo<=2 ? 6 : 0) + (event.publicId ? 4 : 0) + affinity * 2 + (memory.clarity === 'vivid' ? 1 : 0)
      + (memory.yearsAgo <= 3 ? 2 : 0) + Math.min(3, Math.floor(p.emotions[feelings[0]].strength / 3));
    return { source, want, fear, feelings: [...feelings], weight };
  });
  candidates.sort((a,b) => b.weight - a.weight);
  const conflicts = candidates.slice(0,3);
  const shared = candidates.find(c => p.history[c.source].publicId);
  if (shared) return { ...p, conflicts: [shared,...candidates.filter(c => c !== shared).slice(0,2)] };
  return { ...p, conflicts };
}

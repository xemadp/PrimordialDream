import { geography, timeline } from './ages.mjs';
import { reading } from './generations.mjs';
import { snapshot, biographyAt } from './chronicle.mjs';
import { dreamScenes } from './scenes.mjs';
import { associations } from './associations.mjs';
import { continent, collectiveOmen } from './world.mjs';
import { inhabitant } from './inhabitants.mjs';
import { motifs } from './motifs.mjs';
import { picker, validateSeed } from './random.mjs';
import { life } from './person.mjs';
import { pressures } from './content.mjs';
export { picker, life };

// A consecutive archive of eight entries revisits one of its first seven people.
export function personFor(seed) {
  const pick = picker(seed);
  return seed % 8 === 7 ? seed - pick([1,2,3,4,5,6,7]) : seed;
}

const endings = {
  pulse: ['holdStill','count'], distance: ['chase','wait'], summer: ['answer','save'],
  ink: ['scrub','hide'], hands: ['release','work'], thread: ['cut','follow'], echo: ['reply','hush'],
};

export function choices(s) {
  if (s.ended) return [];
  if (s.change && s.encounter) return Object.keys(motifs[s.change][2]).map(action => ({ action, ended: true }));
  if (s.change) return endings[s.change].map(action => ({ action, ended: true }));
  if (!s.cue) return [{ action: 'recall', cue: true }];
  if (s.encounter) return [{ action: s.encounter, change: s.encounter }];
  if (!s.contact) {
    if (s.route === 'encounter') return s.possible.map(encounter => ({ action: 'approach', encounter }));
    const actions = [
    { action: 'touch', contact: 'palm' },
    { action: 'listen', contact: 'ear' },
    ];
    if (s.possible.includes('ink')) actions.push({ action: 'sign', contact: 'ink' });
    if (s.possible.includes('hands')) actions.push({ action: 'reach', contact: 'hands' });
    if (s.possible.includes('echo')) actions.push({ action: 'call', contact: 'echo' });
    return actions;
  }
  return s.possible.filter(change => ['palm','ear'].includes(s.contact)
    ? change !== 'hands' || s.contact === 'palm' : change === s.contact)
    .map(change => ({ action: change, change }));
}

export function simulate(person, pick, seed) {
  const conflict = pick(person.conflicts.flatMap(c => Array(c.weight).fill(c)));
  const event = person.history[conflict.source];
  const path = person.worldSeed === undefined || seed === undefined ? null : associations(person, conflict.source, seed);
  const possible = pressures[event.kind].slice(2);
  if (path?.links.length) {
    const shared = possible.filter(type => path.echoes.includes(type));
    if (shared.length) possible.splice(0, possible.length, ...shared);
    else if (path.form !== 'impossible') possible.push(...path.echoes);
  }
  const clarity = pick(['suggestive','suggestive','suggestive','direct','oblique']);
  const opening = pick(['room','home','trade','custom','pressure','trait','memory','street']);
  const route = possible.every(type => endings[type]) && pick([true,false,false]) ? 'door' : 'encounter';
  let state = { possible, route, feeling: conflict.feelings[0] };
  const events = [];
  while (events.length < 6) {
    const available = choices(state);
    if (!available.length) break;
    const next = pick(available);
    events.push(next);
    const { action, ...effects } = next;
    state = { ...state, ...effects };
  }
  return { ...(path && {path}), person, opening, source: conflict.source, clarity, events, state };
}

export function dreamFor(person, seed) {
  validateSeed(seed);
  const omen=person.worldSeed===undefined?null:collectiveOmen(person.worldSeed,seed);
  if(person.night!==undefined)return {...dreamScenes(person,seed),...(omen?{omen}:{})};
  return { ...(omen ? {omen} : {}), seed: validateSeed(seed), ...simulate(person, picker((seed ^ 0x9e3779b9) >>> 0), seed) };
}

export function generate(seed, personSeed = personFor(seed), worldSeed, night) {
  if(night!==undefined&&geography(worldSeed)){
    const data=reading(timeline(worldSeed,night),personSeed);
    if(!data)throw RangeError('Choose a living adult on this night');
    return dreamFor(data.reader,seed);
  }
  if(night!==undefined)return dreamFor(biographyAt(snapshot(worldSeed,night),personSeed),seed);
  if(worldSeed!==undefined) return dreamFor(inhabitant(continent(worldSeed),personSeed),seed);
  return dreamFor(life(personSeed), seed);
}


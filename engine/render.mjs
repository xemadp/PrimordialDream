import { picker } from './random.mjs';
import { motifs } from './motifs.mjs';
import { common } from './work.mjs';

const lines = {
  sign: () => 'I signed the paper where the old man pointed.',
  reach: () => 'I reached across the table for the last pair of hands still there.',
  call: role => `I called out for my ${role} until my throat was raw.`,
  touch: () => 'I laid my palm flat against the door.',
  listen: () => 'I put my ear to the door.',
  pulse: role => `Under the grain of the wood I could feel my ${role}’s pulse. It missed every third beat.`,
  holdStill: () => 'I held very still for the missing beat.',
  count: () => 'I counted the silence too, to make the numbers come out right.',
  distance: () => 'The door drew away from me down a passage that grew by the length of my arm.',
  chase: () => 'I ran until my lungs hurt. All that time I was close enough to smell the pitch in the wood.',
  wait: () => 'I sat down to wait. By dusk the door was the size of a stamp.',
  summer: () => 'Summer came through the keyhole in a thin green stream.',
  answer: () => 'I cupped my hands under it and called through to say it was enough, we had enough now.',
  save: () => 'I tried to carry some home in my mouth.',
  ink: role => `My ${role}’s name came up through the skin of my wrists in wet black letters.`,
  scrub: () => 'I rubbed until I could see the bone. The writing was smaller there.',
  hide: () => 'I pulled down my sleeves. Now everyone could read them.',
  hands: role => `My ${role}’s hands grew over mine like a second pair of gloves.`,
  release: () => 'I let go. They went on holding.',
  work: (_, trade) => `I went back to my work as ${article(trade)} ${trade}. For once I could do it with my eyes shut.`,
  thread: role => `A red thread ran from my cuff through the keyhole. I felt my ${role} tug twice.`,
  cut: () => 'I bit it through. Someone on the other side cried out.',
  follow: () => 'I followed it on my knees until I came to the inside of my own sleeve.',
  echo: role => `My ${role} called my name in the voice I had when I was eight.`,
  reply: () => 'I answered in the careful voice adults use with a child they have found alone.',
  hush: () => 'I covered my mouth. The calling stopped.',
};



const article = noun => /^[aeiou]/i.test(noun) ? 'an' : 'a';

function introduce(d, pick, conflict) {
  const { place, home, trade, trace = common[trade] ?? 'the familiar ache in my hands', traits } = d.person;
  const { room, town, size = 'town', custom = place.detail } = place;
  const job = article(trade) + ' ' + trade;
  const trait = pick(traits);
  const { want, fear } = conflict;
  const voice = {
    room: [`The ${room} in ${town} again.`,`At first all I could see was the roof of the ${room}.`,`It was getting late in the ${room}.`,`There was no one in the ${room} but me.`],
    home: [`Home was still ${home}.`,`Back then I lived in ${home}.`,`I knew the way back to ${town} in my sleep.`,`It was the hour before dawn in ${town}.`],
    trade: [`What I remember best is ${trace}.`,`I was ${job} again, back in ${town}.`,`Somewhere in ${town} a voice was asking for the ${trade}.`,`I must have been at work. I remember ${trace}.`,`How many years had I been ${job} by then?`,`People in ${town} still called me the ${trade}.`],
    custom: [custom,...(place.faith ? [`In ${town} the elders taught us this. ${place.creed}`,place.magic] : []),`That was the way of it in ${town}. ${custom}`,`I remembered an old custom. ${custom}`],
    pressure: [`All I wanted was to ${want}.`,`I kept thinking about ${fear}.`,`There was still time to ${want}.`,`Even then I was afraid of ${fear}.`,`I wanted to ${want}. I couldn't say it aloud.`],
    trait: [`People said I was ${trait}. That night I believed them.`,`In ${town} I had a reputation for being ${trait}.`,`I was trying, for once, to be less ${trait}.`,`“Too ${trait},” they used to say of me.`],
    street: [`No one in the ${size} seemed to be awake.`,`It was market day in ${town}.`,`The whole ${size} smelled of rain.`,`I could see all of ${town} from where I stood.`],
    memory: [''],
  };
  return pick(voice[d.opening]);
}

export function render(d) {
  const { person, source, clarity, events, state } = d;
  const { history, relationships, memories, trade } = person;
  const event = history[source];
  const { role, name } = relationships[event.tie];
  const detail = memories.find(m => m.source === source).detail;
  const pick = picker((d.seed ^ (person.worldSeed===undefined?0:Math.imul(person.personSeed,0x9e3779b1)) ^ 0x54a839bd) >>> 0);
  const scene = introduce(d, pick, person.conflicts.find(c => c.source === source));
  const recall = pick([`I thought of ${name}, my ${role}.`,`My ${role}. ${name}.`,
    `It was ${name} I remembered first.`,`I couldn't get my ${role} out of my head.`,
    `For a moment I could almost see ${name}.`,`I remembered my ${role} then.`,
    `How long had it been since I'd heard the name ${name}?`]);
  const fact = clarity === 'direct' ? pick([`I remembered how I ${event.fact}.`,`It was the year I ${event.fact}.`]) : '';
  const recollection = (clarity === 'suggestive' && pick([true,false])
    ? [detail, recall] : [recall,fact,clarity === 'oblique' ? '' : detail]).filter(Boolean).join(' ');
  function describe(e) {
    if (e.action === 'recall') return recollection;
    if (state.encounter && (e.encounter || e.change || e.ended)) {
      const [approach, change, endings] = motifs[state.encounter];
      const phrase = e.encounter ? approach : e.change ? change : endings[e.action];
      return phrase.replaceAll('{role}',role).replaceAll('{name}',name);
    }
    return lines[e.action](role,trade);
  }
  const transition = events.findIndex(e => e.change);
  const fragments = [scene,...events.map(describe)].filter(Boolean);
  if(d.omen) fragments.push(d.omen);
  if (transition < 0 || !scene) return fragments.join(' ');
  return [fragments.slice(0,transition+1).join(' '),fragments.slice(transition+1).join(' ')].join('\n\n');
}

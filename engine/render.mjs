import { narrate } from './language.mjs';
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

export function render(d,variant=0) {
  if(d.scenes)return narrate(d,variant);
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
  if (d.path && d.path.form !== 'single') return tell(d, scene, detail, name, describe, pick);
  const transition = events.findIndex(e => e.change);
  const fragments = [scene,...events.map(describe)].filter(Boolean);
  if(d.omen) fragments.push(d.omen);
  if (transition < 0 || !scene) return fragments.join(' ');
  return [fragments.slice(0,transition+1).join(' '),fragments.slice(transition+1).join(' ')].join('\n\n');
}

const visions = {
  pulse:'The wood of the bed was alive. Every third heartbeat went missing.',
  distance:'There was a field growing between us. Another sprang up each time I moved.',
  summer:'People were swimming in the hollow of my hand. It was still summer there.',
  ink:'A name was coming up through the skin of my arm, one swollen letter at a time.',
  hands:'I was holding a cup in someone else’s hands.',
  thread:'A red thread had grown through the skin of my ankle. Someone was pulling at the other end.',
  echo:'Someone at the bottom of the well had the voice I lost at eight.',
  tide:'I could tell by the tide when the sleeper beside me drew breath.',
  shadow:'My shadow was standing on the other side of the room.',
  mask:'Inside the bowl of a spoon I wore a face that kept slipping off.',
  ash:'A little person made of ash was taking shape on the sill.',
  gold:'The coins on the table were all the same person growing old.',
  sky:'The sky hung so low I could read the handwriting on it.'
};

const returns = {
  pulse:'In the morning light the bed was empty. Something under the floor was counting.',
  distance:'When I looked down, the whole distance lay folded in my shoe.',
  summer:'There was a little winter left under each nail.',
  ink:'By then I could read the name through my clothes.',
  hands:'On the latch, two sets of fingerprints. Both mine.',
  thread:'The seam of my coat had begun to bleed.',
  echo:'Someone behind my teeth was learning to speak.',
  tide:'At low tide my pillow was covered in shells.',
  shadow:'At noon there were two dark places at my feet.',
  mask:'My face was still warm on the other side.',
  ash:'A grey thumbprint appeared on the inside of the glass.',
  gold:'There was one coin left. On both sides, the back of a head.',
  sky:'A scrap of blue caught in my collar and sang.'
};

function tell(d, scene, detail, name, describe, pick) {
  const {person, path, state} = d;
  const fragments = [];
  let previous = person.history[d.source];
  for (const link of path.links) {
    const next = person.history[link.source];
    const memory = person.memories.find(m => m.source === next.id);
    const bridge = link.via === 'consequence'
      ? (next.age > previous.age ? 'After that, time went by in a rush.' : 'It was before all that.')
      : link.via === 'person'
        ? pick(['The years slipped out of order.', 'The light changed around us.', 'I knew that silence.'])
        : pick(['I knew the feeling from somewhere.', 'I had felt it once before.']);
    fragments.push(bridge, memory.detail);
    previous = next;
  }
  const [approach, change, ending] = d.events.slice(1).map(describe);
  const memory = [detail, ...fragments].join(' ');
  const recognition = pick(['Only then did I know who it was. ', 'It came to me all at once. ', 'I could say the name again. ']) + name + '.';
  const veiled = text => text.replaceAll(name, 'someone').replaceAll('my '+person.relationships[person.history[d.source].tie].role, 'the stranger');
  let parts;
  if (path.form === 'impossible') {
    const vision = state.route === 'door' ? change : pick([change, visions[state.change]]);
    parts = [[vision, ending], [memory]];
  } else if (path.form === 'recognition') {
    parts = [[memory, veiled(approach)], [veiled(change), recognition, ending]];
  } else {
    parts = [[scene, memory, approach], [change, ending, returns[state.change]]];
  }
  if (d.omen) parts[1].push(d.omen);
  return parts.map(part => part.filter(Boolean).join(' ')).join('\n\n');
}

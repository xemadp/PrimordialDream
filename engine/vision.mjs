// The first word names the silhouette. Inflections and related objects share it.
const families=[
  'key keys lock locks locked',
  'bell bells belfry ringing rang chime clapper',
  'mirror mirrors glass reflection reflected brass',
  'lamp lamps lantern light oil',
  'bowl bowls cup cups kettle milk tea empty',
  'thread threads knot cord rope string wire unravelled silk yarn',
  'chain chains links hinge iron lift',
  'seal seals stamp stamped wax crown king queen ruler royal',
  'boat boats ferry sail sailcloth harbour ship oar pirates',
  'quill brush ink pen writing wrote letters',
  'comb combs hair teeth shearing',
  'ring rings wedding bride married marriage finger fingers buckle',
  'flute whistle song sing singing sung music voice',
  'candle candles wick flame match taper burnt fire burned furnace burning',
  'stone stones rock brick mountain mountains rock crystal salt wedge ore',
  'spoon spoons soup kitchen',
  'cross grave graves graveyard funeral burial dead death died abbey chapel altar god prayer faithful',
  'gear wheel mill works machinery foundry',
  'mask masks face faces mouth lips cheek skull smile smiled',
  'weight scales scale weighed measure measuring',
  'nail nails pin rivet hammer needle',
  'horse mare horses saddle hoof rider spur',
  'flag banner flags camp army war guard soldiers cloth rag sleeves linen coat shirt',
  'bow bowstring',
  'blade knife sword spear arrowhead arrow cut wound blood wounded raid',
  'harp strings',
  'tooth bone bones jaw',
  'moth moths cocoon cocoons wings insect insects butterfly',
  'tree trees seed seeds pod roots root branches leaves leaf oak garden orchard wood forest yew thorn',
  'bread loaf crumb crumbs grain flour hungry hunger sack wheat harvest loaves',
  'cradle bed sleep slept baby child boy girl daughter son birth little newborn',
  'coin coins penny button copper gold debt money paid tithe',
  'spade shovel digging dug earth mud soil clay pit pits',
  'fish sea ocean flood waves wave tide river water flooded rain brine shore',
  'boot foot feet barefoot shoe boots walked walking step steps',
  'page book books paper name names read reading',
  'apple fruit pear pomegranate berries',
  'door doors doorway gate window windows opening room threshold house home stairs',
  'bird birds rook crow gull pigeon pigeons hawk woodpecker flew flying feather',
  'eye eyes blink blinks looked saw watch watched watching',
  'hand hands palm palms knuckles fist arm held touched',
  'heart hearts beat pulse chest ribs love loved breath',
  'star stars sky night moon sun dawn wish'
];
const signs=new Map();
for(const group of families){
  const words=group.split(' ');
  for(const word of words)signs.set(word,words[0]);
}
export const emblems={
  pulse:'heart',distance:'boot',summer:'apple',ink:'quill',hands:'hand',thread:'thread',
  echo:'flute',tide:'fish',shadow:'eye',mask:'mask',ash:'candle',gold:'coin',sky:'star',
  threshold:'door',double:'mirror',winter:'stone',hunger:'bread',age:'tree',gravity:'bird',
  root:'tree',hollow:'cradle',ordinary:'eye'
};
const moods={
  fever:/blood|fire|burn|furnace|angry|anger|fury|rage|raid|war\b|hurt|wound|ash|heat|shame|panic|guilt/,
  frost:/cold|frost|snow|winter|ice\b|fear|afraid|dread|scared|shiver|terrifi|anxi|uneasy/,
  mourning:/death|dead|died|burial|grave|funeral|mourn|grief|cry|loss|lost|sad|lonely|tears|missed|regret|longing/,
  amber:/gold|sun|warm|summer|love|hope|glad|joy|happy|relief|bread|kind|tender|wedding|affection/,
  jade:/tree|leaf|leaves|grass|green|garden|root|river|sea\b|water|tide|rain|calm|peace|envy/
};
const actions={
  gravity:/fell straight up|float|rising|rose into|upward|flew/,
  thread:/thread|unravel|tied|tying/,root:/roots?|branches|grew into/,
  pulse:/heartbeat|heart|pulse|beat\b/,echo:/echo|voice|called|knock|rang|sang|heard|singing/,
  double:/halves|split|double|twice|twin/,shadow:/shadow|followed|chased/,
  ink:/spell|letters|writing|ink\b/,threshold:/opened|doorway|gate/,
  winter:/snow|frost|winter/,ash:/ash\b|burn|fire|flame/,gold:/coins|gold/,
  tide:/tide|waves?|flood|sank/,sky:/stars|sky/,hunger:/swallow|hungry|hunger/,
  distance:/miles?|distance|farther|further|vanish/,mask:/face|mask/,age:/years|aged/,
  hands:/hands?|fingers/,summer:/summer|afternoon/,hollow:/hollow|inside/
};
function anchored(rules){
  return Object.entries(rules).map(([name,re])=>[name,new RegExp('\\b(?:'+re.source+')')]);
}
const feelings=anchored(moods),motions=anchored(actions);
function match(rules,line){
  return rules.find(([,re])=>re.test(line))?.[0];
}
function hash(text){
  let h=2166136261;
  for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);
  return h>>>0;
}
function symbols(line){
  return (line.toLowerCase().match(/[a-z]+/g)||[]).map(w=>signs.get(w)).filter(Boolean);
}
function rank(items){
  const counts=new Map();
  for(const item of items)counts.set(item,(counts.get(item)||0)+1);
  return [...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a));
}

// Paragraphs follow the narrator's scene order. Keep dialogue punctuation intact.
export function visions(d,prose){
  const region=d.person.place?.culture;
  const identity=[d.person.worldSeed,d.person.personSeed,d.person.night,d.seed].join('/');
  const parts=[];
  for(const [i,paragraph] of prose.trim().split(/\n\s*\n/).entries()){
    const scene=d.scenes?.[i]??d.state??{};
    for(const text of paragraph.split(/(?<=[.!?])\s+|(?<=[.!?]”)\s+(?![a-z])|\n+/).filter(Boolean)){
      const line=text.toLowerCase();
      const effect=match(motions,line)??scene.change??'ordinary';
      const mood=match(feelings,line)??match(feelings,String(scene.feeling).toLowerCase())??match(feelings,effect)??'dusk';
      const visible=symbols(text);
      const anchor=symbols(scene.object??'');
      const motifs=[...new Set([...rank(visible),...anchor,emblems[effect]??'eye'])];
      const place=line+' '+(scene.location??'');
      const setting=/\bcave|\bpit\b|\bmine\b|underground|deep chapel|tunnel|shaft|furnace/.test(place)?'cavern':
        /tree|forest|wood\b|orchard|garden|branch/.test(place)?'grove':
        /\broom|window|hall\b|bed\b|house|gallery|chapel|abbey|porch|kitchen|arch\b/.test(place)?'arch':
        /\bsea\b|river|tide|shore|water|boat|harbour|ferry|flood/.test(place)?'sea':'vale';
      parts.push({text,region,effect,mood,setting,motifs,seed:hash(identity+'/'+i+'/'+text),
        rain:/rain|storm|wet|tears/.test(line),companion:/\b(we|us|together|both|beside me)\b/.test(line)});
    }
  }
  if(!parts.length)return [];
  const dominant=k=>rank(parts.map(p=>p[k]))[0];
  const motifs=rank(parts.flatMap(p=>[p.motifs[0],...p.motifs.slice(0,2)]));
  return [{region,seed:hash(identity+prose),motifs,mood:dominant('mood'),setting:dominant('setting'),
    effect:dominant('effect'),rain:parts.some(p=>p.rain),companion:parts.some(p=>p.companion)},...parts];
}

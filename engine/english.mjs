const present={
  picked:'pick',retreated:'retreat',bent:'bend',wished:'wish',gave:'give',set:'set',backed:'back',wrapped:'wrap',wrote:'write',blotted:'blot',
  sprouted:'sprout',went:'go',clung:'cling',tilted:'tilt',saved:'save',swung:'swing',became:'become',
  slipped:'slip',froze:'freeze',breathed:'breathe',scraped:'scrape',ate:'eat',pulled:'pull',
  sent:'send',got:'get',returned:'return',cleaned:'clean',coiled:'coil',ended:'end',bled:'bleed',
  stained:'stain',lingered:'linger',caught:'catch',snagged:'snag',circled:'circle',darkened:'darken',
  stayed:'stay',settled:'settle',hung:'hang',showed:'show',led:'lead',appeared:'appear',
  lost:'lose',worked:'work',told:'tell',listened:'listen',slept:'sleep',weighed:'weigh',checked:'check',smoothed:'smooth',
  knelt:'kneel',traced:'trace',sat:'sit',ran:'run',
  beat:'beat',moved:'move',filled:'fill',began:'begin',grew:'grow',unravelled:'unravel',answered:'answer',
  rose:'rise',cast:'cast',had:'have',burned:'burn',broke:'break',opened:'open',split:'split',swallowed:'swallow',
  aged:'age',fell:'fall',put:'put',lay:'lie',held:'hold',counted:'count',marked:'mark',walked:'walk',
  leaned:'lean',covered:'cover',pressed:'press',read:'read',offered:'offer',let:'let',followed:'follow',
  tied:'tie',knocked:'knock',asked:'ask',waited:'wait',hurried:'hurry',stood:'stand',turned:'turn',
  sheltered:'shelter',blew:'blow',sorted:'sort',reached:'reach',made:'make',looked:'look',hid:'hide',
  tried:'try',warmed:'warm',scratched:'scratch',fed:'feed',kept:'keep',felt:'feel',climbed:'climb',
  called:'call',wiped:'wipe',heard:'hear',found:'find',came:'come',saw:'see',smelled:'smell',
  carried:'carry',left:'leave',spoke:'speak',said:'say',took:'take',wanted:'want',needed:'need',
  watched:'watch',noticed:'notice',woke:'wake',recognized:'recognize',remembered:'remember',tasted:'taste'
};
export const cap=s=>s[0].toUpperCase()+s.slice(1);
export const article=s=>(/^(?:[aeiou]|hour)/i.test(s)?'an ':'a ')+s;
const paired={
  'rose and fell with a tide of its own':['rise and fall with a tide of their own','rises and falls with a tide of its own'],
  'knocked twice and waited':['knock twice and wait','knocks twice and waits'],
  'gave two knocks and waited':['give two knocks and wait','gives two knocks and waits'],
  'climbed in and shut the opening':['climb in and shut the opening','climbs in and shuts the opening'],
  'got inside and shut the opening':['get inside and shut the opening','gets inside and shuts the opening']
};
export function verb(phrase,now,singular){
  if(!now)return phrase;
  if(paired[phrase])return paired[phrase][Number(singular)];
  if(phrase.startsWith('was '))return (singular?'is':'are')+phrase.slice(3);
  const result=phrase.replace(/^\w+/,word=>{
    const v=present[word];
    if(!v)return word;
    if(!singular)return v;
    if(v==='have')return 'has';
    if(/[^aeiou]y$/.test(v))return v.slice(0,-1)+'ies';
    return v+(/(ch|sh|s|x|o)$/.test(v)?'es':'s');
  });
  return result.replace('it had been left','it was left').replace('until it came close','until it comes close')
    .replace('until they stung','until they sting').replace('until the floor stopped','until the floor stops')
    .replace('that went on walking','that goes on walking').replace('that walked away','that walks away');
}

export function placeAt(place){
  if(/^the (road |steps |roof |bridge|high bridge|stairs|funeral ferry|furnace bridge|root bridge|abbey porch|casting floor|tea terraces|petition steps|upper gallery)/.test(place))return 'on '+place;
  if(/^the (edge |foot |end |mouth |back |ore scales|horse lines|petition steps|cistern )/.test(place))return 'at '+place;
  return 'in '+place;
}

export function voiceFor(person,view,now){
  const third=view==='third', group=view==='we';
  const male=person.gender==='male';
  return {
    subject:third?(male?'he':'she'):view,
    object:third?(male?'him':'her'):group?'us':'me',
    possessive:third?(male?'his':'her'):group?'our':'my',
    be:now?(third?'is':group?'are':'am'):group?'were':'was',
    adapt:phrase=>phrase.replace(/\bmyself\b/g,third?(male?'himself':'herself'):group?'ourselves':'myself')
      .replace(/\bmy\b/g,third?(male?'his':'her'):group?'our':'my')
      .replace(/\bour\b/g,third?'their':'our').replace(/\bme\b/g,third?(male?'him':'her'):group?'us':'me')
  };
}

// A local deck for each construction, independent of the words filling its slots.
export function rotation(pick){
  const history=new Map();
  return (key,choices)=>{
    const recent=history.get(key)??[];
    const available=choices.map((_,i)=>i).filter(i=>!recent.includes(i));
    const index=available.length?pick(available):recent.slice().reverse().find(i=>i<choices.length);
    history.set(key,[index,...recent].slice(0,Math.min(4,choices.length-1)));
    return choices[index];
  };
}

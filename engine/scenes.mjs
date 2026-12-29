import { apparition } from './bestiary.mjs';
import { stream } from './world.mjs';
import { associations } from './associations.mjs';
import { pressures } from './content.mjs';
import { changes, conversations, landscapes, tokens, echoes, gestures, exchanges, threads, passage } from './imagery.mjs';

const hundred=Array.from({length:100},(_,i)=>i);
const extra=['threshold','double','winter','hunger','age','gravity','root','hollow'];
const natural={
  summer:['echo','threshold'], wave:['tide','hollow'], mourning:['echo','ash','shadow'],
  raid:['ash','tide'], wedding:['thread','double'], birth:['hands','pulse'], debt:['gold','ink'],
  tithe:['hands','ink','gold'], miracle:['tide','echo'], curse:['root','hunger'], hunger:['hunger','gold'],
  fire:['ash'], burial:['echo','shadow'], childhood:['echo'], vigil:['sky','shadow']
};
const settings=['the foot of the stairs','a low room over the ovens','the edge of the market','a house with a split lintel',
  'the room where the sick slept','a walled garden','the public baths','a yard full of sheets','the back of the shrine',
  'the upper gallery','a roofless court','a narrow bed','the dye house','the road to the cemetery','the gatehouse',
  'the empty stalls','a flooded cellar','the end of the lane','the high bridge','a shop full of mirrors',
  'the steps below the cistern','a kitchen under the chapel','a room lined with felt','a deserted inn'];
function voiceOf(p){
  const pick=stream(p.worldSeed,p.personSeed,3241);
  const sparse=p.traits.some(t=>['guarded','practical','solitary','secretive'].includes(t));
  const style=pick(['journal','journal','journal',sparse?'terse':'lyrical','terse','lyrical','plain']);
  return {style,frank:!sparse&&pick([true,true,false]),sense:pick(['touch','sound','sight']),
    rhythm:pick(['short','flowing','uneven']),faith:p.belief==='devout'||p.belief==='observant'};
}
function theme(kind,feeling){
  if(['mourning','burial','exile'].includes(kind)||['grief','longing'].includes(feeling))return 'loss';
  if(['debt','tithe','hunger','levy','bread','famine'].includes(kind))return 'debt';
  if(['care','birth','wedding'].includes(kind)||['affection','duty'].includes(feeling))return 'care';
  return ['dread','fear','shame','guilt'].includes(feeling)?'fear':'wonder';
}

export function dreamScenes(person,seed){
  const pick=stream(person.worldSeed,seed,person.personSeed^person.night^0x491fe);
  const voice=voiceOf(person);
  const source=pick(person.conflicts.flatMap(c=>Array(c.weight).fill(c.source)));
  const path=associations(person,source,seed);
  const sources=[source,...path.links.map(l=>l.source)];
  const roll=pick(hundred);
  const count=roll<5?0:roll<48?1:roll<83?2:roll<96?3:roll<99?pick([5,6,8]):pick([24,32,40]);
  const ordinary=pick(hundred)<12 && count<5;
  let form=count===0?'fragment':ordinary?'ordinary':pick(['journey','encounter','loop','awakening','recognition','return','journey','encounter']);
  if(count>=18)form='pilgrimage';
  if(count===1&&['loop','awakening','journey'].includes(form))form='vignette';
  const perspective=pick(['I','I','I','I','I','I','we','third','shift']);
  const tense=form==='pilgrimage'?'past':pick(['past','past','past','present']);
  const style=pick(hundred)<75?voice.style:pick(['terse','journal','lyrical']);
  const scenes=[];
  const used=new Set();
  const region=landscapes[person.place.culture];
  const places=[...settings,person.district,'the '+person.place.room,...region.map(item=>item[1])];
  const take=pool=>pool.splice(pool.indexOf(pick(pool)),1)[0];
  const memoryPool=person.memories.map(m=>m.source).filter(id=>!sources.includes(id));
  const craft=person.trace;
  const purpose=person.conflicts.find(c=>c.source===source);
  const journey=stream(person.worldSeed,seed,person.personSeed^person.night^0x92e);
  const usedSpeech=new Set();
  const recent=[];
  const crossings=[...passage];
  let quest,carry;
  for(let i=0;i<Math.max(count,1);i++){
    const id=sources[i]??(memoryPool.length?take(memoryPool):pick(sources));
    const event=person.history[id], tie=person.relationships[event.tie];
    const feeling=pick(tie.attitudes.find(a=>a.source===id).feelings);
    const kind=event.type??event.crisis??event.kind;
    const topic=theme(kind,feeling);
    const previous=scenes.at(-1);
    if(!i&&count>=5)quest=journey(threads[topic]);
    const crossing=quest&&crossings.length?take(crossings):null;
    const [noun,place,sound,texture]=pick(region);
    const sacred=['vigil','votive','observance','miracle','curse','rite','pilgrim'].includes(kind);
    const ritual=person.worship;
    const echo=person.memories[id].echo;
    const returns=echo&&echo.strength>=3&&(echo.anniversary||echo.stirred||journey([true,false]));
    const token=(returns?echo.token:event.token)??tokens[kind]??(sacred?[ritual.object,ritual.sound,ritual.substance]:null);
    const inheritance=echoes[previous?.change];
    const inherit=inheritance&&!used.has(inheritance[0])&&journey([true,true,false]);
    const [object,noise,substance]=inherit?inheritance:token&&!used.has(token[0])?token:[noun,sound,texture];
    used.add(object);
    const eligible=ordinary?['ordinary']:[...(natural[kind]??[]),...pressures[event.kind].slice(2),pick(extra)];
    const fresh=eligible.filter(change=>!scenes.some(s=>s.change===change));
    const pull=!inherit&&token&&object===token[0]?person.memories[id].pull:null;
    if(pull&&!ordinary)eligible.push(pull);
    const change=pull&&!ordinary?pull:pick(fresh.length?fresh:eligible);
    const [effect,...rest]=changes[change];
    const reaction=pick([0,1]);
    const response=rest[reaction];
    const residue=rest[reaction+2];
    const location=i&&form==='loop'?scenes[0].location:sacred?ritual.shrine:i&&places.length?take(places):place;
    const visitation=sacred&&!ordinary&&count>0?journey(['vow','gift','silence']):null;
    const scripts=[...conversations[topic],...exchanges[topic]].filter(lines=>!usedSpeech.has(lines[0]));
    const dialogue=pick(hundred)<(form==='encounter'?86:23)&&tie.age!==0&&scripts.length
      ?pick(scripts).slice(0,pick([1,2,2,4,6])):[];
    if(dialogue.length)usedSpeech.add(dialogue[0]);
    const motives=gestures[topic].filter(v=>!recent.includes(v));
    const gesture=motives.length&&journey(hundred)<(count>4?75:46)?journey(motives):null;
    if(gesture)recent.push(gesture);
    const attention=journey(['companion','texture','sound',voice.sense,'work','purpose']);
    const trace=(pull?person.memories[id].afterimage:null)??(attention==='work'&&!scenes.some(s=>s.trace)?craft:null);
    const goal=attention==='purpose'&&!scenes.some(s=>s.goal)?
      (person.plan&&event.record!==undefined&&person.plan.cause===event.record?person.plan.want:purpose.want):null;
    const lapse=i>0&&pick(hundred)<12;
    const via=path.links[i-1]?.via??(i?'residue':'source');
    scenes.push({id,relic:!inherit&&token&&object===token[0]?event.relic:undefined,recurring:!!returns&&object===echo.token[0],visitation,crossing,location,object,noise,substance,feeling,topic,via,carry,change,eligible,effect,response,
      residue,dialogue,lapse,kind,gesture,attention,trace,goal,inherit:!!inherit,recall:!lapse&&i<sources.length,
      viewpoint:perspective==='shift'?(i===0?'I':'third'):perspective});
    carry=residue;
  }
  if(!ordinary)scenes[0].figure=apparition(person,scenes[0],seed);
  return {person,source,path,seed,quest,scenes,voice,style,form,perspective,tense,
    clarity:scenes.some(s=>s.lapse)?'uncertain':'vivid',events:scenes};
}

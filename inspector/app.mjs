import { portrait } from './portrait.mjs';
import { atlas } from './atlas.mjs';
import { continent } from '../engine/world.mjs';
import { inhabitant } from '../engine/inhabitants.mjs';
import { generate, choices, dreamFor } from '../engine/dream.mjs';
import { render } from '../engine/render.mjs';
import { paint } from './sky.mjs';

const $ = id => document.getElementById(id);
// One grid unit is one pixel at the icons' native size.
const paths = {
  moon:'M6 1h7v2h-3v2H8v6h2v2h3v2h3v-2h2v-2h1v4h-2v2h-3v2H6v-2H3v-3H1V6h2V3h3z M15 2h2v2h2v2h-2v2h-2V6h-2V4h2z',
  star:'M9 1h2v5h2v2h2v1h4v2h-5v2h-2v2h-1v4H9v-5H7v-2H5v-1H1V9h5V7h2V5h1z',
  user:'M6 2h6v2h2v5h-2v2H6V9H4V4h2zM6 4v5h6V4z M4 12h8v2H4v4H2v-4h2z M15 11h2v3h3v2h-3v3h-2v-3h-3v-2h3z',
  book:'M0 3h7v1h2v1h2V4h2V3h7v14h-7v1H7v-1H0zM2 5v10h5v1h2V7H7V5zM11 7v9h2v-1h5V5h-5v2z',
  history:'M4 3h3V1h8v2h2v2h2v10h-2v2h-2v2H6v-2H3v-2H1v-3h2v2h2v2h2v1h7v-2h2v-2h1V7h-1V5h-2V3H8v2H6v2h2v2H1V2h2v3h1z M9 6h2v4h3v2H9z',
  shuffle:'M1 4h5v2h2v2H6v-2H1z M1 14h5v-2h2v-2h2V8h2V6h2V4h2V2h2v2h2v2h-2v2h-2V6h-2v2h-2v2h-2v2H8v2H6v2H1z M12 12h2v2h2v-2h2v2h2v2h-2v2h-2v-2h-2v-2h-2z',
  copy:'M1 1h12v3H3v9H1zM6 6h13v13H6zM8 8v9h9V8z',
  bookmark:'M3 1h14v18h-3v-2h-2v-2H8v2H6v2H3zM5 3v12h1v-2h2v-2h4v2h2v2h1V3z',
  pen:'M14 1h3v2h2v3h-3V4h-2zM12 4h2v2h2v2h-2v2h-2v2h-2v2H8v2H6v2H1v-5h2v-2h2V9h2V7h2V5h3z',
  download:'M9 1h2v9h2V8h2v3h-2v2h-2v2H9v-2H7v-2H5V8h2v2h2zM1 14h2v3h14v-3h2v5H1z',
  links:'M1 4h7v4H6V6H3v8h3v-2h2v4H1zM12 4h7v12h-7v-4h2v2h3V6h-3v2h-2zM5 9h10v2H5z',
  eye:'M0 9h2V7h2V5h3V3h6v2h3v2h2v2h2v2h-2v2h-2v2h-3v2H7v-2H4v-2H2v-2H0zM3 9v2h2v2h2v2h6v-2h2v-2h2V9h-2V7h-2V5H7v2H5v2zM7 7h6v6H7z',
  heart:'M1 5h2V3h5v2h4V3h5v2h2v6h-2v2h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3v-2H1zM4 6h3v2H4z',
  conflict:'M2 2h4v2h2v2h2v2h2V6h2V4h2V2h3v4h-2v2h-2v2h-2v2h2v2h2v2h2v2h-4v-2h-2v-2h-2v-2H9v2H7v2H5v2H1v-2h2v-2h2v-2h2v-2H5V8H3V6H2z',
  trace:'M1 1h6v2h11v8H4v5h9v-2h6v6h-6v-2H2V9h14V5H7v2H1z',
};
function icon(key) {
  return '<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges"><path d="'+paths[key]+'"/></svg>';
}
for(const el of document.querySelectorAll('[data-icon]')) el.outerHTML=icon(el.dataset.icon);
function add(parent,type,text){
  const el=document.createElement(type);
  el.textContent=text;
  parent.append(el);
  return el;
}
function inspect(d){
  const p=d.person;
  const panels=$('panels');
  panels.replaceChildren();
  function section(label,key,items){
    const detail=add(panels,'details','');
    const summary=add(detail,'summary',label);
    summary.insertAdjacentHTML('afterbegin',icon(key));
    for(const [title,body,action] of items){
      const line=add(detail,'p','');
      add(line,'b',title);
      line.append(body);
      if(action)add(line,'button',action.label).onclick=action.run;
    }
  }
  const who=e=>p.relationships[e.tie].name;
  const ref=id=>'Age '+p.history[id].age+' · '+who(p.history[id]);
  const mark=id=>id===d.source?' ✧ Selected':'';
  section('Biography','book',[
    [p.name+', '+p.age,p.race+' · '+p.trade+' · '+p.means+'\nLives in '+p.home],
    ['Traits',p.traits.join(' · ')],
    [p.place.faith,p.belief+'\n'+p.place.creed],
    ['Local magic',p.place.magic],
    [p.place.town,p.place.size+' · '+p.place.culture+'\n'+p.place.custom],
  ]);
  if(world){
    const e=p.history.find(e=>e.publicId);
    const town=world.towns[p.townId];
    const sibling=p.relationships[0];
    const other=inhabitant(world,sibling.personSeed);
    function perspective(person){
      for(let seed=0;seed<128;seed++){
        const reading=dreamFor(person,seed);
        if(person.history[reading.source].publicId===e.publicId && reading.clarity!=='oblique')
          return {label:'Read '+person.name+'’s dream · '+seed,run:()=>show(person.personSeed,seed)};
      }
    }
    section('Shared event','star',[
      [world.name+' · '+town.name+' · '+e.year,town.event.fact+' — '+town.event.institution],
      ...[p,other].map(person=>{
        const memory=person.history.find(h=>h.publicId===e.publicId);
        return [person.name+' · '+memory.access,memory.fact,perspective(person)];
      }),
    ]);
  }
  section('Relationships','links',p.relationships.map(r=>[r.name+' · '+r.role,
    r.race+' · '+r.status+' · '+r.culture+'\n'+r.attitudes.map(a=>'Age '+p.history[a.source].age+' · '+a.feelings.join(', ')).join('\n'),world && {label:'Visit '+r.name,run:()=>show(r.personSeed,d.seed)}]));
  section('Life history','history',p.history.map(e=>[ref(e.id)+mark(e.id),e.fact+(e.access?' · '+e.year+' · '+e.access:'')+(e.cause==null?'':'\nAfter '+p.history[e.cause].fact)]));
  section('Memories','eye',p.memories.map(m=>[ref(m.source)+mark(m.source),m.detail+'\n'+m.clarity]));
  section('Emotional landscape','heart',Object.entries(p.emotions).sort((a,b)=>b[1].strength-a[1].strength)
    .map(([f,v])=>[f+' · strength '+v.strength,v.sources.map(i=>ref(i)+' · '+p.history[i].fact).join('\n')]));
  section('Unresolved conflicts','conflict',p.conflicts.map(c=>[ref(c.source)+mark(c.source),
    'Want to '+c.want+'\nFear of '+c.fear+'\n'+c.feelings.join(' · ')+' · weight '+c.weight]));
  const {possible,feeling,route}=d.state;
  const state={possible,feeling,route};
  const action=e=>e.action+(e.encounter?' → '+e.encounter:'');
  section('Generation trace','trace',[
    ...(d.path ? [['Telling',d.path.form], ...d.path.links.map(link=>[
      ref(link.source)+' · '+link.via,p.memories.find(m=>m.source===link.source).detail
    ])] : []),
    ['Source · '+ref(d.source),p.history[d.source].fact+'\n'+feeling+' · '+d.clarity+'\nOpening · '+d.opening+'\nRoute · '+route],
    ...(d.omen?[['Collective dream',d.omen]]:[]),
    ...d.events.map(({action:name,...effects},i)=>{
      const eligible=choices(state).map(action);
      Object.assign(state,effects);
      return [(i+1)+' · '+name,'Eligible · '+eligible.join(', ')+'\n'+Object.entries(effects).map(([k,v])=>k+' → '+v).join(', ')];
    }),
  ]);
}
const storageKey='dream-inspector-03';
let world;
let journal={}, recent=[], d, key, timer;
function notify(msg){
  $('notice').textContent=msg;
  clearTimeout(timer);
  timer=setTimeout(()=>$('notice').textContent='',3500);
}
try { journal=JSON.parse(localStorage.getItem(storageKey)) || {}; }
catch { notify('Browser storage unavailable. Export your reviews before leaving.'); }
function sync(){
  $('count').textContent=Object.keys(journal).length;
  $('save').lastChild.textContent=journal[key]?'Saved':'Save';
  $('review').lastChild.textContent=journal[key]?.review?'Edit review':'Review dream';
}
function persist(){
  sync();
  try {localStorage.setItem(storageKey,JSON.stringify(journal));}
  catch {notify('Session only. Export the journal to keep your notes.');}
}
function valid(value){
  return /^[0-9]{1,10}$/.test(value) && Number(value)<=4294967295;
}
function show(person,seed,push=true,land=world?.worldSeed??''){
  if(!valid(person)||!valid(seed)||(land!==''&&!valid(land))){
    $('error').textContent='Enter whole numbers between 0 and 4294967295 for each seed.';
    return;
  }
  $('error').textContent='';
  if(land==='')world=undefined;
  else if(world?.worldSeed!==Number(land))world=continent(Number(land));
  $('world').value=land;
  $('map').hidden=!world;
  d=world?dreamFor(inhabitant(world,Number(person)),Number(seed)):generate(Number(seed),Number(person));
  const p=d.person;
  key=(world?world.worldSeed+'-':'')+p.personSeed+'-'+d.seed;
  $('person').value=p.personSeed;
  $('seed').value=d.seed;
  $('name').textContent=p.name;
  $('bio').textContent=[p.age+' years old',p.race,p.trade,p.place.town].join('  ·  ');
  portrait($('face'),p);
  $('number').textContent=(key===daily().join('-')?'Tonight’s dream #':'Dream entry #')+d.seed;
  $('prose').textContent=render(d);
  recent=[{key,name:p.name,prose:render(d)},...recent.filter(e=>e.key!==key)].slice(0,40);
  if(push && location.hash!=='#'+key) location.hash=key;
  inspect(d);
  paint($('isle'),p.personSeed);
  sync();
}
function restore(parts,push){
  show(parts.at(-2),parts.at(-1),push,parts.length===3?parts[0]:'');
}
function daily(){
  const day=Math.floor(Date.now()/86400000);
  return [42,Math.imul(day,73) & 255,day>>>0];
}
$('tonight').onclick=()=>restore(daily(),true);
function navigate(){
  $('atlas').close();
  const pair=location.hash.slice(1).split('-');
  if([2,3].includes(pair.length) && pair.every(valid)) restore(pair,false);
  else {
    restore(daily(),false);
    if(location.hash) $('error').textContent='Invalid seed link. Showing tonight’s dream.';
  }
}
window.onhashchange=()=>{if(location.hash!=='#'+key) navigate()};
$('seeds').onsubmit=e=>{e.preventDefault();show($('person').value,$('seed').value,true,$('world').value)};
$('map').onclick=()=>atlas(world,d.person,id=>show(id,d.seed));
$('nextWorld').onclick=()=>show(d.person.personSeed,d.seed,true,((world?.worldSeed??41)+1)>>>0);;
$('another').onclick=()=>show(d.person.personSeed,(d.seed+1)>>>0);
$('new').onclick=()=>show((d.person.personSeed+1)>>>0,(d.seed+1)>>>0);
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(render(d));notify('Dream text copied');}
  catch{const range=document.createRange();range.selectNodeContents($('prose'));getSelection().removeAllRanges();getSelection().addRange(range);notify('Text selected. Use your device’s Copy command.');}
};
function download(data,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$('export').onclick=()=>download({dream:d,prose:render(d),review:journal[key]?.review},'dream-'+key);
function save(review){
  journal[key]={key,name:d.person.name,prose:render(d),...journal[key],review};
  persist();
}
$('save').onclick=()=>{if(journal[key]) list(true);else save()};
const modal=$('modal');
$('close').onclick=()=>modal.close();
function open(title,review=false){
  $('heading').textContent=title;
  $('entries').replaceChildren();
  $('notes').hidden=!review;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function list(saved){
  open(saved?'Journal':'Recent dreams');
  const box=$('entries');
  const records=saved?Object.values(journal).reverse():recent;
  if(!records.length)add(box,'p','Use Save or Review dream to add an entry.');
  if(saved&&records.length){
    add(box,'small','Stored in this browser. Export a copy before clearing site data.');
    add(box,'button','Export journal').onclick=()=>download(records,'dream-journal');
  }
  for(const entry of records){
    const line=add(box,'p','');
    const parts=entry.key.split('-');
    add(line,'b',entry.name+(parts.length===3?' · World '+parts[0]:'')+' · Person '+parts.at(-2)+' · Dream '+parts.at(-1));
    line.append(entry.prose);
    const r=entry.review;
    if(r){add(line,'b',[r.rating,...r.tags].join(' · '));line.append(r.note);}
    const buttons=add(box,'section','');
    add(buttons,'button','Open dream').onclick=()=>{modal.close();restore(parts,true)};
    if(saved)add(buttons,'button','Remove').onclick=e=>{
      if(e.target.textContent==='Remove'){e.target.textContent='Confirm removal';return}
      delete journal[entry.key];persist();list(true);
    };
  }
}
$('recent').onclick=()=>list(false);
$('journal').onclick=()=>list(true);
for(const tag of ['Vivid image','Emotional continuity','Repetition','Abrupt shift','Awkward wording','Implausible detail']){
  const label=add($('tags'),'label',tag);
  const input=document.createElement('input');input.type='checkbox';input.value=tag;label.prepend(input);
}
$('review').onclick=()=>{
  open('Review '+d.person.name+' · № '+d.seed,true);
  const r=journal[key]?.review;
  $('rating').value=r?.rating??'Unrated';
  $('comment').value=r?.note??'';
  for(const el of $('tags').querySelectorAll('input'))el.checked=r?.tags.includes(el.value)??false;
};
$('notes').onsubmit=e=>{
  e.preventDefault();
  const tags=Array.from($('tags').querySelectorAll(':checked'),el=>el.value);
  modal.close();save({rating:$('rating').value,tags,note:$('comment').value});
};
$('surprise').onclick=()=>{
  const [person,seed]=crypto.getRandomValues(new Uint32Array(2));
  show(person,seed);
};
navigate();
paint($('sky'));
let pending;
window.onresize=()=>{
  clearTimeout(pending);
  pending=setTimeout(()=>paint($('sky')),120);
};

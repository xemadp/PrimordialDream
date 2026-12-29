import { catalogue, geography, geographyOf, today, earliest, horizon } from '../engine/ages.mjs';
import { annals } from './annals.mjs';
import { records as displayRecords } from './records.mjs';
import { load, cancelReplay } from './replay.mjs';
import { dateOf, days } from '../engine/calendar.mjs';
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
async function records(current,person,visit,map,start){
  if(current.canonical)return annals(current,person,visit,map,start);
  const archive=await load({view:'records',seed:current.worldSeed,night:current.night});
  if(archive&&current===world)displayRecords(archive,person,visit,map,start);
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
    ...(p.worship?[[p.worship.congregation,p.god+' · '+p.worship.shrine+'\nVow · '+p.worship.vow+'\nTaboo · '+p.worship.taboo],
      [p.district,p.port?'Harbour district':'Inland district']]:[]),
    ['Local magic',p.place.magic],
    [p.place.town,p.place.size+' · '+p.place.culture+'\n'+p.place.custom],
  ]);
  if(d.scenes){
    const t=world.towns[p.townId];
    const f=d.scenes[0].figure;
    if(f){
      const entry=world.bestiary.find(e=>e.key===f.key);
      section('Apparition','eye',[[f.shape+' · '+f.mark,
        entry?entry.count+' earlier accounts':'No earlier match in the seasonal archive',
        (entry||world.canonical)&&{label:'Bestiary',run:()=>records(world,p,visitRecord,openAtlas,{figure:f.key})}]]);
    }
    const objects=[...new Set(d.scenes.map(s=>s.relic).filter(id=>id!==undefined))];
    if(objects.length)section('Relics in this dream','eye',objects.map(id=>[world.relics[id].name,
      world.relics[id].description,{label:'Trace object',run:()=>records(world,p,visitRecord,openAtlas,id)}]));
    section('Intentions','heart',[
      [p.temper+' · since '+dateOf(p.plan.since),'Wants to '+p.plan.want+'\nFears '+p.plan.fear,
        {label:'Lives & history',run:()=>$('lives').click()}]
    ]);
    section('Chronicle','star',[
      [dateOf(world.night),t.name+' · '+world.realms[t.realm].ruler+' rules here'],
      ...t.history.slice(-12).reverse().map(e=>[e.night===undefined?String(e.year):dateOf(e.night),e.fact])
    ]);
  }
  if(world&&p.history.some(e=>e.publicId)){
    const e=p.history.find(e=>e.publicId);
    const town=world.towns[p.townId];
    const sibling=p.relationships[0];
    const relative=world.people?.[sibling.personSeed];
    const last=relative?.death?relative.death.night-1:world.night;
    const other=last===undefined?inhabitant(world,sibling.personSeed):world.sibling;
    function perspective(person){
      for(let seed=0;seed<128;seed++){
        const reading=dreamFor(person,seed);
        if(person.history[reading.source].publicId===e.publicId && reading.clarity!=='oblique' && reading.form!=='fragment')
          return {label:'Read '+person.name+'’s dream · '+seed,run:()=>show(person.personSeed,seed,true,world.worldSeed,person.night??'')};
      }
    }
    const lateSibling=async()=>{
      const past=await load({seed:p.worldSeed,night:last,id:sibling.personSeed});
      if(past?.reader)perspective(past.reader)?.run();
    };
    section('Shared event','star',[
      ...(!other&&last>=0?[[sibling.name,'Died · '+dateOf(last+1),{label:'Read shared memory',run:lateSibling}]]:[]),
      [world.name+' · '+town.name+' · '+e.year,town.event.fact+' — '+town.event.institution],
      ...[p,other].filter(Boolean).map(person=>{
        const memory=person.history.find(h=>h.publicId===e.publicId);
        return [person.name+' · '+memory.access,memory.fact,perspective(person)];
      }),
    ]);
  }
  function visitAction(r){
    if(!d.scenes||r.status==='alive')return {label:'Visit '+r.name,run:()=>show(r.personSeed,d.seed)};
    if(r.death&&r.death.night>world.people[r.personSeed].arrived&&r.age>=18&&r.death.night-1-world.people[r.personSeed].born>=18*days)
      return {label:'Last night · '+r.name,run:()=>show(r.personSeed,d.seed,true,world.worldSeed,r.death.night-1)};
  }
  section('Relationships','links',p.relationships.map(r=>[r.name+' · '+r.role+(r.standing?' · '+r.standing:''),
    [r.gender,r.race].filter(Boolean).join(' · ')+' · '+r.status+' · '+r.culture+'\n'+r.attitudes.map(a=>'Age '+p.history[a.source].age+' · '+a.feelings.join(', ')).join('\n'),world && visitAction(r)]));
  section('Life history','history',p.history.map(e=>[ref(e.id)+mark(e.id),e.fact+(e.night===undefined?'':' · '+dateOf(e.night))+(e.access?' · '+e.year+' · '+e.access:'')+(e.cause==null?'':'\nAfter '+p.history[e.cause].fact)]));
  section('Memories','eye',p.memories.map(m=>[ref(m.source)+mark(m.source),m.detail+'\n'+m.clarity+(m.echo?' · '+m.echo.token[0]+(m.echo.healed?' · eased':m.echo.anniversary?' · anniversary':m.echo.stirred?' · stirred again':''):'')]));
  section('Emotional landscape','heart',Object.entries(p.emotions).sort((a,b)=>b[1].strength-a[1].strength)
    .map(([f,v])=>[f+' · strength '+v.strength,v.sources.map(i=>ref(i)+' · '+p.history[i].fact).join('\n')]));
  section('Unresolved conflicts','conflict',p.conflicts.map(c=>[ref(c.source)+mark(c.source),
    'Want to '+c.want+'\nFear of '+c.fear+'\n'+c.feelings.join(' · ')+' · weight '+c.weight]));
  if(d.scenes){
    section('Generation trace','trace',[
      [d.form+' · '+d.style,d.perspective+' · '+d.tense+' · '+d.voice.rhythm+' · '+d.clarity],
      ...d.scenes.map((s,i)=>['Scene '+(i+1)+' · '+ref(s.id),
        [s.location,s.feeling+' · '+s.via,s.object+' → '+s.change+' → '+s.residue,
        s.recurring?'Returning image':'',s.lapse?'Gap in recall':'',s.dialogue.length?s.dialogue.length+' spoken lines':''].filter(Boolean).join('\n')]),
      ...(d.omen?[['Collective dream',d.omen]]:[])
    ]);
    return;
  }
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
async function show(person,seed,push=true,land=world?.worldSeed??'',night=world?.night??'',prepared){
  const dated=land!==''&&night!=='';
  const canonical=geography(Number(land));
  if(land!==''&&!canonical&&Number(land)!==42){
    $('error').textContent='Retired world · saved prose remains in your Journal.';
    return false;
  }
  if(canonical&&(!dated||Number(night)<earliest(today(Date.now()))||Number(night)>today(Date.now())+horizon)){
    $('error').textContent='Lost History · choose a night within the recorded millennium or the next thousand years.';
    return false;
  }
  if(!valid(person)||!valid(seed)||(land!==''&&!valid(land))||(dated&&(!valid(night)||!canonical&&Number(night)>360000))){
    $('error').textContent='Use whole numbers up to 4294967295.'+(canonical?'':' Night runs from 0 to 360000.');
    return false;
  }
  const when=dated?Number(night):undefined;
  let next=prepared??world;
  if(land==='')next=undefined;
  else if(dated){
    if(next?.worldSeed!==Number(land)||next?.night!==when||next.reader?.personSeed!==Number(person)){
      next=await load({seed:Number(land),night:when,id:Number(person)});
      if(!next)return;
    }
  }else if(next?.worldSeed!==Number(land)||next?.night!==undefined)next=continent(Number(land));
  if(dated){
    const row=next.people[Number(person)];
    if(!next.reader){
      $('error').textContent=(row?.death?'Died on '+dateOf(row.death.night)+'. ':'No adult record on this night. ')+
        'Try person '+next.selected+'.';
      return false;
    }
  }
  world=next;
  $('error').textContent='';
  $('absence').replaceChildren();
  $('world').value=land;
  $('night').value=when??'';
  $('map').hidden=!world;
  $('compare').hidden=!dated;
  $('lives').hidden=!dated;
  $('bestiary').hidden=!dated;
  $('relics').hidden=!dated;
  $('almanac').hidden=!world;
  $('jumpRow').hidden=$('dispatch').hidden=!canonical;
  $('find').hidden=$('annals').hidden=$('houses').hidden=!canonical;
  if(canonical)dispatch(next);
  $('date').textContent=dated?(canonical&&when>today(Date.now())?'Projection · ':'')+dateOf(when)+' · Night '+when:'Archive · 461';
  $('past').disabled=!dated||when<(canonical?earliest(today(Date.now())):0)+days;
  $('future').disabled=!dated||when>(canonical?today(Date.now())+horizon:360000)-days;
  d=dated?dreamFor(world.reader,Number(seed)):
    world?dreamFor(inhabitant(world,Number(person)),Number(seed)):generate(Number(seed),Number(person));
  const p=d.person;
  key=[world?.worldSeed,p.personSeed,d.seed,when].filter(v=>v!==undefined).join('-');
  $('person').value=p.personSeed;
  $('seed').value=d.seed;
  $('name').textContent=p.name;
  $('bio').textContent=[p.age+' years old',p.gender,p.race,p.trade,p.place.town,p.beyond&&'from '+p.beyond].filter(Boolean).join('  ·  ');
  portrait($('face'),world?.people?.[p.personSeed]??p);
  $('number').textContent=(dated&&canonical&&world.selected===p.personSeed&&d.seed===(when>>>0)?'Selected Dreamer · #':'Dream entry #')+d.seed;
  $('prose').textContent=render(d);
  recent=[{key,name:p.name,prose:render(d)},...recent.filter(e=>e.key!==key)].slice(0,40);
  if(push && location.hash!=='#'+key) history.pushState(null,'','#'+key);
  inspect(d);
  paint($('isle'),p.personSeed,p.place.culture);
  sync();
  return true;
}
function restore(parts,push){
  return parts.length===2?show(parts[0],parts[1],push,'',''):
    show(parts[1],parts[2],push,parts[0],parts[3]??'');
}
function dispatch(next){
  const e=next.latest[0];
  $('ageTitle').textContent=next.name;
  $('ageName').textContent=next.age;
  const jump=$('jump');
  jump.min=461+Math.ceil(earliest(today(Date.now()))/days);
  jump.max=461+Math.floor((today(Date.now())+horizon)/days);
  jump.value=next.year;
  $('goYear').onclick=()=>{
    if(!jump.reportValidity())return;
    const target=(Number(jump.value)-461)*days;
    travel(next.worldSeed,target);
  };
  $('headline').textContent=e?dateOf(e.night)+' · '+next.towns[e.town].name+' — '+e.fact:'The chronicle opens.';
  $('why').hidden=$('locate').hidden=!e;
  $('headline').onclick=$('why').onclick=()=>openBook(e?{event:e.id}:'Annals');
  $('locate').onclick=()=>openAtlas(e.town,e.night);
  $('changed').textContent='';
  try{
    const k='last-visit-'+next.worldSeed;
    const previous=Number(sessionStorage.getItem(k)??localStorage.getItem(k));
    const at=today(Date.now());
    if(previous&&at-previous>=days)$('changed').textContent=Math.floor((at-previous)/days)+' years since last visit';
    sessionStorage.setItem(k,previous||at);
    localStorage.setItem(k,at);
    localStorage.setItem('current-realm',next.worldSeed);
  }catch{}
  clock();
}
function clock(){
  const at=today(Date.now());
  $('live').textContent='◆ Now · '+dateOf(at);
  if(world?.canonical&&world.night<earliest(at))$('absence').textContent='This reading has passed into Lost History. Save its text or return to the present.';
}
function openBook(start){if(!world||!d)return;return records(world,d.person,visitRecord,openAtlas,start)}
$('find').onclick=()=>openBook('Find');
$('annals').onclick=()=>openBook('Annals');
$('houses').onclick=()=>openBook('Realms');
$('live').onclick=()=>featured(world.worldSeed,true);
async function featured(seed,push=false){
  if(!geography(seed)){
    try{seed=Number(localStorage.getItem('current-realm'))}catch{}
    if(!geography(seed))seed=catalogue[0];
  }
  const night=today(Date.now());
  const live=await load({seed,night});
  if(live)return show(live.selected,night>>>0,push,seed,night,live);
}
$('tonight').onclick=()=>{
  if(location.hash)history.pushState(null,'',location.pathname+location.search);
  featured(world?.worldSeed);
};
async function navigate(){
  cancelReplay();
  $('atlas').close();
  modal.close();
  $('records').close();
  const pair=location.hash.slice(1).split('-');
  if([2,3,4].includes(pair.length)&&pair.every(valid)){
    const restored=await restore(pair,false);
    if(restored!==false)return;
  }
  if(!await featured())return;
  if(location.hash)$('error').textContent='Lost History or unavailable reading · showing the Selected Dreamer. Saved text remains in the Journal.';
}
$('replaying').addEventListener('stopped',()=>{
  if(!d){
    $('error').textContent='Stopped. Select a world to begin again.';
    return;
  }else{
    $('person').value=d.person.personSeed;
    $('seed').value=d.seed;
    $('world').value=world?.worldSeed??'';
    $('night').value=world?.night??'';
    if(location.hash&&location.hash!=='#'+key)
      history.replaceState(null,'',location.pathname+location.search+'#'+key);
  }
});
window.onhashchange=()=>{
  if(location.hash!=='#'+key)navigate();
  else cancelReplay();
};
setInterval(clock,1000);
$('seeds').onsubmit=e=>{e.preventDefault();show($('person').value,$('seed').value,true,$('world').value,$('night').value)};
function visitRecord(id,night,seed=d.seed){
  $('records').close();
  show(id,seed,true,world.worldSeed,night??'');
}
function openAtlas(town,night,key){
  atlas(world,d.person,visitRecord,town,night,key,world.canonical&&town!==undefined?world.towns[town].realm:-1);
}
$('map').onclick=()=>openAtlas();
$('bestiary').onclick=()=>records(world,d.person,visitRecord,openAtlas,'bestiary');
$('relics').onclick=()=>records(world,d.person,visitRecord,openAtlas,'relics');
$('lives').onclick=()=>records(world,d.person,visitRecord,openAtlas);
async function travel(land,night){
  const previous=d.person.personSeed;
  const next=await load({seed:land,night,id:previous,follow:true});
  if(!next)return;
  const row=next.people[previous];
  if(!next.reader)return;
  const id=next.reader.personSeed;
  const same=previous===id;
  const kin=next.related;
  const oldSeed=d.seed;
  show(id,oldSeed,true,land,night,next);
  if(!same){
    const box=$('absence');
    if(row?.death&&(!next.canonical||row.death.night>=next.low)){
      box.textContent=row.name+' died on '+dateOf(row.death.night)+' · '+row.death.reason+'. '+(kin?'Reading a relative’s dream.':'');
      if(row.death.night>row.arrived&&row.death.night-1-row.born>=18*days)
        add(box,'button','Last night of '+row.name).onclick=()=>show(row.personSeed,oldSeed,true,land,row.death.night-1);
    }else box.textContent='No adult record here. Showing a living dreamer.';
  }
}
$('past').onclick=()=>travel(world.worldSeed,world.night-days);
$('future').onclick=()=>travel(world.worldSeed,world.night+days);
$('now').onclick=()=>world.canonical?travel(world.worldSeed,today(Date.now())):featured();
$('nextWorld').onclick=()=>{
  open('The ten worlds');
  const box=$('entries');
  add(box,'small','One shared year every ten minutes. Readings stay pinned until you return to the present.');
  for(const seed of catalogue){
    const w=geographyOf(seed),row=add(box,'p','');
    add(row,'button',w.name+(world?.worldSeed===seed?' · here':' ›')).onclick=()=>{modal.close();featured(seed,true)};
    row.append(w.climate+' · '+w.realms[0].terrain+' · '+w.realms[6].title+' and '+w.realms[7].title);
  }
};
$('another').onclick=()=>show(d.person.personSeed,(d.seed+1)>>>0);
function adults(){
  return world.adults;
}
$('new').onclick=()=>{
  const id=d.person.personSeed;
  const ids=d.scenes?adults():[];
  show(d.scenes?ids[(ids.indexOf(id)+1)%ids.length]:(id+1)>>>0,(d.seed+1)>>>0);
};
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
    add(line,'b',entry.name+(parts.length>=3?' · World '+parts[0]+(parts.length===4?' · '+dateOf(Number(parts[3])):''):'')+' · Person '+parts[parts.length===2?0:1]+' · Dream '+parts[parts.length===2?1:2]);
    line.append(entry.prose);
    const r=entry.review;
    if(r){add(line,'b',[r.rating,...r.tags].join(' · '));line.append(r.note);}
    const buttons=add(box,'section','');
    if(parts.length===4&&geography(Number(parts[0]))&&Number(parts[3])<earliest(today(Date.now())))add(buttons,'small','Lost History · saved text');
    else add(buttons,'button','Open dream').onclick=()=>{modal.close();restore(parts,true)};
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
  const pool=d.scenes?adults():[];
  show(d.scenes?pool[person%pool.length]:person,seed);
};
$('compare').onclick=()=>{
  open(d.person.name+' · '+dateOf(world.night));
  const box=$('entries');
  add(box,'b','Same dream · another telling');
  add(box,'p',render(d,193));
  const sentences=new Map();
  for(let i=0;i<5;i++){
    const seed=(d.seed+i)>>>0;
    const reading=dreamFor(d.person,seed);
    const text=render(reading);
    add(box,'b','№ '+seed+' · '+reading.form+' · '+reading.style);
    add(box,'p',text);
    for(const sentence of text.split(/[.!?]\s+/)){
      const line=sentence.trim();
      if(line.length>15)sentences.set(line,(sentences.get(line)??0)+1);
    }
    add(box,'button','Open dream').onclick=()=>{modal.close();show(d.person.personSeed,seed)};
  }
  add(box,'b','Repeated lines');
  add(box,'p',[...sentences].filter(([,n])=>n>1).map(([line,n])=>n+' × '+line).join('\n')||'None');
};
navigate();
paint($('sky'));
let pending;
window.onresize=()=>{
  clearTimeout(pending);
  pending=setTimeout(()=>paint($('sky')),120);
};

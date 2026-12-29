import { load } from './replay.mjs';
import { dateOf, days } from '../engine/calendar.mjs';
import { year, stream } from '../engine/world.mjs';
import { earliest, today, seat } from '../engine/ages.mjs';
import { witness } from '../engine/edition.mjs';
import { portrait } from './portrait.mjs';
import { illuminate } from './illumination.mjs';
import { relicArt } from './relic-art.mjs';
import { dreamFor } from '../engine/dream.mjs';

const $=id=>document.getElementById(id);
function add(host,tag,text='',cls=''){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=text;host.append(node);return node;
}
function button(host,text,action){
  const node=add(host,'button',text);node.onclick=action;return node;
}
function arms(host,seed,name){
  const c=add(host,'canvas','','arms');c.width=22;c.height=26;
  c.setAttribute('aria-label','Arms of '+name);
  const ctx=c.getContext('2d'),draw=stream(seed,[...name].reduce((s,c)=>s*31+c.charCodeAt(0)|0,0),981);
  const field=draw(['#713651','#264b5b','#65548a','#723626','#305444']);
  const metal=draw(['#f9d282','#bae1fa','#f6e8d2']);
  for(let y=1;y<25;y++){
    const offset=Math.max(1,y-14);
    for(let x=offset;x<22-offset;x++){
      ctx.fillStyle=x===offset||x===21-offset||y===1?metal:field;
      ctx.fillRect(x,y,1,1);
    }
  }
  ctx.fillStyle=metal;
  for(let y=4;y<18;y+=2)for(let x=4;x<=10;x+=2)if(draw([true,false])){
    ctx.fillRect(x,y,2,2);ctx.fillRect(20-x,y,2,2);
  }
}

export async function annals(current,person,visit,map,start){
  const seed=current.worldSeed,night=current.night;
  const get=(view,id,at=night)=>load({seed,night:at,view,id});
  const w=await get('records');
  if(!w)return;
  const dialog=$('records'),body=$('leaves'),tabs=$('volumes'),heading=$('recordName');
  const index=new Map(w.records.map(e=>[e.id,e]));
  const name=t=>w.towns[t].name;
  const stack=[];
  let page,library;
  const available=at=>at>=earliest(today(Date.now()));
  function show(draw,remember=true){
    if(remember&&page){
      stack.push([page,dialog.scrollTop,body.querySelector('.lookup')?.value,body.querySelector('.lookup')?.dataset.offset]);
      if(stack.length>32)stack.shift();
    }
    page=draw;
    heading.textContent=w.name+' · '+dateOf(night);
    tabs.replaceChildren();body.replaceChildren();
    if(stack.length)button(tabs,'‹ Back',async()=>{
      const [previous,scroll,query,offset]=stack.pop();
      await show(previous,false);
      const input=body.querySelector('.lookup');
      if(input&&query!==undefined){input.value=query;input.restore(Number(offset))}
      dialog.scrollTop=scroll;
    });
    for(const [text,fn] of Object.entries(views))
      button(tabs,text,()=>show(fn)).setAttribute('aria-pressed',fn===draw);
    dialog.scrollTop=0;
    return draw();
  }
  function read(host,id,at,label,seedOfDream=at>>>0){
    if(!available(at)){add(host,'small','Lost History · the original reading has expired.');return}
    button(host,label,()=>{dialog.close();visit(id,at,seedOfDream)});
  }
  function line(host,e){
    if(!e||!available(e.night)){add(host,'p','Lost History · no earlier record survives.');return}
    const row=add(host,'section');
    add(row,'small',dateOf(e.night)+' · '+name(e.town)+' · '+e.type);
    button(row,e.fact+' ›',()=>show(()=>event(e)));
  }
  function search(list,describe,render,label,grid=false){
    const query=add(body,'input','','lookup');
    query.type='search';query.placeholder=label;query.setAttribute('aria-label',label);
    const count=add(body,'small'),box=add(body,'div','',grid?'relicGrid':''),nav=add(body,'div','','selectors');
    let offset=0;
    function draw(){
      const term=query.value.toLowerCase().trim();
      const matches=term?list.filter(e=>describe(e).toLowerCase().includes(term)):list;
      query.dataset.offset=offset;
      count.textContent=matches.length+' matches';
      box.replaceChildren();nav.replaceChildren();
      for(const row of matches.slice(offset,offset+12))render(box,row);
      const move=n=>{offset+=n;draw();dialog.scrollTop=0};
      if(offset)button(nav,'‹ Previous',()=>move(-12));
      if(offset+12<matches.length)button(nav,'Next ›',()=>move(12));
    }
    query.oninput=()=>{offset=0;draw()};
    query.restore=n=>{offset=n||0;draw()};
    draw();
  }
  function ledger(list=w.records){
    add(body,'b','Recorded since '+dateOf(w.low));
    search([...list].reverse(),e=>[e.fact,e.year,name(e.town),e.type,w.realms[w.towns[e.town].realm].title].join(' '),
      line,'Search events, years, regions or towns');
  }
  async function event(e){
    if(!e||!available(e.night))return add(body,'p','Lost History');
    const t=w.towns[e.town];
    add(body,'b',dateOf(e.night)+' · '+t.name+' · '+w.realms[t.realm].title);
    add(body,'p',e.fact);
    if(e.type==='whisper')add(body,'em','Oral account · the words are recorded, the claim is unverified.');
    if(e.victim!==undefined){
      button(body,'Trace the bereaved family',()=>show(()=>family(e.victim)));
      read(body,e.victim,e.night-1,'Last dream before the disaster');
    }
    if(e.house){
      arms(body,seed,e.house);
      add(body,'p',e.government+' · House '+e.house+' · '+e.policy);
      button(body,'Trace House '+e.house,()=>show(()=>ledger(w.records.filter(x=>x.house===e.house))));
      const predecessor=w.records.findLast(x=>x.town===e.town&&x.type==='succession'&&x.night<e.night);
      if(predecessor){add(body,'b','Previous holder');line(body,predecessor)}
    }
    if(e.actor!==undefined)button(body,'Trace the ruler’s descendants',()=>show(()=>family(e.actor)));
    const actions=add(body,'div','','selectors');
    button(actions,'Map at this date',()=>map(e.town,e.night));
    button(actions,'Town history',()=>show(()=>ledger(w.records.filter(x=>x.town===e.town))));
    add(body,'b','Why did it happen?');
    if(e.cause)line(body,index.get(e.cause));
    else add(body,'p','This is the earliest recorded cause in this account.');
    const effects=w.records.filter(x=>x.cause===e.id);
    add(body,'b','What followed?');
    if(!effects.length)add(body,'p','No later consequence recorded by this date.');
    effects.forEach(x=>line(body,x));
    const trail=add(body,'section');
    add(trail,'b','Through a resident’s eyes');
    const id=witness(e),data=await get('reading',id,e.night);
    const p=data?.reader;
    if(!p||!p.history.some(h=>h.record===e.id))return add(trail,'p','No surviving personal account.');
    add(trail,'p',p.name+' · '+p.trade+' · '+p.place.town);
    const m=p.history.find(h=>h.record===e.id);
    add(trail,'p',p.memories.find(a=>a.source===m.id).detail);
    for(let n=0;n<48;n++){
      const d=dreamFor(p,n);
      if(d.scenes.some(s=>s.id===m.id)){
        read(trail,id,e.night,'Read a dream drawing on this memory',n);return;
      }
    }
    read(trail,id,e.night,'Read another dream from that night');
  }
  function houses(){
    for(const r of w.realms){
      const section=add(body,'section');
      arms(section,seed,r.house);
      add(section,'b',r.title+' · '+r.government);
      add(section,'p',r.ruler+' of House '+r.house+' · '+r.policy);
      add(section,'p',r.terrain+' · '+r.goods+' · '+r.technology+'\n'+r.ore+' + '+r.fuel+' → '+r.product);
      const rows=w.records.filter(e=>e.town===seat(r.id)&&e.house);
      button(section,'Royal seal and keepers ›',()=>show(()=>objects(-1-r.id)));
      button(section,'Line of succession ›',()=>show(()=>ledger(rows)));
      button(section,'Visit '+r.title,()=>map(seat(r.id),night));
      button(section,'Ruler and kin',()=>show(()=>family(r.rulerId)));
    }
  }
  function ages(){
    add(body,'p','Each age takes its name from the previous fifty years. The oldest surviving records begin on '+dateOf(w.low)+'.');
    for(const a of w.ages){
      const events=w.records.filter(e=>e.night>=a.night&&e.night<a.night+50*days);
      if(!events.length)continue;
      button(body,(year+Math.floor(a.night/days))+' · '+a.title+' ›',()=>show(()=>ledger(events)));
    }
    add(body,'b','Lost History');
    add(body,'p','Older chronicles have fallen out of living memory. Your Journal keeps the words you saved.');
  }
  async function family(id){
    const host=add(body,'section'),data=await get('kin',id);
    if(!data?.p)return add(host,'p','Lost History · earlier family records have expired.');
    const {p,family:relatives}=data;
    portrait(add(host,'canvas','','portrait'),p);
    add(host,'b',p.name+' · '+p.age+' · '+name(p.townId));
    if(p.house)button(host,'House '+p.house,()=>show(()=>ledger(w.records.filter(e=>e.house===p.house))));
    add(host,'p',p.race+' · '+p.culture+' · '+(p.age<18?'child':p.trade));
    if(p.death)add(host,'p','Died '+dateOf(p.death.night)+' · '+p.death.reason);
    if(p.age>=18)read(host,id,p.death?p.death.night-1:night,p.death?'Last dream':'Read dream');
    for(const q of relatives){
      const role=p.parents.includes(q.personSeed)?'Parent':p.spouse===q.personSeed?'Spouse':'Child';
      if(q.death&&!available(q.death.night))continue;
      const b=button(host,'',()=>show(()=>family(q.personSeed)));
      portrait(add(b,'canvas','','portrait'),q);add(b,'span',role+' · '+q.name+(q.death?' †':''));
    }
  }

  function life(){
    family(person.personSeed);
    add(body,'b','Personal memories');
    for(const h of [...person.history].reverse()){
      const block=add(body,'section');
      add(block,'small','Age '+h.age+' · '+person.relationships[h.tie].name);
      add(block,'p',h.fact);
      if(h.record)button(block,'Trace event ›',()=>show(()=>event(index.get(h.record))));
      if(h.relic!==undefined)button(block,'Trace object ›',()=>show(()=>objects(h.relic)));
    }
  }
  async function objects(target,beasts=false){
    const holder=add(body,'div');
    library??=await get('collection');
    if(!library||!holder.isConnected)return;
    const {items,bestiary}=library;
    function art(host,v){
      const c=add(host,'canvas');
      if(v.accounts)illuminate(c,seed,v.accounts[0].figure);
      else relicArt(c,v,{...v,night});
    }
    const rows=beasts?bestiary:items;
    if(target===undefined){
      add(body,'p',beasts?'Forms preserved by workshop dreamers. Shared markings may have different meanings.':'One workshop account per year, with surviving objects and records of losses.');
      const label=v=>v.accounts?v.accounts[0].figure.shape+' · '+v.accounts[0].figure.mark:v.name;
      search(rows,v=>[label(v),v.material,v.status,v.motif,v.culture,v.id,v.key,v.origin!==undefined?name(v.origin):''].join(' '),
        (box,v)=>{
          const b=button(box,'',()=>show(()=>objects(v.key??v.id,beasts)));
          art(b,v);add(b,'span',label(v));add(b,'small',v.accounts?v.accounts.length+' sightings':v.status+' · '+v.material);
        },beasts?'Search a creature or marking':'Search maker’s town, material, object or status',true);
      return;
    }
    const v=rows.find(x=>(x.key??x.id)===target);
    if(!v)return add(body,'p','Lost History · this account is no longer available.');
    const hero=add(body,'div','','relicHero');art(hero,v);
    const info=add(hero,'div');
    if(beasts){
      const f=v.accounts[0].figure;
      add(info,'b',f.shape+' · '+f.mark);
      button(info,'Map sightings',()=>map(v.accounts[0].town,night,v.key));
      for(const a of v.accounts){
        add(body,'p',name(a.town)+' · '+dateOf(a.night)+' · '+a.figure.action);
        add(body,'em',w.realms[w.towns[a.town].realm].faith.name+' · '+a.feeling);
        read(body,a.id,a.night,'Read the sighting',a.seed);
        button(body,'Depicted in a relic ›',()=>show(()=>objects(a.relic)));
      }
    }else{
      add(info,'b',v.name+' · '+v.grade);
      add(info,'p',v.description);add(info,'em',v.inscription);
      if(v.writing)add(info,'p',v.writing.text);
      if(v.dream)read(info,v.maker,v.dream.night,'Read the founding dream',v.dream.seed);
      else add(info,'small','Origin · Lost History');
      if(v.dream?.figure)button(info,'Bestiary ›',()=>show(()=>objects(v.dream.figure.key,true)));
      for(const h of v.history){
        const row=add(body,'section');
        add(row,'b',dateOf(h.night)+' · '+name(h.town)+' · '+h.action);
        if(h.record)button(row,'Follow succession',()=>show(()=>event(index.get(h.record))));
        if(h.owner!==null)read(row,h.owner,h.night,'Read the keeper’s dream');
        button(row,'Map at this date',()=>map(h.town,h.night));
      }
    }
  }
  async function find(){
    const wait=add(body,'p','Opening the registers…');
    const mapView=await get('map');
    if(!wait.isConnected||!mapView)return;
    const artefacts=library??await get('collection');
    if(!wait.isConnected||!artefacts)return;
    wait.remove();library=artefacts;
    const rows=[
      ...w.realms.map(r=>[r.title+' · '+r.ruler+' · '+r.house,()=>map(seat(r.id),night)]),
      ...w.towns.map(t=>[t.name+' · '+t.size+' · '+w.realms[t.realm].title,()=>map(t.id,night)]),
      ...Object.values(mapView.people).map(p=>[p.name+' · '+(p.age>=18?p.trade:'child')+' · '+p.culture,()=>show(()=>family(p.personSeed))]),
      ...w.records.map(e=>[e.year+' · '+e.fact,()=>show(()=>event(e))]),
      ...library.items.map(v=>[v.name+' · '+v.material,()=>show(()=>objects(v.id))]),
      ...library.bestiary.map(v=>[v.accounts[0].figure.shape+' · '+v.accounts[0].figure.mark,()=>show(()=>objects(v.key,true))])
    ];
    search(rows,x=>x[0],(box,[text,open])=>button(box,text+' ›',open),'Find a person, place, event, object or creature');
  }
  const views={Find:find,Annals:()=>ledger(),Realms:houses,Dynasties:()=>ledger(w.records.filter(e=>e.house)),
    Wars:()=>ledger(w.records.filter(e=>['war','battle','treaty','fall'].includes(e.type))),
    Whispers:()=>ledger(w.records.filter(e=>e.type==='whisper')),Ages:ages,Family:life,Relics:()=>objects(),Bestiary:()=>objects(undefined,true)};
  const entry=start?.event?()=>event(index.get(start.event)):start?.figure?()=>objects(start.figure,true):
    typeof start==='number'?()=>objects(start):views[start]??life;
  $('shutRecords').onclick=()=>dialog.close();
  if(!dialog.open)dialog.showModal();
  show(entry);
}

import { related, yearEntries } from './history-index.mjs';
import { bestiary } from './bestiary.mjs';
import { cabinet } from './cabinet.mjs';
import { inhabitant } from '../engine/inhabitants.mjs';
import { biographyAt, experiences } from '../engine/chronicle.mjs';
import { dreamFor } from '../engine/dream.mjs';
import { render } from '../engine/render.mjs';
import { dateOf, days } from '../engine/calendar.mjs';
import { year } from '../engine/world.mjs';
import { standing } from '../engine/agency.mjs';
import { portrait } from './portrait.mjs';

const get=id=>document.getElementById(id);
function add(parent,tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}
function button(parent,text,action){
  const node=add(parent,'button',text);
  node.onclick=action;
  return node;
}

export function records(world,person,visit,openMap,start){
  const dialog=get('records'),body=get('leaves'),tabs=get('volumes');
  const people=world.people;
  let focus=person.personSeed,when=world.year,filter='all',place='all';
  const read=(id,night,seed)=>{dialog.close();visit(id,night,seed)};
  const shelf=cabinet(world,{body,dialog,heading:get('recordName'),add,button,read,chain,face,trail,openMap,
    figure,faceLife:id=>{focus=id;show(life)}});
  function relic(id){show(shelf.list,false);shelf.detail(world.relics[id])}
  const book=bestiary(world,{body,dialog,heading:get('recordName'),add,button,read,face,openMap,relic});
  function figure(key){
    const e=world.bestiary.find(x=>x.key===key);
    show(book.list,!e);
    if(e)book.detail(e);
  }
  const tabsByName={'Life':life,'Family':family,'Bonds':bonds,'Chronicle':chronicle,'Whispers':whispers,'Relics':shelf.list,'Bestiary':book.list};
  function show(view,draw=true){
    const row=people[focus];
    get('recordName').textContent=view===chronicle?world.name:row.name;
    tabs.replaceChildren();
    for(const [name,fn] of Object.entries(tabsByName)){
      button(tabs,name,()=>show(fn)).setAttribute('aria-pressed',fn===view);
    }
    body.replaceChildren();
    if(draw)view(row);
    dialog.scrollTop=0;
  }
  function face(parent,id,caption,view=life){
    const p=people[id];
    const b=button(parent,'',()=>{focus=id;show(view)});
    const canvas=add(b,'canvas','');
    canvas.className='portrait';
    portrait(canvas,p);
    add(b,'span',p.name+(p.death?' †':'')+'\n'+caption);
    return b;
  }
  function kinGroup(title,ids){
    const unique=[...new Set(ids.filter(i=>i!==undefined&&i!==focus))];
    if(!unique.length)return;
    const generation=add(body,'section','');
    generation.className='generation';
    add(generation,'b',title);
    const line=add(generation,'div','');
    for(const id of unique)face(line,id,'Age '+people[id].age,family);
  }
  function family(p){
    kinGroup('Grandparents',p.parents.flatMap(i=>people[i].parents));
    kinGroup('Parents',p.parents);
    kinGroup('Siblings',focus<192?[focus^1]:p.parents.flatMap(i=>people[i].children));
    const line=add(body,'div','');
    line.className='couple';
    face(line,focus,'Life history');
    if(p.spouse!==undefined){
      add(line,'span',p.separated?'apart':'∞');
      face(line,p.spouse,'Spouse',family);
    }
    kinGroup('Children',p.children);
    kinGroup('Grandchildren',p.children.flatMap(i=>people[i].children));
    if(!p.children.length&&!p.parents.length)add(body,'p','No parents or children recorded.');
  }
  function bonds(p){
    const ids=new Set([...p.parents,...p.children,...experiences(p).map(e=>e.other),...Object.keys(p.trust).map(Number)]);
    if(p.spouse!==undefined)ids.add(p.spouse);
    if(focus<192)ids.add(focus^1);
    if(focus===person.personSeed)for(const r of person.relationships)ids.add(r.personSeed);
    for(const id of ids){
      const q=people[id],line=add(body,'section','');
      face(line,id,q.trade);
      const feeling=(a,b)=>a.trust[b.personSeed]===undefined?'unknown':standing(a.trust[b.personSeed]);
      add(line,'div',p.name+' → '+feeling(p,q)+' · '+q.name+' → '+feeling(q,p));
      for(const e of p.log.filter(e=>e.other===id&&e.after!==undefined)){
        button(line,dateOf(e.night)+' · '+standing(e.before)+' → '+standing(e.after),()=>chain(e.record));
      }
    }
  }
  function life(p){
    const town=world.towns[p.townId];
    const heading=add(body,'section','');
    face(heading,focus,town.name+' · '+(p.age<18?'age '+p.age:p.trade),family);
    if(p.onWatch)add(heading,'div','Serving on the watch');
    if(p.workshop)add(heading,'div','Workshop keeper');
    if(p.beyond)add(heading,'div','Beyond the map · '+p.beyond+' · arrived '+dateOf(p.arrived));
    if(p.emblem)button(heading,'Household mark · '+p.emblem+' ›',()=>chain(p.emblemSource));
    if(p.origin!==undefined)add(heading,'div','From '+world.towns[p.origin].name);
    add(heading,'div',p.temper+' · '+(p.born>=0?'Born '+dateOf(p.born):'Born in '+(year+Math.floor(p.born/days))));
    if(p.death)add(heading,'div','Died '+dateOf(p.death.night)+' · '+p.death.reason);
    if(p.inheritance)add(heading,'div','Remembered craft · '+p.inheritance.trade+
      (p.inheritance.grudge!==undefined?' · Family grudge against '+people[p.inheritance.grudge].name:''));
    if(!p.death&&p.plan){
      add(heading,'b','Since '+dateOf(p.plan.since));
      add(heading,'div','Wants to '+p.plan.want+(p.plan.other!==undefined?' · '+people[p.plan.other].name:''));
      add(heading,'div','Fears '+p.plan.fear);
    }
    const last=p.death?p.death.night-1:world.night;
    if(last>=p.arrived&&last-p.born>=18*days)
      button(heading,p.death?'Read last dream':'Read dream',()=>read(focus,last));
    if(p.study&&!p.death){
      const vision=p.study.dream;
      add(heading,'b','Work in progress');
      add(heading,'p','Since '+dateOf(vision.night)+' the image of the '+vision.object+' has occupied every spare hour.');
      button(heading,'Read the inspiration ›',()=>read(focus,vision.night,vision.seed));
    }
    if(p.holdings.size){
      add(heading,'b','In possession');
      for(const id of p.holdings)button(heading,world.relics[id].name+' ›',()=>relic(id));
    }
    for(const event of [...experiences(p)].reverse()){
      const line=add(body,'section','');
      add(line,'b',dateOf(event.night)+' · Age '+Math.floor((event.night-p.born)/days));
      add(line,'div',event.fact);
      add(line,'p',event.detail);
      if(event.figure)button(line,'Bestiary ›',()=>figure(event.figure.key));
      if(event.relic!==undefined)button(line,'Relic · '+world.relics[event.relic].name,()=>relic(event.relic));
      if(event.record!==undefined)button(line,'Trace event ›',()=>chain(event.record));
    }
    if(focus<192){
      const early=inhabitant({...world,year,towns:world.originalTowns,realms:world.originalRealms,roads:world.originalRoads},focus);
      for(const event of [...early.history].reverse()){
        const line=add(body,'section','');
        add(line,'b','Age '+event.age+' · '+early.relationships[event.tie].name);
        add(line,'div',event.fact);
      }
    }
  }
  let personal=false,page=0;
  function whispers(p){
    const controls=add(body,'div','');
    controls.className='selectors';
    for(const [label,own] of [['All stories',false],['Heard by '+p.name,true]]){
      const choice=button(controls,label,()=>{personal=own;page=0;show(whispers)});
      choice.setAttribute('aria-pressed',personal===own);
    }
    button(controls,'Relic rumours',()=>{show(shelf.list,false);shelf.rumours()});
    const list=world.tales.filter(t=>t.path.length&&(!personal||
      t.path.some(id=>world.records[id].actors[1]===focus))).reverse();
    if(page*10>=list.length)page=0;
    if(!list.length)add(body,'p',personal?'No whispers have reached this person.':'No stories have travelled yet. Try a later year.');
    for(const tale of list.slice(page*10,page*10+10)){
      const origin=world.records[tale.origin];
      const line=add(body,'section','');
      const heard=tale.path.find(id=>world.records[id].actors[1]===focus);
      const n=tale.path.length;
      add(line,'b',world.towns[origin.town].name+' · '+origin.year+' · '+n+(n===1?' telling':' tellings'));
      button(line,'The '+tale.image+' ›',()=>trail(tale));
      const version=world.records[heard??tale.path.at(-1)];
      add(line,'p',(heard!==undefined?p.name+' heard':'Last told')+' — “'+version.whisper.words+'.”');
    }
    if(page>0)button(body,'Newer stories',()=>{page--;show(whispers)});
    if((page+1)*10<list.length)button(body,'Older stories',()=>{page++;show(whispers)});
  }
  function trail(tale){
    body.replaceChildren();
    get('recordName').textContent='The '+tale.image;
    const origin=world.records[tale.origin];
    const label=e=>dateOf(e.night)+' · '+world.towns[e.town].name;
    add(body,'b','Origin · '+label(origin));
    if(origin.relic!==undefined)button(body,world.relics[origin.relic].name,()=>relic(origin.relic));
    button(body,origin.fact+' ›',()=>chain(origin.id));
    const trail=add(body,'div','');
    trail.className='whisperTrail';
    tale.path.forEach((id,index)=>{
      const e=world.records[id],v=e.whisper;
      const [speaker,listener]=e.actors.map(i=>people[i]);
      const parent=tale.path.indexOf(e.cause);
      const line=add(trail,'section','');
      add(line,'b',(index+1)+' · '+label(e));
      add(line,'small',v.change+(parent<0?'':' from '+(parent+1))+
        (v.road===undefined?'':' · via '+world.towns[speaker.townId].name));
      add(line,'p','“'+v.words+'.”');
      button(line,speaker.name+' → '+listener.name+' ›',()=>chain(id));
    });
    button(body,'All stories',()=>{personal=false;show(whispers)});
    dialog.scrollTop=0;
  }
  function chain(id){
    const e=world.records[id];
    body.replaceChildren();
    get('recordName').textContent='Event thread';
    const line=add(body,'section','');
    add(line,'b',dateOf(e.night)+' · '+world.towns[e.town].name);
    add(line,'p',e.fact);
    const tale=related(world.tales,'origin',e.whisper?.root??id)[0];
    if(tale)button(line,'Follow the '+tale.image+' ›',()=>trail(tale));
    if(e.type==='traveller'||e.type==='emblem'){
      for(const r of related(world.relics,'markRecord',id))
        button(line,'Mark on '+r.name,()=>relic(r.id));
    }
    if(e.relic!==undefined)button(line,'Relic · '+world.relics[e.relic].name,()=>relic(e.relic));
    if(e.wish)add(line,'div','Wanted to '+e.wish+' · '+e.outcome);
    if(e.dream){
      const d=e.dream;
      button(line,'Read the dream of the '+d.object+' ›',()=>read(d.id,d.night,d.seed));
    }
    for(const actor of e.actors??[]){
      const p=people[actor];
      face(line,actor,'Life history');
      const entry=experiences(p).find(item=>item.record===id);
      if(entry){
        add(line,'div',entry.detail);
        // Only offer a reading when this exact recollection survived narration.
        if(!p.death&&p.age>=18){
          const reader=biographyAt(world,actor);
          const memory=reader.memories.find(m=>reader.history[m.source].record===id);
          for(let seed=0;memory&&seed<48;seed++){
            const reading=dreamFor(reader,seed);
            if(reading.scenes.some(s=>s.id===memory.source&&s.recall)&&render(reading).includes(memory.detail)){
              button(line,'In '+p.name+'’s dream ›',()=>read(actor,world.night,seed));
              break;
            }
          }
        }
      }
    }
    function link(item){
      button(body,dateOf(item.night)+' · '+item.fact,()=>chain(item.id));
    }
    if(e.cause!==undefined){add(body,'b','Earlier');link(world.records[e.cause])}
    const effects=related(world.records,'cause',id);
    if(effects.length){add(body,'b','Consequences');effects.forEach(link)}
    button(body,'Map at this date',()=>{dialog.close();openMap(e.town,e.night)});
    button(body,'Year '+e.year,()=>{when=e.year;filter=place='all';show(chronicle)});
    dialog.scrollTop=0;
  }
  function chronicle(){
    const tools=add(body,'div','');
    tools.className='selectors';
    function select(label,values,selected,change){
      const box=add(tools,'select','');
      box.setAttribute('aria-label',label);
      for(const [value,name] of values) add(box,'option',name).value=value;
      box.value=selected;
      box.onchange=()=>{change(box.value);show(chronicle)};
    }
    select('Year',Array.from({length:world.year-year+1},(_,i)=>[world.year-i,world.year-i]),when,v=>when=Number(v));
    select('Settlement',[['all','All settlements'],...world.towns.map(t=>[t.id,t.name])],place,v=>place=v);
    select('Event kind',[['all','All events'],['dream','After dreams'],['whisper','Whispers'],['public','Public affairs'],['wish','Decisions'],['birth','Births'],['death','Deaths'],['traveller','Beyond the map'],['refuge','Refugees'],['emblem','Workshop marks'],['wildlife','Wildlife'],['market','Markets'],['arts','Magic & industry']],filter,v=>filter=v);
    const rows=yearEntries(world.records,when).filter(e=>(place==='all'||e.town===Number(place))&&
      (filter==='all'||e.type===filter||(filter==='public'?!e.wish&&!e.whisper:!!e[filter]))).reverse();
    if(!rows.length)add(body,'p','No entries for this selection.');
    let shown=0;
    const more=button(body,'Older entries',draw);
    function draw(){
      for(const e of rows.slice(shown,shown+40)){
      const line=add(body,'section','');
      add(line,'b',dateOf(e.night)+' · '+world.towns[e.town].name);
      button(line,(e.dream?'☾ ':'')+e.fact+' ›',()=>chain(e.id));
      }
      shown+=40;
      if(shown<rows.length)body.append(more);
      else more.remove();
    }
    draw();
  }
  get('shutRecords').onclick=()=>dialog.close();
  if(typeof start==='number')relic(start);
  else if(start==='bestiary'||start?.figure)figure(start?.figure);
  else show(start==='relics'?shelf.list:life);
  dialog.showModal();
}

import { related } from './history-index.mjs';
import { year } from '../engine/world.mjs';
import { dateOf, days } from '../engine/calendar.mjs';
import { renown } from '../engine/crafts.mjs';
import { biographyAt } from '../engine/chronicle.mjs';
import { dreamFor } from '../engine/dream.mjs';
import { render } from '../engine/render.mjs';
import { relicArt } from './relic-art.mjs';

const century=r=>Math.ceil((year+Math.floor(r.created/days))/100);
const condition=['intact','worn','scarred','fragile','destroyed'];
const pageSize=12;
function illustration(holder,r,state){
  const c=document.createElement('canvas');
  c.setAttribute('aria-label',r.name);
  holder.append(c);
  relicArt(c,r,state??{...r,night:r.created});
  return c;
}

export function cabinet(world,{body,dialog,heading,add,button,read,chain,face,trail,openMap,figure,faceLife}){
  const items=world.relics,people=world.people;
  const town=i=>world.towns[i].name;
  const ownerList=r=>[...new Set(r.history.map(h=>h.owner).filter(i=>i!==null))];
  const where=r=>r.status==='missing'?'Missing near '+town(r.town):
    (r.owner===null?r.status:people[r.owner].name)+' · '+town(r.town);
  const fields={
    Region:r=>r.culture,Material:r=>r.material,Century:r=>String(century(r)),
    Quality:r=>r.grade,Renown:renown,Status:r=>r.status,Settlement:r=>town(r.town),
    Kind:r=>r.writing?'manuscript':r.noun
  };
  let filters={},term='',page=0;
  function reset(){
    filters={};term='';page=0;list();
  }
  function rumours(){
    filters={link:'claims'};term='';page=0;list();
  }
  function list(){
    heading.textContent='Library of Lost Things';
    body.replaceChildren();
    const tools=add(body,'div','');
    tools.className='relicSearch';
    const query=add(tools,'input','');
    query.type='search';query.value=term;
    query.placeholder='Object, maker, former owner or mark';
    query.setAttribute('aria-label',query.placeholder);
    query.oninput=()=>{term=query.value;page=0;draw()};
    const search=add(tools,'details','');
    add(search,'summary','Filters');
    const choices=add(search,'div','');
    for(const [name,get] of Object.entries(fields)){
      const label=add(choices,'label',name);
      const select=add(label,'select','');
      add(select,'option','All').value='';
      for(const value of [...new Set(items.map(get))].sort())add(select,'option',value).value=value;
      select.value=filters[name]??'';
      select.onchange=()=>{filters[name]=select.value;page=0;draw()};
    }
    const lens=add(choices,'label','Connections'),select=add(lens,'select','');
    for(const [value,name] of [['','All'],['dream','Dream creations'],['claims','Rumoured'],['sightings','Seen in dreams']])
      add(select,'option',name).value=value;
    select.value=filters.link??'';
    select.onchange=()=>{filters.link=select.value;page=0;draw()};
    search.open=Object.values(filters).some(Boolean);
    const count=add(body,'div','');
    count.className='shelfCount';
    const grid=add(body,'div','');
    grid.className='relicGrid';
    const pager=add(body,'div','');
    pager.className='selectors';
    function draw(){
      const needle=term.trim().toLowerCase();
      const results=items.filter(r=>{
        if(filters.link&&!(filters.link==='dream'?r.dream:r[filters.link].length))return false;
        if(!Object.entries(fields).every(([k,f])=>!filters[k]||f(r)===filters[k]))return false;
        if(/^#\d+$/.test(needle))return Number(needle.slice(1))===r.id;
        return !needle||[r.name,r.noun,r.material,r.motif,r.inscription,'#'+r.id,...ownerList(r).map(i=>people[i].name)]
          .join(' ').toLowerCase().includes(needle);
      }).reverse();
      count.replaceChildren();
      add(count,'span',results.length+' of '+items.length+' objects');
      button(count,'Reset',reset);
      grid.replaceChildren();
      for(const r of results.slice(page*pageSize,(page+1)*pageSize)){
        const b=button(grid,'',()=>detail(r));
        b.dataset.relic=r.id;
        illustration(b,r,{...r,night:world.night});
        add(b,'span',r.name);
        add(b,'small',r.material+' · '+r.status);
      }
      pager.replaceChildren();
      function move(delta){page+=delta;draw();dialog.scrollTop=0}
      if(page>0)button(pager,'‹ Newer',()=>move(-1));
      if(results.length>pageSize)add(pager,'span',(page+1)+' / '+Math.ceil(results.length/pageSize));
      if((page+1)*pageSize<results.length)button(pager,'Older ›',()=>move(1));
    }
    draw();
    dialog.scrollTop=0;
  }

  function detail(r){
    heading.textContent=r.name;
    body.replaceChildren();
    dialog.scrollTop=0;
    button(body,'‹ Back to relics',list);
    const hero=add(body,'section','');
    hero.className='relicHero';
    const frame=add(hero,'div','');
    const art=illustration(frame,r,{...r,night:world.night});
    const legend=add(frame,'small','');
    const info=add(hero,'div','');
    add(info,'b','#'+r.id+' · '+renown(r)+' · '+r.grade);
    add(info,'div',r.culture+' · '+town(r.origin)+' · '+dateOf(r.created));
    add(info,'p',r.description+(r.gem?' Set with '+r.gem+'.':''));
    if(r.resource!==r.origin)add(info,'div','Material from '+town(r.resource));
    add(info,'em','“'+r.inscription+'”');
    add(info,'b',where(r));
    add(info,'div',ownerList(r).length+' recorded hands · '+r.sightings.length+' remembered dreams');
    face(info,r.maker,'Maker · life history');
    if(r.markRecord!==undefined)button(info,'Origin of the mark ›',()=>chain(r.markRecord));
    if(r.dream?.figure)button(info,'Bestiary · '+r.dream.figure.shape,()=>figure(r.dream.figure.key));
    if(r.writing){
      const sheet=add(body,'section','');
      sheet.className='scriptLeaf';
      add(sheet,'b',r.writing.genre+' · '+r.writing.date);
      add(sheet,'p',r.writing.text);
      if(r.writing.source!==undefined)button(sheet,'Trace the author’s memory ›',()=>chain(r.writing.source));
    }
    function dreamLink(box,d,label){
      button(box,label+' · '+people[d.id].name+' · '+dateOf(d.night),()=>read(d.id,d.night,d.seed));
    }
    if(r.dream){
      dreamLink(body,r.dream,'Inspiration · '+r.dream.object);
      const seasons=Math.floor((r.created-r.dream.night)/90);
      if(seasons)add(body,'p',people[r.maker].name+' worked on the image for '+seasons+' seasons.');
      const parent=items[r.dream.relic];
      if(parent)button(body,'Dreamed of '+parent.name+' ›',()=>detail(parent));
    }
    for(const child of items.filter(q=>q.dream?.relic===r.id))
      button(body,'Inspired '+child.name+' ›',()=>detail(child));
    for(const d of r.sightings)dreamLink(body,d,'Remembered dream');
    const history=add(body,'section','');
    add(history,'b','Custody · select a date to inspect');
    const entries=[];
    function inspect(step,night=step.night){
      relicArt(art,r,{...step,night});
      legend.textContent=dateOf(night)+' · '+condition[step.wear]+' · '+step.repairs+' repairs';
      entries.forEach((b,i)=>b.setAttribute('aria-pressed',r.history[i]===step));
    }
    for(const step of r.history){
      const row=add(history,'div','');
      row.className='custody';
      entries.push(button(row,dateOf(step.night)+' · '+step.label,()=>{inspect(step);hero.scrollIntoView({block:'start'})}));
      if(step.owner!==null)button(row,people[step.owner].name,()=>faceLife(step.owner));
      button(row,town(step.town),()=>{dialog.close();openMap(step.town,step.night)});
      if(step.source!==undefined)button(row,'Event ›',()=>chain(step.source));
      if(step.death)add(row,'div',people[step.from].name+' died · '+step.death);
    }
    inspect(r.history.at(-1),world.night);
    button(history,'Now · '+dateOf(world.night),()=>{inspect(r.history.at(-1),world.night);hero.scrollIntoView({block:'start'})});
    const owners=add(body,'section','');
    add(owners,'b','Owners and recollections');
    for(const id of ownerList(r)){
      const p=people[id];
      face(owners,id,p.death?'Died '+dateOf(p.death.night)+' · '+p.death.reason:'Life history');
      const recollection=p.keepsakes.find(e=>e.relic===r.id&&e.type==='relic');
      if(recollection)add(owners,'p',recollection.detail);
      if(!p.death&&p.age>=18){
        const person=biographyAt(world,id);
        for(let seed=0;seed<48;seed++){
          const d=dreamFor(person,seed);
          if(d.scenes.some(s=>s.relic===r.id)&&render(d).includes(r.token[0])){
            button(owners,'Find it in a dream ›',()=>read(id,world.night,seed));
            break;
          }
        }
      }
    }
    const claims=add(body,'section','');
    add(claims,'b','Whispers · unverified');
    const tale=world.tales.find(t=>world.records[t.origin].relic===r.id);
    if(tale)button(claims,'Follow the '+tale.image+' ›',()=>trail(tale));
    for(const [i,c] of r.claims.entries()){
      add(claims,'p',(i+1)+(c.parent===null?'':' from '+(c.parent+1))+' · '+dateOf(c.night)+' · '+people[c.from].name+' → '+people[c.to].name+'\n“'+c.words+'.”');
      button(claims,'Claimed at '+town(c.town),()=>{dialog.close();openMap(c.town,c.night)});
    }
    if(!tale&&!r.claims.length)add(claims,'p','No accounts have travelled yet.');
    const others=related(items,'maker',r.maker).filter(q=>q!==r);
    if(others.length){
      add(body,'b','From the same hand');
      for(const q of others)button(body,q.name+' · #'+q.id,()=>detail(q));
    }
    button(body,'‹ Back to relics',list);
  }
  return {list,detail,rumours};
}

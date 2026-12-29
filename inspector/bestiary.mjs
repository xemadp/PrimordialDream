import { illuminate } from './illumination.mjs';
import { dateOf } from '../engine/calendar.mjs';

export function bestiary(w,{body,heading,dialog,add,button,read,face,openMap,relic}){
  const town=id=>w.towns[id].name;
  const title=e=>e.name??'Unnamed · '+e.accounts[0].figure.shape;
  const art=(parent,f)=>illuminate(add(parent,'canvas',''),w.worldSeed,f);
  const local=v=>w.realms[v.region].culture;
  const describe=f=>f.shape+' with '+f.mark;
  let page=0,query='';
  function list(){
    heading.textContent='Dream Bestiary';
    body.replaceChildren();
    dialog.scrollTop=0;
    add(body,'p','A name requires two sleepers with matching accounts and no known borrowed image. These leaves record dreams. What walked abroad is uncertain.');
    if(!w.bestiary.length){
      add(body,'p','No figures recorded yet. Read a later year.');
      return;
    }
    const bar=add(body,'div','');
    bar.className='relicSearch';
    const input=add(bar,'input','');
    input.type='search';
    input.placeholder='Name, witness, feature, place or belief';
    input.setAttribute('aria-label','Search the Bestiary');
    input.value=query;
    const count=add(body,'small','');
    const grid=add(body,'div','');
    grid.className='relicGrid';
    const pager=add(body,'div','');
    function draw(){
      const entries=w.bestiary.filter(e=>!query||[title(e),
        ...e.variants.map(v=>[local(v),v.reading,e.name?v.title:'']),
        ...e.accounts.map(a=>[town(a.town),w.people[a.id].name,describe(a.figure),a.object])]
        .join(' ').toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a,b)=>Number(!!b.name)-Number(!!a.name)||b.accounts.at(-1).night-a.accounts.at(-1).night);
      count.textContent=entries.length+' entries · '+entries.filter(e=>e.name).length+' named';
      grid.replaceChildren();
      for(const e of entries.slice(page*12,page*12+12)){
        const b=button(grid,'',()=>detail(e));
        b.dataset.figure=e.key;
        art(b,e.accounts.at(-1).figure);
        add(b,'span',title(e));
        add(b,'small',e.accounts.length+' seen · '+e.variants.length+' forms');
      }
      pager.replaceChildren();
      if(page)button(pager,'‹ Previous',()=>{page--;list()});
      if((page+1)*12<entries.length)button(pager,'More ›',()=>{page++;list()});
    }
    input.oninput=()=>{query=input.value;page=0;draw()};
    draw();
  }
  function detail(e){
    heading.textContent=title(e);
    dialog.scrollTop=0;
    body.replaceChildren();
    button(body,'‹ All figures',list);
    const first=e.accounts[0];
    add(body,'p','First recorded in '+town(first.town)+' · '+dateOf(first.night)+(e.name?' · Named '+dateOf(e.named):' · Unconfirmed'));
    button(body,'Map sightings ›',()=>{dialog.close();openMap(first.town,w.night,e.key)});
    for(const v of e.variants){
      const row=add(body,'section','');
      row.className='relicHero';
      const a=e.accounts.find(a=>a.variant===v.id);
      const f=a.figure;
      art(row,f);
      const info=add(row,'div','');
      add(info,'b',(e.name?v.title+' · ':'')+local(v));
      add(info,'p',describe(f)+' · '+f.eyes+(f.eyes===1?' eye':' eyes'));
      add(info,'em','Read as '+v.reading+'.');
      add(info,'small',dateOf(v.first));
    }
    for(const id of e.disputed){
      const other=w.bestiary[id];
      button(body,'Possible confusion · '+title(other)+' · '+other.accounts[0].figure.mark,()=>detail(other));
    }
    for(const r of w.relics)if(r.dream?.figure?.key===e.key)
      button(body,'Depicted in #'+r.id+' · '+r.name,()=>relic(r.id));
    add(body,'h3','Witnesses');
    for(const a of e.accounts){
      const line=add(body,'section','');
      face(line,a.id,dateOf(a.night)+' · '+town(a.town));
      add(line,'p',a.figure.shape+' · '+a.figure.action+' · '+a.object+' · '+a.feeling);
      const simultaneous=e.accounts.find(other=>other.night===a.night&&other.town!==a.town&&!other.figure.inherited&&!a.figure.inherited);
      if(simultaneous)add(line,'em','The same night in '+town(simultaneous.town)+' · '+w.people[simultaneous.id].name);
      add(line,'small',(a.figure.inherited?'Earlier image recalled':'No known source')+(a.response?' · '+a.response:''));
      if(a.figure.source&&a.figure.source!==e.key){
        const source=w.bestiary.find(x=>x.key===a.figure.source);
        if(source)button(line,'Earlier form · '+title(source),()=>detail(source));
      }
      if(a.relic!==undefined)button(line,'Dreamed of #'+a.relic,()=>relic(a.relic));
      button(line,'Read dream ›',()=>read(a.id,a.night,a.night));
    }
  }
  return {list,detail};
}

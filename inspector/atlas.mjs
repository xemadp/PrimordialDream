import { stream } from '../engine/world.mjs';
import { seat, earliest, today } from '../engine/ages.mjs';
import { load } from './replay.mjs';
import { dateOf, days } from '../engine/calendar.mjs';
import { relief } from './relief.mjs';
import { portrait } from './portrait.mjs';
import { neighbours, resident } from '../engine/inhabitants.mjs';

const colors=['#ffc190','#aad5ff','#e599b2','#99e4ce','#ffe593','#d5a5ff','#bcecff','#e2f5af'];
export async function atlas(latest,person,visit,townId=person.townId,night=latest.night,key,zoom=-1,political=false) {
  const world=night===undefined?latest:await load({view:'map',seed:latest.worldSeed,night,figure:key});
  if(!world)return;
  const dialog=document.getElementById('atlas');
  const terrain=document.getElementById('terrain');
  const town=document.getElementById('town');
  document.getElementById('land').textContent=world.name+' · Year '+world.year+' · '+world.climate;
  document.getElementById('leave').onclick=()=>dialog.close();
  const svg=terrain.querySelector('svg');
  const {canvas,points}=relief(world,colors,zoom,political);
  terrain.replaceChildren(canvas,svg);
  svg.replaceChildren();
  for(const road of world.roads){
    const from=points[road.a],to=points[road.b];
    const line=document.createElementNS(svg.namespaceURI,'path');
    for(const [key,value] of Object.entries({d:`M${2*from.x} ${2*from.y} Q${from.x+to.x+8} ${from.y+to.y-12} ${2*to.x} ${2*to.y}`,fill:'none',
      'stroke-width':road.conflict!==undefined?4:2,stroke:road.conflict!==undefined?'#ff624f':road.mode==='local'?colors[world.towns[road.a].realm]:'#fff','stroke-dasharray':road.sea?'2 8':road.mode==='local'?'none':'5 5'}))
      line.setAttribute(key,value);
    svg.append(line);
  }
  function add(parent,type,text){
    const el=document.createElement(type);
    el.textContent=text;
    parent.append(el);
    return el;
  }
  const years=document.getElementById('mapYears');
  years.replaceChildren();
  const focus=(id,region)=>atlas(latest,person,visit,id,night,key,region,political);
  if(world.canonical){
    const regions=add(years,'select','');
    regions.setAttribute('aria-label','Zoom to region');
    add(regions,'option','Entire world').value=-1;
    for(const r of world.realms)add(regions,'option',r.title).value=r.id;
    regions.value=zoom;
    regions.onchange=()=>focus(+regions.value<0?townId:seat(+regions.value),+regions.value);
    add(years,'button',political?'Geography':'Political borders').onclick=()=>atlas(latest,person,visit,townId,night,key,zoom,!political);
    const slider=add(years,'input','');
    slider.type='range';slider.setAttribute('aria-label','Historical map date');
    slider.min=Math.min(latest.night,earliest(today(Date.now()))+days);
    slider.max=latest.night;slider.value=night;
    const label=add(years,'output',dateOf(night));
    slider.oninput=()=>label.textContent=dateOf(+slider.value);
    slider.onchange=()=>atlas(latest,person,visit,townId,+slider.value,key,zoom,political);
    add(years,'small',zoom<0?'Select a region to zoom · dotted sea routes':world.realms[zoom].terrain);
  }
  if(world.people){
    function jump(label,target){
      const b=add(years,'button',label);
      b.disabled=night===target;
      b.onclick=()=>atlas(latest,person,visit,townId,target,key,zoom,political);
    }
    jump('− Year',Math.max(world.canonical?earliest(today(Date.now())):0,night-days));
    add(years,'span',dateOf(night));
    jump('+ Year',Math.min(latest.night,night+days));
    jump('Reading date',latest.night);
    add(years,'small','Red · conflict or damage   /   Gold · low stores   /   '+(world.canonical?'† Abandoned':'Violet · shrine dissent'));
  }
  const sightings=world.bestiary?.find(e=>e.key===key)?.accounts??[];
  if(key)add(years,'small','✧ '+key.split('-')[0]+' · '+sightings.length+' recorded sightings');
  const pins=world.towns.map(t=>{
    const pin=add(terrain,'button',(t.size==='capital'?'✦ ':'')+t.name);
    if(world.canonical){
      pin.hidden=zoom<0?t.id!==seat(t.realm):t.realm!==zoom;
      pin.textContent=zoom<0?world.realms[t.realm].title:(t.ruin?'† ':t.port?'⚓ ':'')+t.name;
    }
    pin.style.left=points[t.id].x/4.5+'%';
    pin.style.top=points[t.id].y/2.7+'%';
    if(world.canonical){
      if(zoom<0&&!pin.hidden){
        const region=points.filter((p,i)=>world.towns[i].realm===t.realm);
        pin.style.left=region.reduce((sum,p)=>sum+p.x,0)/region.length/4.5+'%';
        pin.style.top=region.reduce((sum,p)=>sum+p.y,0)/region.length/2.7+'%';
      }
      pin.style.left='clamp(54px, '+pin.style.left+', 100% - 54px)';
      pin.style.top='clamp(34px, '+pin.style.top+', 100% - 24px)';
    }
    pin.style.color=colors[political?t.controller:t.realm];
    pin.dataset.capital=t.size==='capital';
    if(t.population){
      pin.dataset.state=t.damage||t.unrest?'danger':t.stock<2?'hunger':t.sect?'sect':'';
      pin.title=t.population.length+' residents · '+(t.damage?'rebuilding':t.unrest?'unrest':t.stock<2?'low stores':t.sect?'dissent':'stable');
    }
    const n=sightings.filter(a=>a.town===t.id).length;
    if(n){
      pin.textContent='✧ '+n+' '+t.name;
      pin.style.outline='1px solid #ffdc99';
    }
    pin.onclick=()=>world.canonical&&zoom<0?focus(t.id,t.realm):select(t.id);
    return pin;
  });
  function select(id){
    townId=id;
    pins.forEach((pin,i)=>pin.setAttribute('aria-pressed',i===id));
    const t=world.towns[id],r=world.realms[t.realm],f=r.faith;
    town.replaceChildren();
    add(town,'h3',t.name+' · '+t.size+' · '+r.culture).style.color=colors[t.realm];
    if(world.canonical){
      skyline(add(town,'canvas',''),world,t);
      const m=t.market;
      add(town,'p',m.raw+' '+r.ore+' · '+m.fuel+' '+r.fuel+' → '+m.output+' '+r.product+' · '+m.imports+' supply routes · '+m.orders+' unfilled orders');
      if(t.ruin)add(town,'button','Follow displaced families ›').onclick=()=>focus(seat(t.realm),t.realm);
      if(t.founded>=461+Math.floor(world.low/days))add(town,'p','Latest charter or rebuilding · '+t.founded);
      add(town,'b',(t.ruin?'Abandoned · ':'')+world.realms[t.controller].title+' · '+world.realms[t.controller].government);
      add(town,'button',zoom<0?'Zoom to '+r.title:'‹ Entire world').onclick=()=>focus(id,zoom<0?t.realm:-1);
    }
    add(town,'p',[r.terrain,r.mix,'magic: '+r.magic,r.goods,r.technology+' (tier '+r.tier+')'].join(' · '));
    if(t.population){
      add(town,'p',[t.port?'Harbour':'Inland','Ruled by '+(world.realms[t.controller]??r).ruler,
        t.damage?'Rebuilding':t.stock===0?'Famine':t.stock===1?'Low stores':'Provisioned'].join(' · '));
      add(town,'p','House '+r.house+' · '+r.policy+' · '+t.guilds+' workshops founded');
      add(town,'p',(t.sect?f.sect:f.name)+' keeps the shrine. '+(t.festival===undefined?t.custom:'Local households '+t.custom+'.'));
      add(town,'p',t.population.length+' recorded residents · '+t.population.filter(i=>world.people[i].age<18).length+' children');
    }
    const ids=t.population??neighbours(world,id,person.personSeed);
    const bar=add(town,'div','');
    bar.className='census';
    let page=0,search,group;
    if(t.population){
      const recent=t.history.filter(e=>e.night>night-days);
      const total=type=>recent.filter(e=>e.type===type).length;
      if(world.canonical)add(bar,'div','Past year · '+t.population.filter(i=>world.people[i].age===0).length+' infants · '+total('death')+' recorded disaster deaths');
      else add(bar,'div','Past year · '+total('birth')+' born · '+total('death')+' died · '+
        (total('traveller')+total('refuge'))+' arrived');
      add(bar,'div','Workshop mark · '+t.signs.seal);
      search=add(bar,'input','');
      search.type='search';
      search.placeholder='Name, trade, culture or origin';
      search.setAttribute('aria-label','Find a resident');
      group=add(bar,'select','');
      group.setAttribute('aria-label','Residents');
      for(const [value,name] of [['all','All residents'],['adult','Dreamers'],['child','Children'],['birth','Born here'],
        ['traveller','Beyond the map'],['refuge','Refugees'],['new','Arrived this year']])
        add(group,'option',name).value=value;
      search.oninput=group.onchange=()=>{page=0;list()};
    }
    const nav=add(bar,'div',''),people=add(town,'section','');
    function list(){
      const filter=group?.value,needle=search?.value.trim().toLowerCase();
      const rows=ids.map(seed=>world.people?.[seed]??resident(world,seed)).filter(p=>{
        if(filter==='adult'&&p.age<18||filter==='child'&&p.age>=18||filter==='birth'&&!p.parents.length||
           filter==='traveller'&&!p.beyond||filter==='refuge'&&p.origin===undefined||
           filter==='new'&&(!(p.beyond||p.origin!==undefined)||p.arrived<=night-days))return false;
        return !needle||[p.name,p.culture,p.race,p.age>=18?p.trade:'',p.beyond,world.towns[p.origin]?.name,p.personSeed].join(' ').toLowerCase().includes(needle);
      });
      const limit=12,first=page*limit;
      nav.replaceChildren();
      people.replaceChildren();
      if(page)add(nav,'button','‹').onclick=()=>{page--;list()};
      add(nav,'span',rows.length?' '+(first+1)+'–'+Math.min(rows.length,first+limit)+' of '+rows.length+' residents ':'No residents match');
      if(first+limit<rows.length)add(nav,'button','›').onclick=()=>{page++;list()};
      for(const p of rows.slice(first,first+limit)){
        const seed=p.personSeed;
        const origin=p.beyond??world.towns[p.origin]?.name;
        const button=add(people,'button',p.name+' · '+p.age+(p.age<18?'':' · '+p.trade)+(origin?' · from '+origin:''));
        button.title='№ '+seed+' · '+p.culture+' · '+p.race;
        const face=document.createElement('canvas');
        face.className='portrait';
        portrait(face,p);
        button.prepend(face);
        button.disabled=(seed===person.personSeed&&night===latest.night)||p.age<18;
        button.onclick=()=>{dialog.close();visit(seed,night)};
      }
    }
    if(!world.canonical||!t.ruin)list();
    else bar.hidden=true;
    add(town,'b','Chronicle');
    const history=[...t.history].reverse();
    const label=h=>(h.night===undefined?h.year:dateOf(h.night))+' · '+h.fact;
    for(const h of history.slice(0,8))add(town,'div',label(h));
    if(history.length>8){
      const earlier=add(town,'details','');
      add(earlier,'summary','Earlier years');
      let offset=8,end=t.earlier;
      const more=add(earlier,'button','Older entries');
      async function older(){
        if(offset===history.length&&end){
          const batch=await load({view:'history',seed:world.worldSeed,night,id:t.id,end});
          if(!batch)return;
          history.push(...[...batch].reverse());
          end-=batch.length;
        }
        for(const h of history.slice(offset,offset+30))add(earlier,'div',label(h));
        offset=Math.min(history.length,offset+30);
        if(offset<history.length||end)earlier.append(more);
        else more.remove();
      }
      more.onclick=older;
      older();
    }
    if(!t.population||t.festival!==undefined)add(town,'p',t.event.custom);
    add(town,'b',f.name);
    add(town,'p',f.myth+' The faithful '+f.rite+'. The '+f.sect+' teach that '+f.dissent+'.');
    for(const a of sightings.filter(a=>a.town===id)){
      add(town,'button',dateOf(a.night)+' · '+a.figure.shape+' ›').onclick=()=>{
        dialog.close();visit(a.id,a.night,a.night);
      };
    }
    add(town,'b','Creatures');
    add(town,'p',Object.values(t.fauna).filter(Boolean).join(' · '));
    add(town,'b','Roads · dashed lines cross borders');
    for(const index of t.routes){
      const road=world.roads[index],other=road.a===id?road.b:road.a;
      add(town,'button',world.towns[other].name+' · '+road.mode+' · '+road.terms).onclick=()=>{
        if(world.canonical&&world.towns[other].realm!==zoom)return focus(other,world.towns[other].realm);
        select(other); pins[other].focus();
      };
    }
  }
  select(townId);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  (pins[townId].hidden?pins[seat(world.towns[townId].realm)]:pins[townId]).scrollIntoView({block:'nearest',inline:'center'});
}

function skyline(canvas,w,t){
  canvas.width=240;canvas.height=44;canvas.className='skyline';
  canvas.setAttribute('aria-label',t.name+(t.ruin?' in ruins':' skyline'));
  const c=canvas.getContext('2d'),draw=stream(w.worldSeed,t.id,1302);
  const rect=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  rect('#201731',0,0,240,44);
  for(let i=0;i<60;i++)rect('#e3bb9a',draw([i*4,i*3]),draw([3,5,8,11,15,17,20]),1,1);
  c.fillStyle=colors[t.realm];c.beginPath();c.arc(182,16,9,0,Math.PI*2);c.fill();
  for(let i=0;i<240;i++)rect('#493259',i,23+Math.round(4*Math.sin(i/15)+3*Math.cos(i/7)),1,30);
  const high=t.size==='capital'?7:0;
  for(let x=0;x<240;x+=draw([6,9,11,15])){
    const h=t.ruin?draw([2,4,8]):draw([6,10,12,16,17])+high;
    const y=38-h;
    rect('#100f22',x,y,10,h);
    if(!t.ruin){
      for(let j=0;j<5;j++)rect('#100f22',x+j,y-j-1,10-2*j,1);
      if(draw([true,true,false]))rect(colors[t.realm],x+4,y+2,1,3);
    }
  }
  rect(t.port?'#364365':'#100f22',0,38,240,6);
  if(t.port)for(let i=0;i<30;i++)rect('#9b9aca',i*8,draw([39,41,43]),4,1);
}

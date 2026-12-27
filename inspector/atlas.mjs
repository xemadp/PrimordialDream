import { relief } from './relief.mjs';
import { portrait } from './portrait.mjs';
import { neighbours, resident } from '../engine/inhabitants.mjs';

const colors=['#ffc190','#aad5ff','#e599b2','#99e4ce','#ffe593','#d5a5ff'];
export function atlas(world,person,visit) {
  const dialog=document.getElementById('atlas');
  const terrain=document.getElementById('terrain');
  const town=document.getElementById('town');
  document.getElementById('land').textContent=world.name+' · Year '+world.year+' · '+world.climate;
  document.getElementById('leave').onclick=()=>dialog.close();
  const svg=terrain.querySelector('svg');
  terrain.replaceChildren(relief(world,colors),svg);
  svg.replaceChildren();
  for(const road of world.roads){
    const from=world.towns[road.a],to=world.towns[road.b];
    const line=document.createElementNS(svg.namespaceURI,'line');
    for(const [key,value] of Object.entries({x1:from.x,y1:from.y,x2:to.x,y2:to.y,
      'stroke-width':2,stroke:road.mode==='local'?colors[from.realm]:'#fff','stroke-dasharray':road.mode==='local'?'none':'5 5'}))
      line.setAttribute(key,value);
    svg.append(line);
  }
  function add(parent,type,text){
    const el=document.createElement(type);
    el.textContent=text;
    parent.append(el);
    return el;
  }
  const pins=world.towns.map(t=>{
    const pin=add(terrain,'button',(t.size==='capital'?'✦ ':'')+t.name);
    pin.style.left=t.x/7.2+'%';
    pin.style.top=t.y/3.8+'%';
    pin.style.color=colors[t.realm];
    pin.dataset.capital=t.size==='capital';
    pin.onclick=()=>select(t.id);
    return pin;
  });
  function select(id){
    pins.forEach((pin,i)=>pin.setAttribute('aria-pressed',i===id));
    const t=world.towns[id],r=world.realms[t.realm],f=r.faith;
    town.replaceChildren();
    add(town,'h3',t.name+' · '+t.size+' · '+r.culture).style.color=colors[t.realm];
    add(town,'p',[r.terrain,r.mix,'magic: '+r.magic,r.goods,r.technology+' (tier '+r.tier+')'].join(' · '));
    add(town,'b','Residents');
    const people=add(town,'section','');
    let ids=neighbours(world,id,person.personSeed);
    if(!ids.length) ids=neighbours(world,id,0);
    for(const seed of ids){
      const p=resident(world,seed);
      const button=add(people,'button',p.name+' · '+p.trade);
      const face=document.createElement('canvas');
      face.className='portrait';
      portrait(face,p);
      button.prepend(face);
      button.disabled=seed===person.personSeed;
      button.onclick=()=>{dialog.close();visit(seed)};
    }
    add(town,'b','Chronicle');
    for(const h of t.history)add(town,'div',h.year+' · '+h.fact);
    add(town,'p',t.event.custom);
    add(town,'b',f.name);
    add(town,'p',f.myth+' The faithful '+f.rite+'. The '+f.sect+' teach that '+f.dissent+'.');
    add(town,'b','Creatures');
    add(town,'p',Object.values(t.fauna).filter(Boolean).join(' · '));
    add(town,'b','Roads · dashed lines cross borders');
    for(const index of t.routes){
      const road=world.roads[index],other=road.a===id?road.b:road.a;
      add(town,'button',world.towns[other].name+' · '+road.mode+' · '+road.terms).onclick=()=>{
        select(other); pins[other].focus();
      };
    }
  }
  select(person.townId);
  dialog.showModal();
  dialog.scrollTop=0;
  pins[person.townId].scrollIntoView({block:'nearest',inline:'center'});
}

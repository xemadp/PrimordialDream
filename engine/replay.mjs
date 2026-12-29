import { geography } from './ages.mjs';
import { edition } from './edition.mjs';
import { advance, biographyAt } from './chronicle.mjs';
import { selected } from './calendar.mjs';

// Each cursor owns its queues and world. Only a structured clone may leave
// the worker. A second cursor lets the map go backwards without losing today.
export function replaySession(){
  const canonical=edition();
  const cursors=[];
  let lookup;
  return function replay(request){
    const {seed,night,view='reading',id,follow=false,figure,end}=request;
    if(geography(seed))return {data:canonical(request),steps:0};
    let state=cursors.filter(c=>c.world.worldSeed===seed&&c.world.night<=night)
      .sort((a,b)=>b.world.night-a.world.night)[0];
    const start=state?.world.night??-1;
    if(state)cursors.splice(cursors.indexOf(state),1);
    // Keep at most one large simulation resident.
    if(night>18000||cursors[0]?.world.night>18000)cursors.length=0;
    else cursors.length=Math.min(1,cursors.length);
    if(start!==night){
      lookup=undefined;
      state=advance(seed,night,state);
    }
    cursors.unshift(state);
    const w=state.world;
    const steps=Math.floor(night/90)-Math.floor(start/90);
    if(view==='records')return {data:w,steps};
    if(view==='history')return {data:w.towns[id].history.slice(Math.max(0,end-30),end).map(entry),steps};
    if(view==='map')return {data:mapView(w,figure),steps};
    if(lookup?.world!==w){
      lookup={world:w,selected:selected(w),adults:w.people.filter(p=>p&&!p.death&&p.age>=18).map(p=>p.personSeed)};
    }
    const original=w.people[id];
    let row=id===undefined?w.people[lookup.selected]:original;
    let related=false;
    if(follow&&!adult(row)){
      const kin=row?[row.spouse,...row.children,...row.parents,row.personSeed<192?row.personSeed^1:null]:[];
      row=kin.map(i=>w.people[i]).find(adult);
      related=!!row;
      row??=w.people[lookup.selected];
    }
    const result={worldSeed:seed,related,night,name:w.name,selected:lookup.selected,adults:lookup.adults,people:{}};
    if(original)result.people[id]=identity(original);
    if(adult(row)){
      const p=biographyAt(w,row.personSeed);
      result.reader=p;
      result.people[row.personSeed]=identity(row);
      for(const r of p.relationships)result.people[r.personSeed]=identity(w.people[r.personSeed]);
      const sibling=p.history.some(e=>e.publicId)&&w.people[p.relationships[0].personSeed];
      if(adult(sibling))result.sibling=biographyAt(w,sibling.personSeed);
      const town=w.towns[p.townId];
      result.towns={[town.id]:{name:town.name,event:town.event,realm:town.realm,history:town.history.slice(-12)}};
      result.realms={[town.realm]:{ruler:w.realms[town.realm].ruler}};
      result.bestiary=w.bestiary.map(e=>({key:e.key,count:e.accounts.length}));
      result.relics={};
      for(const {relic} of p.history)if(relic!==undefined){
        const {name,description}=w.relics[relic];
        result.relics[relic]={name,description};
      }
    }
    return {data:result,steps};
  };
}

function adult(p){return p&&!p.death&&p.age>=18}
function identity({worldSeed,personSeed,parents,age,gender,name,race,culture,trade,origin,beyond,arrived,born,death}){
  return {worldSeed,personSeed,parents,age,gender,name,race,culture,trade,origin,beyond,arrived,born,death};
}

function entry({year,night,type,fact}){return {year,night,type,fact}}

function mapView(w,figure){
  const {worldSeed,night,year,name,climate,roads,realms}=w;
  const people={};
  const towns=w.towns.map(t=>{
    for(const id of t.population)people[id]=identity(w.people[id]);
    const {names,...town}=t;
    let first=Math.max(0,t.history.length-38);
    while(first>0&&t.history[first-1].night>night-360)first--;
    town.earlier=first;
    town.history=t.history.slice(first).map(entry);
    return town;
  });
  const bestiary=figure?w.bestiary.filter(e=>e.key===figure):[];
  return {worldSeed,night,year,name,climate,roads,realms,towns,people,bestiary};
}

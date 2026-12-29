import { stream } from './world.mjs';
import { days } from './calendar.mjs';
import { timeline, citizen, earliest, horizon } from './ages.mjs';
import { census, reading, collectionAt, identity } from './generations.mjs';

// Keep only the selected world. Dated reads are projections, never clock mutations.
export function edition(){
  let w,adults,archive;
  return function project({seed,night,view,id,follow,figure,present=night}){
    if(night<earliest(present)||night>present+horizon)throw RangeError('Outside the available ages');
    if(w?.worldSeed!==seed||w.night!==night){
      w=timeline(seed,night);
      adults=census(w);
      archive=null;
    }
    const low=Math.max(earliest(present),w.low);
    const {name,year,climate,realms,roads}=w;
    const base={name,year,canonical:true,worldSeed:seed,night,low,climate,realms,roads};
    const towns=w.towns.map(t=>({...t,history:t.history.filter(e=>e.night>=low)}));
    if(view==='records'){
      return {...base,towns,records:w.records.filter(e=>e.night>=low),ages:w.ages.filter((a,i)=>i===0||a.night>=low)};
    }
    if(view==='collection'||figure){
      if(archive?.low!==low)archive={low,...collectionAt({...w,low:Math.max(w.low,low)})};
      if(view==='collection')return archive;
    }
    if(view==='map'){
      const people={};
      for(const town of towns)for(const i of town.population){
        const {name,age,culture,race,gender,parents,trade,origin,beyond,arrived}=identity(w,i);
        people[i]={name,age,culture,race,gender,parents,trade,origin,beyond,arrived,personSeed:i,worldSeed:seed};
      }
      return {...base,towns,people,bestiary:figure?archive.bestiary.filter(f=>f.key===figure):[]};
    }
    if(view==='kin'){
      const p=identity(w,id);
      if(!p)return {};
      return {p,family:[...p.parents,p.spouse,...p.children].filter(i=>i!==undefined).map(i=>identity(w,i)).filter(Boolean)};
    }
    const selected=stream(seed,night,514)(adults);
    const person=id??selected;
    const original=identity(w,person);
    let focus=person,related=false;
    if(follow&&!adults.includes(person)){
      const kin=original?[original.spouse,...original.children,...original.parents]:[];
      focus=kin.find(i=>adults.includes(i));
      related=focus!==undefined;
      focus??=selected;
    }
    const result=reading(w,focus);
    const latest=w.records.slice(-12).filter(e=>e.night>=low).reverse();
    const data={...base,adults,selected,related,latest,age:w.ages[0].title,
      towns:towns.map(t=>({name:t.name,realm:t.realm,history:t.history.slice(-12),event:t.event})),
      people:{},bestiary:[],...result};
    if(original&&focus!==person)data.people[person]=original;
    return data;
  };
}

export function witness(event){
  return event.actor??citizen(Math.floor(event.night/days)-30,event.town,1);
}

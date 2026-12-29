import { stream } from './world.mjs';
import { days } from './calendar.mjs';
import { heraldry, word, exportsByCulture } from './traditions.mjs';
import { cultures, ancestry, localName, regions } from './regions.mjs';
import { additions, incidents, pressures } from './content.mjs';
import { landscapes } from './lore.mjs';
import { occupation } from './work.mjs';

export const minimum=320;
const sizes={capital:100,'walled city':72,city:56,'market town':40,village:24,hamlet:8};

// Each town allocates its own blocks. No birth or arrival reuses a dead person's id.
export function nextId(t){
  const n=t.issued++;
  return 192*Math.floor(n/8)+t.id*8+n%8;
}

export function establish(w,t,introduce){
  const draw=stream(w.worldSeed,t.id,85610);
  t.capacity=minimum+(sizes[t.size]??24)+draw([4,8,12,16,20]);
  t.issued=0;
  t.names=new Set();
  for(let i=0;i<t.capacity;i++){
    const id=nextId(t);
    const born=i<8?undefined:-(8+draw(ages))*days;
    const p=introduce(t,id,born);
    if(i<8)continue;
    const other=draw(t.population);
    const companion=other===id?t.population[i-1]:other;
    const district=draw(t.districts);
    const image=draw([t.signs.seal,t.signs.wild,'door of the '+district,'shadow of the '+t.signs.animal]);
    const [fact,detail]=draw([
      ['played in '+district,'We took turns hiding behind the '+image+'.'],
      ['learned the paths of '+district,'We drew the '+image+' in dust along the wall.'],
      ['kept a secret in '+district,'I made a sign for us alone. It looked like the '+image+'.'],
      ['knew the alleys of '+district,'We carved the '+image+' into a gatepost.']
    ]);
    p.log.push({night:0,type:'childhood',kind:'summer',fact,detail,other:companion,image,
      token:[image,'footsteps in the lane','plaster dust']});
    if(-born>=18*days)recollect(p,0,draw,draw(t.population.slice(0,8)));
  }
}
const ages=Array.from({length:53},(_,i)=>i);

// Origin is off-map. A language family can be familiar without a fictitious
// journey from one of the recorded towns.
export function arrive(w,t,at,draw,introduce,note,log,host){
  const id=nextId(t);
  const p=introduce(t,id,at-draw([18,19,21,23,27,32,36,41,49])*days,[],at);
  const frontier=t.routes.map(i=>w.roads[i]).find(r=>r.conflict!==undefined);
  if(frontier&&draw([true,false,false,false])){
    const from=w.towns[frontier.a===t.id?frontier.b:frontier.a];
    p.origin=from.id;
    p.culture=w.realms[from.realm].culture;
  }else{
    const caravan=stream(w.worldSeed,t.id,89116+Math.floor(at/(days*4)));
    p.culture=caravan(cultures);
    p.beyond=word(caravan,p.culture);
    p.route=draw([t.port?'landed on the last tide':'came over the high pass','followed the winter caravan',
      'came with the travelling smiths','walked out of the mist','appeared inside the locked city gates']);
  }
  t.names.delete(p.name);
  p.name=localName(stream(w.worldSeed,id,98541),p.culture,t.names);
  p.race=ancestry(draw,p.culture);
  Object.assign(p,occupation(draw,{culture:p.culture,fields:regions[p.culture].fields}));
  const fact=p.beyond?p.route+' from '+p.beyond:'fled the fighting at '+w.towns[p.origin].name;
  const record=note(t,at,p.name+' '+fact,{type:p.beyond?'traveller':'refuge',cause:p.beyond?undefined:frontier.conflict,actors:[id,host.personSeed]});
  log(p,at,'arrival',host.personSeed,fact,record);
  if(p.beyond){
    const sign=heraldry(draw,p.culture);
    p.emblem=sign.seal;
    p.log.at(-1).detail='In '+p.beyond+' we marked our doors with the '+sign.seal+'. '+p.log.at(-1).detail;
    p.log.at(-1).token=[sign.seal,'a latch sliding','road dust'];
    p.emblemSource=record;
    t.imported={seal:sign.seal,by:id,at,record};
  }
  host.log.push({night:at,type:'arrival',kind:'voyage',other:id,record,
    fact:'gave shelter to '+p.name,detail:'I laid out a blanket for '+p.name+'. '+(p.beyond?'They spoke of '+p.beyond+' until dawn.':'They still smelled of smoke.'),
    image:'blanket',token:['blanket','a stranger breathing','wool']});
  return p;
}

export function season(w,t,turn,note){
  if(!turn)return;
  const at=turn*90,realm=w.realms[t.realm];
  const draw=stream(w.worldSeed,t.id,62007+turn);
  // A new reign can change who learns the arts. Existing artisans keep their skills.
  if(t.id%4===0&&turn%48===0){
    const access=['secret','rare','guild','common','ubiquitous'];
    const direction=realm.policy==='patronage'?1:realm.policy==='conscription'?-1:draw([-1,1]);
    const level=access.indexOf(realm.magic);
    realm.magic=access[level+direction]??access[level-direction];
    const tier=realm.tier;
    realm.tier=Math.min(3,Math.max(1,tier+(t.damage||t.stock===0?-1:1)));
    realm.technology=landscapes[realm.culture][realm.tier===1?3:4];
    realm.power+=realm.tier-tier;
    note(t,at,realm.ruler+' changed the teaching of magic · '+realm.magic+' · workshops use '+realm.technology,
      {type:'arts',cause:realm.decree});
  }
  if(turn%16===t.id%16){
    const signs=heraldry(draw,realm.culture);
    const old=t.signs.wild;
    t.signs={...signs,word:t.signs.word};
    t.fauna.wild=signs.wild;
    note(t,at,'The '+signs.wild+' took the nesting grounds of the '+old,{type:'wildlife'});
    t.markRecord=undefined;
    if(t.imported&&at-t.imported.at<=4*days){
      t.signs.seal=t.imported.seal;
      t.markRecord=note(t,at,'The workshops adopted the '+t.signs.seal+' of '+w.people[t.imported.by].beyond,
        {type:'emblem',cause:t.imported.record,actors:[t.imported.by]});
    }
  }
  if(t.id%4===0&&turn%24===realm.id*4){
    const old=realm.goods;
    realm.goods=draw(exportsByCulture[realm.culture].filter(g=>g!==old));
    note(t,at,'The market shifted from '+old+' to '+realm.goods,{type:'market'});
    for(const road of w.roads){
      const a=w.realms[w.towns[road.a].realm],b=w.realms[w.towns[road.b].realm];
      if(a!==realm&&b!==realm)continue;
      if(a===b)road.terms=a.goods+' road';
      else if(road.mode==='trade')road.terms=a.goods+' for '+b.goods;
    }
  }
}

// A quiet year can matter even if a town suffers no recorded catastrophe.
export function recollect(p,at,draw,other){
  const kind=draw(draw([true,false,false])?additions.youth:additions.adult);
  const [fact,detail,a,b]=incidents[kind];
  p.log.push({night:at,type:'personal',kind,other,fact,detail:detail||p.place.magic,
    feelings:[a,b],motive:pressures[kind].slice(0,2)});
}

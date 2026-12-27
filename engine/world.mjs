import { picker, validateSeed } from './random.mjs';
import { cultures, homeland, regions } from './regions.mjs';
import { turningPoints, landscapes, divineNames, mysteries, portents, beasts, markings, species, horrors } from './lore.mjs';

export const year = 461;

// Independent draws keep navigation, map rendering and biography order immaterial.
export function stream(seed,id,salt) {
  return picker((seed ^ Math.imul(id+1,0x9e3779b1) ^ salt) >>> 0);
}
function shuffle(pick, values) {
  const rest=[...values], result=[];
  while(rest.length) result.push(rest.splice(rest.indexOf(pick(rest)),1)[0]);
  return result;
}

function covenant(pick, culture) {
  const [title,legend,rite,dissent]=pick(mysteries);
  const god=pick(divineNames)+' of '+title;
  return { name: regions[culture].faith, god, myth:god+' '+legend+'.', rite,
    sect:pick(['Keepers','Pilgrims','Exiles'])+' of '+title, dissent,
    schism:year-pick([31,54,76,88]) };
}

export function continent(worldSeed) {
  validateSeed(worldSeed);
  const pick=stream(worldSeed,0,131);
  const name=pick(['Eld','Thorn','Vahr','Shen','Khaz','Ilm','Ur','Cair'])+
    pick(['aveth','oria','andor','uneth','areth','avir','undal','esh']);
  const climate=pick(['strife','strife','strife','decline','renewal']);
  const magic=shuffle(pick,['secret','rare','guild','guild','common','ubiquitous']);
  const mixes=shuffle(pick,['closed','local','local','mixed','mixed','crossroads']);
  const tiers=shuffle(pick,[1,1,2,2,3,3]);
  const realms=shuffle(pick,cultures).map((culture,id)=>{
    const [terrain,goods,field,early,late]=landscapes[culture];
    const tier=tiers[id];
    return {id,culture,terrain,goods,field,tier, technology:tier===1?early:late,
      magic:magic[id],mix:mixes[id],faith:covenant(pick,culture),
      power:tier+(culture==='Varkesh Marches'?2:0)+pick([0,1,2])};
  });
  const towns=[], used=new Set();
  for (const realm of realms) {
    for(let i=0;i<4;i++){
      const id=towns.length;
      const draw=stream(worldSeed,id,703);
      const base=homeland(draw,realm.culture);
      if(used.has(base.town)) base.town+=' '+(id+1);
      used.add(base.town);
      const x=(realm.id%3)*2+i%2, y=Math.floor(realm.id/3)*2+Math.floor(i/2);
      const common=draw(beasts), wild=draw(markings)+' '+draw(species);
      const horror=draw(odds)===0?draw(horrors):null;
      towns.push({id,realm:realm.id,name:base.town,size:i===0?'capital':base.size,
        x:60+x*120+draw([-5,0,5]), y:53+y*88+draw([-9,0,9]),
        room:base.room, founded:year-145-draw([0,19,31,42,73,102]),
        fauna:{common,wild,horror}, routes:[]});
    }
  }
  const roads=[];
  function connect(a,b){
    const from=towns[a],to=towns[b], left=realms[from.realm],right=realms[to.realm];
    const rival=left.id!==right.id;
    const winner=left.power>=right.power?left:right;
    let mode=rival?pick(['trade','trade','disputed','tribute']):'local';
    // At least one contested frontier and one free market per continent.
    if(a===1 && rival) mode='tribute';
    if(a===5 && rival) mode='trade';
    const road={id:roads.length,a,b,mode,controller:mode==='tribute'||mode==='disputed'?winner.id:null,
      terms:!rival?left.goods+' road':mode==='trade'?left.goods+' for '+right.goods:
        winner.culture+(mode==='tribute'?' collects tribute':' holds the pass')+' with '+winner.technology};
    roads.push(road);from.routes.push(road.id);to.routes.push(road.id);
  }
  for(const {id} of realms){
    const a=4*id;
    connect(a,a+1);connect(a,a+2);connect(a+1,a+3);connect(a+2,a+3);
    if(id%3!==2)connect(a+1,a+4);
    if(id<3)connect(a+2,a+12);
  }
  for(const town of towns){
    const realm=realms[town.realm];
    const draw=stream(worldSeed,town.id,831);
    const border=town.routes.map(i=>roads[i]).find(r=>r.mode!=='local');
    const risk=climate==='renewal'?1:climate==='decline'?5:3;
    const harsh=draw([0,1,2,3,4])<risk;
    const kind=harsh?draw(['tithe','flood','siege','plague',border?.mode==='disputed'?'siege':'tithe'])
      :draw(['truce','bounty']);
    const crisis=turningPoints[kind];
    const when=year-draw([2,3,4,5]);
    town.event={id:'town-'+town.id,year:when,kind,fact:crisis.fact,image:crisis.image,
      institution:crisis.institution,custom:crisis.custom,trade:crisis.trade};
    const period=stream(worldSeed,town.id,384);
    town.history=[
      {year:town.founded,fact:'Founded as a market for '+realm.goods},
      {year:realm.faith.schism,fact:realm.faith.sect+' broke with '+realm.faith.name},
      {year:year-18,fact:period(['A generation of peace doubled the '+realm.goods+' markets',
        'The loss of the '+realm.goods+' caravans brought hunger','A levy emptied the workshops'])},
      {year:when,fact:crisis.fact},
      {year:when+1,fact:crisis.institution+' was chartered'},
    ];
  }
  return {worldSeed,name,year,climate,realms,towns,roads,portent:stream(worldSeed,0,636)(portents)};
}

const odds=Array.from({length:64},(_,i)=>i);
export function collectiveOmen(worldSeed,seed) {
  return stream(worldSeed,seed,637)(odds)===0 ? stream(worldSeed,0,636)(portents) : null;
}

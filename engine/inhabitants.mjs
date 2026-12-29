import { stream } from './world.mjs';
import { validateSeed } from './random.mjs';
import { regions, cultures, localName, ancestry } from './regions.mjs';
import { occupation } from './work.mjs';
import { traits, incidents } from './content.mjs';
import { turningPoints, motives, aftermath } from './lore.mjs';
import { remember, prioritize } from './person.mjs';

// Each complete block includes eight neighbours per settlement. Never wrap
// a missing endpoint of the final partial block into an unrelated household.
export function neighbours(world,townId,anchor) {
  const size=world.towns.length*8;
  const start=anchor-anchor%size+townId*8;
  return Array.from({length:8},(_,slot)=>start+slot).filter(id=>id<=0xffffffff);
}

const outside={closed:0, local:1, mixed:4, crossroads:7};
const exposure={secret:0,rare:1,guild:3,common:6,ubiquitous:8};
const scale=[0,1,2,3,4,5,6,7];

export function resident(world,personSeed,home) {
  validateSeed(personSeed);
  const town=world.towns[home??((personSeed>>>3)%world.towns.length)];
  const realm=world.realms[town.realm];
  const family=stream(world.worldSeed,personSeed>>>1,201);
  const culture=family(scale)<outside[realm.mix]?family(cultures.filter(c=>c!==realm.culture)):realm.culture;
  const race=realm.mix==='closed'?regions[culture].majority:ancestry(family,culture);
  const age=family([31,34,38,43,48,54,61])-(personSeed%2)*3;
  const pick=stream(world.worldSeed,personSeed,333);
  const name=localName(pick,culture,new Set());
  const knowsMagic=pick(scale)<exposure[realm.magic];
  const local=regions[realm.culture];
  const place={culture:realm.culture,town:town.name,size:town.size,room:town.room,
    custom:town.event.custom,faith:realm.faith.name,creed:realm.faith.myth,
    magic:knowsMagic?local.magic:'I had only heard whispers of the old arts.',
    fields:[realm.field,...local.fields]};
  let work=occupation(pick,place,knowsMagic);
  if((!world.people||personSeed<192)&&personSeed%8===0) work={trade:town.event.trade,trace:town.event.image};
  if(personSeed%8===2&&(!world.people||personSeed<192||pick(scale)===0)) work={trade:realm.goods+' merchant',trace:'a ledger full of orders for '+realm.technology};
  return {personSeed,gender:stream(world.worldSeed,personSeed,832)(['male','female']),worldSeed:world.worldSeed,townId:town.id,name,age,race,culture,place,knowsMagic,...work};
}

export function inhabitant(world,id) {
  const p=resident(world,id);
  const pick=stream(world.worldSeed,id,406);
  const town=world.towns[p.townId], realm=world.realms[town.realm];
  const relationships=[], history=[], memories=[];
  function link(other,role) {
    const {name,race,culture,age}=resident(world,other);
    relationships.push({id:relationships.length,personSeed:other,name,race,culture,role,
      birthOffset:p.age-age,status:'alive',attitudes:[]});
  }
  link((id^1)>>>0,id%2?'older sibling':'younger sibling');
  link((id^2)>>>0,'neighbour');
  link((id^4)>>>0,id%2?'enemy':'friend');
  const first=pick(traits);
  p.traits=[first,pick(traits.filter(t=>t!==first))];
  p.home=pick(['a rented attic','a house on the old road','a room above the stables','a courtyard full of cousins','a house shared with two families']);
  p.means=pick(['in debt','barely fed','getting by','comfortable']);
  p.belief=pick(['devout','doubtful','lapsed',realm.faith.sect]);
  function record(age,tie,kind,detail,fact,extra={}) {
    const [usual,fragment,a,b]=incidents[kind];
    const source=history.length;
    history.push({id:source,age,tie,kind,fact:fact??usual,...extra});
    relationships[tie].attitudes.push({source,feelings:[a,b]});
    memories.push({source,detail:detail??fragment,yearsAgo:p.age-age,clarity:pick(['fragmentary','vivid','uncertain'])});
  }
  record(8,0,pick(['summer','kite','lost','orchard','song']));
  record(15,1,pick(['lesson','rebuke','exam','mask']));
  const dissenter=p.belief===realm.faith.sect;
  record(19,0,'observance',dissenter?'At home we believed that '+realm.faith.dissent+'.':'We used to '+realm.faith.rite+'.');
  record(21,2,id%2?pick(['fraud','theft','envy','betrayal']):pick(['care','festival','oath','dance']));
  const beast=town.fauna.horror??'the '+pick([town.fauna.common,town.fauna.wild]);
  if(p.knowsMagic && pick([true,false])) record(22,1,'spell',p.place.magic);
  else record(22,1,'sign','By morning the tracks of '+beast+' had filled with rain.','found tracks outside the house',{motive:['warn the others','being followed home']});
  for(const index of town.routes) {
    const road=world.roads[index];
    if(road.mode==='local')continue;
    const dest=world.towns[road.a===town.id?road.b:road.a];
    const other=neighbours(world,dest.id,id)[id%8];
    if(other===undefined)continue;
    link(other,road.mode==='disputed'?'rival':'trading partner');
    const peaceful=road.mode==='trade';
    const collects=road.controller===realm.id;
    const payment=collects?'At the gate I took a share of their '+world.realms[dest.realm].goods+'.':
      'On the road to '+dest.name+' the guards took half our '+realm.goods+'.';
    record(23,relationships.length-1,peaceful?'bargain':'toll',
      peaceful?'We traded '+realm.goods+' for '+world.realms[dest.realm].goods+' on the road to '+dest.name+'.':
      payment,peaceful?'traded across the border':collects?'collected the levy':'paid the guards at the crossing',
      {road:index,motive:peaceful?['strike a fair bargain','losing my livelihood']:
        collects?['let them through','disobeying orders']:['pass unharmed','losing everything at the crossing']});
  }
  const e=town.event;
  const account=id%8<2?id%2:(id%2)^stream(world.worldSeed,id>>>1,713)([0,1]);
  const [kind,fact,detail]=turningPoints[e.kind].accounts[account];
  const access=account?'told by '+relationships[0].name:'witnessed';
  const cause=history.length;
  record(p.age-world.year+e.year,0,kind,(account?'I kept picturing ':'I could still see ')+e.image+'. '+detail,
    fact,{publicId:e.id,crisis:e.kind,image:e.image,year:e.year,access,motive:motives[e.kind][account]});
  record(p.age-1,0,aftermath[e.kind][account],undefined,undefined,{cause});
  return prioritize(remember({...p,relationships},history,memories));
}

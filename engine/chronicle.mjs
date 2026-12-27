import { devotions } from './devotions.mjs';
import { circumstances } from './circumstances.mjs';
import { continent, stream, year } from './world.mjs';
import { days } from './calendar.mjs';
import { resident, inhabitant } from './inhabitants.mjs';
import { remember, prioritize } from './person.mjs';
import { traits } from './content.mjs';
import { localName } from './regions.mjs';

// The outer promontories in the atlas have harbours.
const ports=[0,1,2,5,9,11,14,18,22,23];
const seasons=[0,1,2,3];
const incidentsByName={
  wave:['a tsunami swept through the harbour','flood','Fish hung in the rafters long after the water went down.','wreckage'],
  raid:['pirates burned the quay','flight','There was an oar in the fire and a sailor beating at it with his coat.','pitch'],
  fire:['the guildhall burned','fire','Every nail in the floor glowed red.','nails'],
  accident:['a scaffold gave way','scar','A boot kept swinging from the end of the broken plank.','splinters'],
  levy:['called in the tax on hearths','debt','The collectors measured our chimney with a length of gut.','ledger'],
  pardon:['cancelled the winter debts','pardon','The clerk tore out a page and let us eat the pieces.','paper'],
  curse:['blighted the orchards','famine','Inside every fruit was a little knot of hair.','fruit'],
  miracle:['restored the spring','harvest','The dry well began to sing before the water came.','well'],
  wedding:['married','oath','We had to hold our sleeves up to keep the wax off them.','wax'],
  birth:['welcomed a child','care','Five fingers curled round one of mine.','fingers'],
  mourning:['lost','burial','We had to borrow a second spade.','earth'],
  relief:['sent provisions','bread','The bread came wrapped in scraps of sailcloth.','bread'],
  hunger:['rationed the stores','famine','The miller swept the cracks for flour.','flour'],
  rebuild:['rebuilt the market','festival','We carried the first door upright all the way through town.','door'],
  arrival:['settled here','voyage','The road dust was still in the folds of my good clothes.','dust'],
  riot:['the hungry broke the treasury doors','strike','A loaf came sailing through the treasury window.','glass'],
  exile:['banished the leaders of the bread riot','exile','The boundary stone had a white face on the far side.','wool'],
  votive:['received an offering for the ruined crop','rite','We carried salt to the shrine in a little bowl.','salt'],
  commission:['commissioned new tools for the guild','wage','The seal on the work order was still soft.','tools'],
  smuggling:['smuggled grain across the border','toll','The guards took the cart apart and missed the flour in the wheels.','axles'],
  apprenticeship:['learned a family trade','lesson','The first day I swept the floor and watched the hands at work.','tools'],
  childhood:['grew up here','summer','In summer we passed messages through a crack in the wall.','wall'],
  vigil:['kept the temple vigil','observance','We passed the lamp from hand to hand until morning.','lamp']
};

export function snapshot(seed,night){
  if(!Number.isInteger(night)||night<0||night>360000)throw new RangeError('Invalid night');
  const w=continent(seed);
  w.night=night;
  w.year=year+Math.floor(night/days);
  w.people=[];
  for(const t of w.towns){
    t.port=ports.includes(t.id);
    t.population=[];
    t.stock=2;
    t.damage=0;
    t.devotion=0;
    t.unrest=0;
    const district=stream(seed,t.id,318);
    t.districts=['Old','Upper','Lower'].map(prefix=>prefix+' '+district(['Lantern','Tanner’s','Copper','Ferry','Amber','Lime','Weaver’s','Ash'])+' '+district(['Ward','Steps','Gate','Row']));
  }
  for(const realm of w.realms){
    realm.ruler=localName(stream(seed,realm.id,930),realm.culture,new Set());
  }
  function introduce(t,id,born,parents=[]){
    const p=resident(w,id);
    p.born=born??-p.age*days;
    p.age=Math.floor((night-p.born)/days);
    p.parents=parents;
    if(id>=192&&id%8===0)Object.assign(p,{trade:'market clerk',trace:'a smear of ink on a thumb'});
    p.children=[];
    p.log=[];
    if(parents.length){
      const elder=w.people[parents[0]];
      p.race=elder.race;
      p.culture=elder.culture;
      p.name=localName(stream(seed,id,945),p.culture,new Set(parents.map(i=>w.people[i].name)));
    }
    t.population.push(id);
    w.people[id]=p;
    return p;
  }
  for(const t of w.towns) for(let slot=0;slot<8;slot++)introduce(t,t.id*8+slot);
  const age=(p,at)=>Math.floor((at-p.born)/days);
  function log(p,at,type,other,fact){
    const [label,kind,detail,image]=incidentsByName[type];
    const variant=stream(seed,p.personSeed,at+type.length);
    const memory=variant([detail,circumstances[type][4]]);
    p.log.push({night:at,type,other,kind,detail:memory,image,fact:fact??label});
  }
  function note(t,at,fact){
    t.history.push({night:at,year:year+Math.floor(at/days),fact});
  }
  function die(t,p,at,reason){
    p.death={night:at,reason};
    p.age=age(p,at);
    note(t,at,p.name+' died · '+reason);
    const family=[...p.parents,...p.children,p.spouse,p.personSeed<192?p.personSeed^1:null];
    for(const id of family){
      const kin=w.people[id];
      if(kin&&!kin.death&&age(kin,at)>=3)log(kin,at,'mourning',p.personSeed,'lost '+p.name+' to '+reason);
    }
  }
  for(let turn=0;turn*90<=night;turn++){
    const at=turn*90;
    for(const realm of w.realms){
      if(turn && turn%48===0){
        realm.ruler=localName(stream(seed,realm.id,930+turn),realm.culture,new Set([realm.ruler]));
        note(w.towns[realm.id*4],at,realm.ruler+' took the throne');
      }
    }
    for(const t of w.towns){
      const draw=stream(seed,turn*24+t.id,991);
      const realm=w.realms[t.realm];
      const people=t.population.map(i=>w.people[i]);
      for(const p of people){
        if(age(p,at)>=stream(seed,p.personSeed,953)([62,68,72,78,82,89])) die(t,p,at,'old age');
      }
      let adults=people.filter(p=>!p.death&&age(p,at)>=18);
      if(adults.length<8 || turn%20===0){
        const id=(turn+1)*192+t.id*8+4;
        for(let i=0;i<2;i++){
          const newcomer=introduce(t,id+i,at-draw([18,19,21,24,28])*days);
          adults.push(newcomer);
          log(newcomer,at,'arrival',id+1-i);
        }
      }
      const family=p=>{
        const ancestors=new Set([p.personSeed,...p.parents]);
        if(p.personSeed<192)ancestors.add(p.personSeed^1);
        for(const parent of p.parents){
          if(parent<192)ancestors.add(parent^1);
          for(const grandparent of w.people[parent].parents)ancestors.add(grandparent);
        }
        return ancestors;
      };
      const free=adults.filter(p=>p.spouse===undefined && age(p,at)<49);
      if(free.length>1 && draw(seasons)===0){
        const a=draw(free);
        const relatives=family(a);
        const partners=free.filter(b=>b.gender!==a.gender && ![...family(b)].some(i=>relatives.has(i)));
        if(partners.length){
          const b=draw(partners);
          for(const [p,q] of [[a,b],[b,a]]){
            p.spouse=q.personSeed;
            p.wed=at;
            log(p,at,'wedding',q.personSeed,'married '+q.name);
          }
          note(t,at,a.name+' married '+b.name);
        }
      }
      const mothers=adults.filter(p=>p.gender==='female'&&p.spouse!==undefined&&!w.people[p.spouse].death
        && age(p,at)<46&&at-p.wed>=270&&p.children.length<3&&at-(p.lastBirth??-900)>450);
      if(mothers.length&&draw(seasons)===0){
        const mother=draw(mothers),father=w.people[mother.spouse];
        const child=introduce(t,(turn+1)*192+t.id*8,at,[mother.personSeed,father.personSeed]);
        for(const p of [mother,father]){
          p.children.push(child.personSeed);
          p.lastBirth=at;
          log(p,at,'birth',child.personSeed,'welcomed '+child.name);
        }
        note(t,at,child.name+' was born to '+mother.name+' and '+father.name);
      }
      for(const p of people){
        if(p.parents.length&&age(p,at)===16&&at%days===p.born%days){
          const mentor=p.parents.map(i=>w.people[i]).find(q=>!q.death);
          if(mentor){
            p.trade=mentor.trade;
            p.trace=mentor.trace;
            log(p,at,'apprenticeship',mentor.personSeed,'learned the trade of '+mentor.name);
          }
        }
        if(p.parents.length&&age(p,at)===8&&at%days===p.born%days)log(p,at,'childhood',p.parents[0]);
      }
      if(draw(seasons)===0){
        const chosen=draw(adults);
        const divine=t.devotion>0?draw(['miracle','miracle','curse']):draw(['curse','miracle']);
        const pool=['fire','accident','levy','pardon',divine,'vigil'];
        if(t.port)pool.push('raid','raid','wave');
        if(t.stock>=3)pool.push('commission');
        if(t.routes.some(i=>w.roads[i].mode==='disputed'))pool.push('smuggling');
        let type=draw(pool);
        if(t.stock===0)type=draw(['hunger','riot']);
        if(t.devotion<0)type='votive';
        if(t.unrest>0)type=draw(['exile','pardon']);
        if(t.damage)type='rebuild';
        if(type==='riot')t.unrest++;
        if(type==='exile'||type==='pardon')t.unrest=0;
        if(type==='curse')t.devotion=-1;
        if(type==='votive'||type==='vigil')t.devotion++;
        if(type==='miracle')t.devotion=0;
        const actor=['levy','pardon','exile','commission'].includes(type)?realm.ruler:['curse','miracle','votive'].includes(type)?realm.faith.god:'';
        const fact=(actor?actor+' ':'')+incidentsByName[type][0];
        note(t,at,fact);
        if(['wave','raid','fire'].includes(type)){
          t.damage++;
          t.stock=0;
        }
        if(type==='rebuild'){
          t.damage=0;
          const road=w.roads[draw(t.routes)];
          const from=w.towns[road.a===t.id?road.b:road.a];
          if(from.stock>0){
            from.stock--;
            t.stock++;
            note(from,at,'Sent relief to '+t.name);
            note(t,at,'Received relief from '+from.name);
            const donor=from.population.map(i=>w.people[i]).find(p=>!p.death&&age(p,at)>=18);
            if(donor)log(donor,at,'relief',chosen.personSeed,'sent bread to '+t.name);
          }
        }
        if(['levy','curse'].includes(type))t.stock=Math.max(0,t.stock-1);
        if(['pardon','miracle','hunger'].includes(type))t.stock=Math.min(4,t.stock+1);
        const casualties=['wave','raid','accident','fire'].includes(type)?draw(type==='wave'?[1,2,3]:[0,0,1]):0;
        const victims=adults.filter(p=>p!==chosen);
        for(let i=0;i<casualties&&victims.length>1;i++){
          const victim=draw(victims);
          victims.splice(victims.indexOf(victim),1);
          die(t,victim,at,type==='wave'?'the tsunami':type==='raid'?'the raid':type==='fire'?'the fire':'a fall');
        }
        for(const p of [chosen,...victims.filter(()=>draw(seasons)===0)]){
          const companion=p===chosen?victims[0]:chosen;
          log(p,at,type,companion.personSeed,actor?'saw how '+fact:'lived through the year we '+({
            wave:'lost the harbour',raid:'lost the quay',fire:'lost the guildhall',accident:'saw the scaffold fall',
            riot:'broke the treasury doors',smuggling:'smuggled grain',vigil:'kept vigil',hunger:'rationed grain',rebuild:'rebuilt the market'
          })[type]);
        }
      }
      t.population=t.population.filter(i=>!w.people[i].death);
    }
  }

  return w;
}

export function biographyAt(w,id){
  const row=w.people[id];
  if(!row||row.death||row.age<18)throw new RangeError('Choose a living adult on this night');
  const founder=id<192;
  const base=founder?inhabitant({...w,year},id):null;
  const draw=stream(w.worldSeed,id,7138);
  const trait=draw(traits);
  const p=base??{...resident(w,id),relationships:[],history:[],memories:[],
    traits:[trait,draw(traits.filter(t=>t!==trait))],home:'a room above the market',
    belief:draw(['devout','doubtful','lapsed']),means:'getting by'};
  const town=w.towns[row.townId],realm=w.realms[town.realm];
  Object.assign(p,{age:row.age,name:row.name,gender:row.gender,race:row.race,culture:row.culture,night:w.night,
    district:town.districts[id%3],god:realm.faith.god,rite:realm.faith.rite,stock:town.stock,port:town.port});
  p.trade=row.trade;
  p.trace=row.trace;
  const tradition=devotions[realm.culture];
  const dissent=p.belief===realm.faith.sect;
  p.worship={...tradition, vow:dissent?tradition.dissent:tradition.vow,
    congregation:dissent?realm.faith.sect:realm.faith.name};
  function relation(other,role){
    const q=w.people[other];
    let tie=p.relationships.find(r=>r.personSeed===other);
    if(!tie){
      tie={id:p.relationships.length,personSeed:other,name:q.name,race:q.race,culture:q.culture,role,attitudes:[]};
      p.relationships.push(tie);
    }
    if(role!=='neighbour')tie.role=role;
    tie.gender=q.gender;
    tie.status=q.death?'died · '+q.death.reason:q.age<18?'child · '+q.age:'alive';
    tie.death=q.death;
    tie.age=q.age;
    return tie;
  }
  for(const tie of p.relationships)relation(tie.personSeed,tie.role);
  if(row.spouse!==undefined)relation(row.spouse,w.people[row.spouse].gender==='male'?'husband':'wife');
  for(const i of row.children)relation(i,w.people[i].gender==='male'?'son':'daughter');
  for(const i of row.parents){
    relation(i,w.people[i].gender==='male'?'father':'mother');
    for(const j of w.people[i].children)if(j!==id)relation(j,'sibling');
  }
  for(const m of p.memories)m.yearsAgo=p.age-p.history[m.source].age;
  for(const e of row.log){
    const tie=relation(e.other,'neighbour');
    const source=p.history.length;
    const age=Math.floor((e.night-row.born)/days);
    const [a,b,want,fear]=circumstances[e.type];
    tie.attitudes.push({source,feelings:[a,b]});
    p.history.push({id:source,age,tie:tie.id,night:e.night,kind:e.kind,fact:e.fact,type:e.type,image:e.image,motive:[want,fear]});
    let detail=e.detail;
    if(e.type==='miracle')detail+=' They called it a gift of '+p.god+'.';
    if(e.type==='curse')detail+=' The priest said we had offended '+p.god+'.';
    if(e.type==='vigil')detail+=' I swore to '+p.worship.vow+'.';
    if(['levy','commission','pardon','exile'].includes(e.type))detail='I '+e.fact+'. '+detail;
    p.memories.push({source,detail,yearsAgo:p.age-age,clarity:'vivid'});
    if(['wave','levy','raid','curse','hunger'].includes(e.type))p.means='in debt';
    if(['miracle','pardon','commission'].includes(e.type))p.means='comfortable';
    if(e.type==='miracle')p.belief='devout';
    if(e.type==='curse')p.belief='doubtful';
    if(e.type==='votive')p.belief='observant';
  }
  if(p.belief!=='devout'&&p.belief!=='observant'&&p.belief!==realm.faith.sect)
    p.worship.congregation='Raised in '+realm.faith.name;
  return prioritize(remember(p,p.history,p.memories));
}

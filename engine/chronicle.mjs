import { register } from './bestiary.mjs';
import { collection } from './relics.mjs';
import { whisperNetwork } from './whispers.mjs';
import { imprints } from './intentions.mjs';
import { pursue, harvest, council, rememberedDream, standing } from './agency.mjs';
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
  w.records=[];
  w.originalRoads=w.roads.map(r=>({...r}));
  for(const t of w.towns){
    t.port=ports.includes(t.id);
    t.population=[];
    t.guilds=0;
    t.dissent=0;
    t.custom=t.event.custom;
    t.stock=2;
    t.damage=0;
    t.devotion=0;
    t.unrest=0;
    const district=stream(seed,t.id,318);
    t.districts=['Old','Upper','Lower'].map(prefix=>prefix+' '+district([t.signs.word,t.name,t.signs.animal,t.signs.pigment,'Lantern','Tanner’s','Copper','Ferry','Amber','Lime','Weaver’s','Ash'])+' '+district(['Ward','Steps','Gate','Row','Yard','Court','Market','Walk','Close','Hill','Square']));
  }
  for(const realm of w.realms){
    realm.ruler=localName(stream(seed,realm.id,930),realm.culture,new Set());
    realm.house=realm.ruler;
    realm.policy='customary dues';
  }
  function introduce(t,id,born,parents=[]){
    const p=resident(w,id);
    p.born=born??-p.age*days;
    p.age=Math.floor((night-p.born)/days);
    p.parents=parents;
    if(id>=192&&id%8===0)Object.assign(p,{trade:'market clerk',trace:'a smear of ink on a thumb'});
    p.lifespan=stream(seed,id,953)([62,68,72,78,82,89]);
    p.children=[];
    p.log=[];
    p.heard=[];
    p.keepsakes=[];
    p.holdings=new Set();
    p.trust={};
    p.temper=stream(seed,id,7891)(['generous','zealous','ambitious','resentful','cautious','restless']);
    p.arrived=id<192?0:(Math.floor(id/192)-1)*90;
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
  function log(p,at,type,other,fact,record){
    const [label,kind,detail,image]=incidentsByName[type];
    const variant=stream(seed,p.personSeed,at+type.length);
    const memory=variant([detail,circumstances[type][4]]);
    const cause=w.records[record]?.cause;
    p.log.push({night:at,type,other,kind,detail:memory,image,fact:fact??label,record,cause});
  }
  function note(t,at,fact,fields={}){
    const id=w.records.length;
    const event={id,town:t.id,night:at,year:year+Math.floor(at/days),fact,...fields};
    w.records.push(event);
    t.history.push(event);
    return id;
  }
  function die(t,p,at,reason,cause){
    p.death={night:at,reason};
    p.age=age(p,at);
    const record=note(t,at,p.name+' died · '+reason,{type:'death',actors:[p.personSeed],cause});
    const family=new Set([...p.parents,...p.children,p.spouse,p.personSeed<192?p.personSeed^1:null,
      ...p.parents.flatMap(parent=>w.people[parent].children)]);
    for(const id of family){
      const kin=w.people[id];
      if(kin&&!kin.death&&age(kin,at)>=3){
        log(kin,at,'mourning',p.personSeed,'lost '+p.name+' to '+reason,record);
        if(kin.spouse===p.personSeed)kin.widowed=record;
        if(kin.parents.includes(p.personSeed)){
          kin.inheritance={trade:p.trade,trace:p.trace,record};
          const foe=Object.keys(p.trust).find(i=>p.trust[i]<=-3&&Number(i)!==id&&!w.people[i].death);
          if(foe!==undefined&&age(kin,at)>=12){
            kin.trust[foe]??=-2;
            kin.inheritance.grudge=Number(foe);
          }
        }
      }
    }
  }
  const transmit=whisperNetwork(w,note);
  const circulate=collection(w);
  const observe=register(w);
  for(let turn=0;turn*90<=night;turn++){
    const at=turn*90;
    const dream=turn?rememberedDream(w,at,lifeAtTurn):undefined;
    const witnesses=turn?[dream,rememberedDream(w,at,lifeAtTurn,1),rememberedDream(w,at,lifeAtTurn,2)]:[];
    for(const realm of w.realms){
      if(turn && turn%48===0){
        realm.ruler=localName(stream(seed,realm.id,930+turn),realm.culture,new Set([realm.ruler]));
      }
      if(turn)council(w,realm,turn,note);
    }
    for(const t of w.towns){
      const draw=stream(seed,turn*24+t.id,991);
      const realm=w.realms[t.realm];
      const people=t.population.map(i=>w.people[i]);
      for(const p of people){
        if(age(p,at)>=p.lifespan) die(t,p,at,'old age');
      }
      const adults=people.filter(p=>!p.death&&age(p,at)>=18);
      if(adults.length<8 || (turn%20===0&&adults.length<16)){
        const id=(turn+1)*192+t.id*8+4;
        for(let i=0;i<2;i++){
          const newcomer=introduce(t,id+i,at-draw([18,19,21,24,28])*days);
          adults.push(newcomer);
          const frontier=t.routes.map(index=>w.roads[index]).find(r=>r.conflict!==undefined);
          if(frontier&&frontier.conflict!==undefined){
            const origin=w.towns[frontier.a===t.id?frontier.b:frontier.a];
            newcomer.origin=origin.id;
            newcomer.culture=w.realms[origin.realm].culture;
            newcomer.name=localName(stream(seed,id+i,589),newcomer.culture,new Set());
            const fact='fled the fighting at '+origin.name;
            const record=note(t,at,newcomer.name+' '+fact,{type:'refuge',cause:frontier.conflict,actors:[id+i]});
            log(newcomer,at,'arrival',id+1-i,fact,record);
          }else log(newcomer,at,'arrival',id+1-i);
        }
      }
      for(const index of t.routes){
        const road=w.roads[index];
        if(road.conflict===undefined||w.records[road.conflict].night!==at)continue;
        const defender=adults.find(p=>p.onWatch)??adults[0];
        const witness=adults.find(p=>p!==defender);
        const theirs=t.id!==road.a;
        defender.log.push({night:at,type:'battle',other:witness.personSeed,kind:'flight',image:'torn banner',
          detail:theirs?'We heard the horses before we saw the first torch.':'The torch went out in my hand halfway across the pass.',
          fact:theirs?'defended the crossing':'marched on the crossing',record:road.conflict,
          feelings:theirs?['fear','anger']:['duty','guilt'],token:['torn banner','hooves on the pass','smoke']});
        w.records[road.conflict].actors.push(defender.personSeed);
      }
      if(t.festival!==undefined&&w.records[t.festival].night===at){
        const [host,guest]=adults;
        w.records[t.festival].actors=[host.personSeed,guest.personSeed];
        for(const [self,other] of [[host,guest],[guest,host]]){
          self.log.push({night:at,type:'custom',kind:'festival',record:t.festival,other:other.personSeed,
            fact:'helped the town '+t.custom,detail:'That was the first year we agreed to '+t.custom+'.',
            feelings:['joy','longing'],image:t.custom});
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
          const b=partners.find(q=>q.personSeed===a.beloved&&q.beloved===a.personSeed)??draw(partners);
          const promise=a.log.findLast(e=>e.type==='promise'&&e.other===b.personSeed)?.record;
          const alliance=promise===undefined&&realm.policy==='patronage'&&(a.workshop||b.workshop);
          const record=note(t,at,a.name+' married '+b.name+(alliance?' under a charter of '+realm.ruler:''),
            {type:'wedding',actors:[a.personSeed,b.personSeed],cause:alliance?realm.decree:promise});
          for(const [p,q] of [[a,b],[b,a]]){
            p.spouse=q.personSeed;
            p.wed=at;
            p.trust[q.personSeed]=(p.trust[q.personSeed]??0)+1;
            p.marriage=record;
            log(p,at,'wedding',q.personSeed,'married '+q.name,record);
            if(alliance)p.log.at(-1).detail='The guild paid for the feast. The ruler’s seal was on the marriage contract.';
            const abandoned=w.people[p.beloved];
            if(abandoned&&abandoned!==q&&!abandoned.death&&abandoned.beloved===p.personSeed){
              abandoned.trust[p.personSeed]=-3;
              abandoned.log.push({night:at,type:'jilted',other:p.personSeed,kind:'parting',record,
                fact:'heard of the marriage of '+p.name,feelings:['envy','grief'],image:'ribbon',
                detail:'They sent me a piece of the wedding cake. I fed it to the dogs.'});
              delete abandoned.beloved;
            }
            delete p.beloved;
          }
        }
      }
      const mothers=adults.filter(p=>p.gender==='female'&&!p.separated&&p.spouse!==undefined&&!w.people[p.spouse].death
        && age(p,at)<46&&at-p.wed>=270&&p.children.length<3&&at-(p.lastBirth??-900)>450);
      if(t.population.length<32&&mothers.length&&draw(seasons)===0){
        const mother=draw(mothers),father=w.people[mother.spouse];
        const child=introduce(t,(turn+1)*192+t.id*8,at,[mother.personSeed,father.personSeed]);
        const record=note(t,at,child.name+' was born to '+mother.name+' and '+father.name,
          {type:'birth',actors:[child.personSeed,mother.personSeed,father.personSeed],cause:mother.marriage});
        for(const p of [mother,father]){
          p.children.push(child.personSeed);
          p.lastBirth=at;
          log(p,at,'birth',child.personSeed,'welcomed '+child.name,record);
        }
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
        if(realm.policy==='tithes')pool.push('levy');
        if(realm.policy==='patronage')pool.push('commission');
        if(realm.policy==='relief'&&t.stock<=1)pool.push('pardon');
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
        const dispute=w.records[t.dispute]?.type;
        const label=type==='exile'&&dispute==='accuse'?'banished the accused':
          type==='exile'&&dispute==='desertion'?'sent the deserters into exile':incidentsByName[type][0];
        const fact=(actor?actor+' ':'')+label;
        const cause=type==='rebuild'?t.ruin:type==='votive'?t.blight:
          ['hunger','riot'].includes(type)?t.shortage:['exile','pardon'].includes(type)?t.dispute??realm.decree:
          ['commission','levy'].includes(type)?realm.decree:undefined;
        const record=note(t,at,fact,{type,cause,actors:[]});
        if(type==='riot')t.dispute=record;
        if(type==='exile'||type==='pardon')t.dispute=undefined;
        if(type==='curse')t.blight=record;
        if(['levy','curse','wave','raid','fire'].includes(type))t.shortage=record;
        if(['wave','raid','fire'].includes(type)){
          t.ruin=record;
          t.damage++;
          t.stock=0;
        }
        if(type==='rebuild'){
          t.damage=0;
          const road=w.roads[draw(t.routes)];
          const from=w.towns[road.a===t.id?road.b:road.a];
          if(from.stock>0){
            from.stock--;
            t.stock=Math.min(4,t.stock+1);
            const aid=note(from,at,'Sent relief to '+t.name,{type:'relief',cause:record});
            note(t,at,'Received relief from '+from.name,{type:'arrival',cause:aid});
            const donor=from.population.map(i=>w.people[i]).find(p=>!p.death&&age(p,at)>=18);
            if(donor){
              log(donor,at,'relief',chosen.personSeed,'sent bread to '+t.name,aid);
              w.records[aid].actors=[donor.personSeed];
            }
          }
        }
        if(['levy','curse'].includes(type))t.stock=Math.max(0,t.stock-1);
        if(['pardon','miracle','hunger'].includes(type))t.stock=Math.min(4,t.stock+1);
        const casualties=['wave','raid','accident','fire'].includes(type)?draw(type==='wave'?[1,2,3]:[0,0,1]):0;
        const victims=adults.filter(p=>p!==chosen);
        for(let i=0;i<casualties&&victims.length>1;i++){
          const victim=draw(victims);
          victims.splice(victims.indexOf(victim),1);
          die(t,victim,at,type==='wave'?'the tsunami':type==='raid'?'the raid':type==='fire'?'the fire':'a fall',record);
        }
        for(const p of [chosen,...victims.filter(()=>draw(seasons)===0)]){
          w.records[record].actors.push(p.personSeed);
          const companion=p===chosen?victims[0]:chosen;
          log(p,at,type,companion.personSeed,actor?'saw how '+fact:'lived through the year we '+({
            wave:'lost the harbour',raid:'lost the quay',fire:'lost the guildhall',accident:'saw the scaffold fall',
            riot:'broke the treasury doors',smuggling:'smuggled grain',vigil:'kept vigil',hunger:'rationed grain',rebuild:'rebuilt the market'
          })[type],record);
        }
      }
      t.population=t.population.filter(i=>!w.people[i].death);
      pursue(w,t,at,adults.filter(p=>!p.death),family,note,dream);
      if(turn%4===3)harvest(w,t,at,note);
    }
    transmit(at);
    circulate(at,dream);
    for(const d of new Map(witnesses.filter(Boolean).map(d=>[d.id,d])).values())observe(at,d);
  }

  return w;
}

export function experiences(row){
  return row.heard.length||row.keepsakes.length?[...row.log,...row.heard,...row.keepsakes].sort((a,b)=>a.night-b.night):row.log;
}

export function biographyAt(w,id){
  return lifeAtTurn(w,id,w.night);
}

function lifeAtTurn(w,id,night){
  const row=w.people[id];
  const ageNow=q=>q.death?q.age:Math.floor((night-q.born)/days);
  if(!row||row.death||ageNow(row)<18)throw new RangeError('Choose a living adult on this night');
  const founder=id<192;
  const base=founder?inhabitant({...w,year,roads:w.originalRoads},id):null;
  const draw=stream(w.worldSeed,id,7138);
  const trait=draw(traits);
  const p=base??{...resident(w,id),relationships:[],history:[],memories:[],
    traits:[trait,draw(traits.filter(t=>t!==trait))],home:'a room above the market',
    belief:draw(['devout','doubtful','lapsed']),means:'getting by'};
  const town=w.towns[row.townId],realm=w.realms[town.realm];
  Object.assign(p,{age:ageNow(row),name:row.name,gender:row.gender,race:row.race,culture:row.culture,night,
    regionId:town.realm,district:town.districts[id%3],god:realm.faith.god,rite:realm.faith.rite,stock:town.stock,port:town.port});
  p.temper=row.temper;
  p.plan=row.plan?{...row.plan}:null;
  p.place.custom=town.custom;
  p.trade=row.trade;
  p.trace=row.trace;
  const tradition=devotions[realm.culture];
  p.worship={...tradition};
  function relation(other,role){
    const q=w.people[other];
    let tie=p.relationships.find(r=>r.personSeed===other);
    if(!tie){
      tie={id:p.relationships.length,personSeed:other,name:q.name,race:q.race,culture:q.culture,role,attitudes:[]};
      p.relationships.push(tie);
    }
    if(role!=='neighbour')tie.role=role;
    tie.gender=q.gender;
    tie.status=q.death?'died · '+q.death.reason:ageNow(q)<18?'child · '+ageNow(q):'alive';
    if(row.trust[other]!==undefined)tie.standing=standing(row.trust[other]);
    tie.death=q.death;
    tie.age=ageNow(q);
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
  for(const e of experiences(row)){
    const tie=relation(e.other,'neighbour');
    const source=p.history.length;
    const age=Math.floor((e.night-row.born)/days);
    const [a,b,want,fear]=e.feelings??circumstances[e.type];
    const cause=e.cause===undefined?-1:p.history.findIndex(h=>h.record===e.cause);
    tie.attitudes.push({source,feelings:[a,b]});
    p.history.push({id:source,age,tie:tie.id,night:e.night,kind:e.kind,fact:e.fact,type:e.type,image:e.image,motive:e.feelings?e.motive:[want,fear],
      figure:e.figure??(e.type==='relic'?w.relics[e.relic]?.dream?.figure:undefined),record:e.record,token:e.token,dream:e.dream,relic:e.relic??w.records[e.record]?.relic,...(cause<0?{}:{cause})});
    let detail=e.detail;
    if(e.type==='miracle')detail+=' They called it a gift of '+p.god+'.';
    if(e.type==='curse')detail+=' The priest said we had offended '+p.god+'.';
    if(e.type==='vigil')detail+=' I swore to '+(p.belief===realm.faith.sect?tradition.dissent:tradition.vow)+'.';
    if(['levy','commission','pardon','exile'].includes(e.type))detail='I '+e.fact+'. '+detail;
    if(e.type==='arrival'&&row.origin!==undefined)detail='We left '+w.towns[row.origin].name+' before sunrise. '+detail;
    const yearsAgo=Math.floor((night-e.night)/days);
    const memory={source,detail,yearsAgo,clarity:'vivid'};
    // Each private association persists between readings. A familiar season,
    // a fresh encounter or an apology can change its pull.
    if(e.relic!==undefined&&e.type==='relic'){
      const item=w.relics[e.relic];
      const held=row.holdings.has(e.relic);
      memory.attachment=held?3:yearsAgo<2?2:1;
      if(held&&item.power==='hunger'){
        memory.attachment+=9;
        memory.pull='hunger';
      }
      if(held&&item.power==='echo'){
        if(item.imprint){
          memory.attachment+=7;
          memory.pull='echo';
          memory.afterimage=item.imprint;
        }
      }
    }
    const association=imprints[e.type];
    if(association){
      const pick=stream(w.worldSeed,id,12039+source);
      const later=row.log.filter(next=>next.other===e.other&&next.night>e.night);
      const healed=later.some(next=>next.type==='peace'||next.type==='visit');
      const anniversary=yearsAgo>0&&(night-e.night)%days<90;
      const stirred=later.some(next=>night-next.night<days);
      memory.echo={token:pick(association),healed,anniversary,stirred,
        strength:healed?1:3+(anniversary?6:0)+(stirred?3:0)};
    }
    p.memories.push(memory);
    if(['wave','levy','raid','curse','hunger'].includes(e.type))p.means='in debt';
    if(['miracle','pardon','commission'].includes(e.type))p.means='comfortable';
    if(e.type==='workshop')p.means='comfortable';
    if(e.type==='theft')p.means='barely fed';
    if(e.allegiance)p.belief=e.allegiance;
    if(e.type==='miracle')p.belief='devout';
    if(e.type==='curse')p.belief='doubtful';
    if(e.type==='votive')p.belief='observant';
  }
  const dissident=p.belief===realm.faith.sect;
  p.worship.vow=dissident?tradition.dissent:tradition.vow;
  p.worship.congregation=dissident?realm.faith.sect:realm.faith.name;
  if(p.belief!=='devout'&&p.belief!=='observant'&&p.belief!==realm.faith.sect)
    p.worship.congregation='Raised in '+realm.faith.name;
  return prioritize(remember(p,p.history,p.memories));
}

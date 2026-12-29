import { days } from './calendar.mjs';
import { stream } from './world.mjs';
import { ambitions, encounters, customs, responses } from './intentions.mjs';
import { dreamScenes } from './scenes.mjs';

export function standing(score){
  return score<=-3?'estranged':score<0?'wary':score>=4?'devoted':score>0?'friendly':'undecided';
}

function project(key,at,draw,cause,other){
  const [want,fear]=ambitions[key];
  return {key,want,fear,since:at,due:at+90*draw([14,19,24,31,42,55,64]),cause,other};
}

function choose(p,t,realm,at,draw){
  const recent=p.log.at(-1);
  const partner=p.spouse;
  const rival=Object.keys(p.trust).find(i=>{
    const active=p.inheritance?.grudge===Number(i)||p.log.some(e=>e.other===Number(i)&&at-e.night<4*days);
    return active&&p.trust[i]<-1&&t.population.includes(Number(i));
  });
  if(p.separated&&partner!==undefined&&p.widowed===undefined)return project('forgive',at,draw,recent?.record,partner);
  if(rival!==undefined&&draw([true,true,false])){
    const key=Number(rival)===partner&&p.widowed===undefined?'escape':p.temper==='resentful'?'revenge':draw(['revenge','forgive']);
    return project(key,at,draw,p.log.findLast(e=>e.other===Number(rival))?.record,Number(rival));
  }
  if(p.widowed!==undefined&&p.log.at(-1)?.record===p.widowed){
    const widowRival=Object.keys(p.trust).find(i=>p.trust[i]<0&&t.population.includes(Number(i)));
    if(widowRival!==undefined)return project('revenge',at,draw,p.widowed,Number(widowRival));
  }
  if(p.onWatch)return project('desert',at,draw,p.enlisted);
  if(p.inheritance&&!p.inherited&&draw([true,false]))return project('teach',at,draw,p.inheritance.record);
  if(recent?.type==='mourning')return project(draw(['return','devotion','dissent']),at,draw,recent.record);
  if(t.stock===0||t.stock===1&&draw([true,false]))return project(draw(['feed','stores','guard',p.temper==='generous'?'feed':'stores']),at,draw,t.shortage);
  if(t.schism!==undefined&&draw([true,false]))return project(draw(['dissent','devotion']),at,draw,t.schism);
  const pool=['shop','teach','guard','feed','confess','devotion','art','travel','return'];
  const inclination={generous:'feed',zealous:'devotion',ambitious:'shop',resentful:'dissent',cautious:'stores',restless:'travel'}[p.temper];
  pool.push(inclination,inclination,'dissent');
  if(partner===undefined)pool.push('court','court');
  if(realm.policy==='conscription')pool.push('guard','guard','guard');
  if(/priest|monk|shrine|temple|cleric/.test(p.trade))pool.push('dissent','devotion','dissent');
  if(p.workshop)pool.push('teach','teach');
  if(p.parents.length&&p.inheritance)pool.push('teach','shop');
  return project(draw(pool),at,draw);
}

// The first sleeper can drive an action. Additional witnesses supply accounts. Read the previous night before mutating any town.
// Its seed is also the night, so the exact dream remains independently readable.
export function rememberedDream(w,at,biography,sample=0){
  const night=at-1,draw=stream(w.worldSeed,at,61781+sample*3121);
  const town=draw(w.towns);
  const eligible=town.population.filter(i=>night-w.people[i].born>=18*days);
  if(!eligible.length)return;
  // Include listeners and custodians in the seasonal sample even in populous towns.
  const pool=sample===0&&draw([true,true,false])?eligible.filter(i=>w.people[i].heard.length||w.people[i].keepsakes.length):[];
  const id=draw(pool.length?pool:eligible);
  const person=biography(w,id,night);
  const scene=dreamScenes(person,night).scenes[0];
  const event=person.history[scene.id];
  const other=person.relationships[event.tie].personSeed;
  const key=scene.topic==='loss'?'return':scene.topic==='care'?'feed':scene.topic==='debt'?'confess':
    scene.topic==='fear'?'travel':scene.visitation?'devotion':'art';
  return {id,night,seed:night,figure:scene.figure,relic:scene.relic,object:scene.object,change:scene.change,feeling:scene.feeling,
    key,other,cause:event.record,interpretation:{
      return:'a request to call on someone left behind',feed:'a reminder of a debt of care',
      confess:'a demand to tell the truth',travel:'a warning to seek sanctuary',
      devotion:'a summons to the shrine',art:'an image worth preserving'
    }[key]};
}

function target(p,adults,goal,draw,kin){
  const named=goal.other===undefined?null:adults.find(q=>q!==p&&q.personSeed===goal.other);
  if(named)return named;
  const start=adults.indexOf(draw(adults));
  const peers=[];
  for(let i=0;i<Math.min(16,adults.length);i++){
    const q=adults[(start+i)%adults.length];
    if(q!==p)peers.push(q);
  }
  if(goal.key==='court'){
    const relatives=kin(p);
    const free=peers.filter(q=>q.spouse===undefined&&![...kin(q)].some(i=>relatives.has(i)));
    return free.length?draw(free):null;
  }
  if(goal.key==='teach'){
    const younger=peers.filter(q=>q.born>p.born);
    return younger.length?draw(younger):null;
  }
  return peers.length?draw(peers):null;
}

function resolve(t,realm,p,q,goal,at,draw,note,dream){
  const [want,fear,success,failure]=ambitions[goal.key];
  const trust=q.trust[p.personSeed]??0;
  const resistance=(t.stock<2?1:0)+(trust<0?2:trust>1?-1:0);
  const blocked=(goal.key==='shop'&&t.damage)||(goal.key==='feed'&&!t.stock)||
    (goal.key==='court'&&trust<0);
  const won=!blocked&&(!!dream||draw([0,1,2,3,4,5])>=1+resistance);
  const type=won?success:failure;
  const [act,kind,image,noise,texture,...views]=encounters[type];
  const fact=p.name+' '+act+' '+q.name;
  const record=note(t,at,fact,{type,actors:[p.personSeed,q.personSeed],cause:goal.cause,dream,
    wish:want,outcome:won?'fulfilled':'thwarted'});
  for(const [i,self,other] of [[0,p,q],[1,q,p]]){
    const [delta,a,b,detail]=views[i];
    const before=self.trust[other.personSeed]??0;
    const after=Math.max(-5,Math.min(5,before+delta));
    self.trust[other.personSeed]=after;
    const meaning=dream&&!i?'I took the '+dream.object+' for '+dream.interpretation+'. ':'';
    self.log.push({night:at,type,other:other.personSeed,kind,detail:meaning+detail,image,fact,
      token:[image,noise,texture],feelings:[a,b],before,after,record,cause:i?undefined:goal.cause,
      motive:i?responses[type]:[want,fear],dream:i?undefined:dream});
  }
  if(type==='workshop'){p.workshop=true;t.guilds++;t.stock=Math.min(4,t.stock+1)}
  if(type==='lesson'){
    q.mentor=p.personSeed;
    const craft=p.inheritance&&!p.inherited?p.inheritance:p;
    q.trade=craft.trade;q.trace=craft.trace;
    if(craft!==p)p.inherited=true;
  }
  if(type==='service'){p.onWatch=true;p.enlisted=record}
  if(type==='desertion'){p.onWatch=false;t.unrest++;t.dispute=record}
  if(type==='hoard'){t.stock=Math.max(0,t.stock-1);t.shortage=record}
  if(type==='part')p.separated=q.separated=true;
  if(type==='peace'&&p.spouse===q.personSeed)p.separated=q.separated=false;
  if(type==='promise') {p.beloved=q.personSeed;q.beloved=p.personSeed}
  if(type==='heresy'||type==='doubt'){
    p.log.at(-1).allegiance=type==='heresy'?realm.faith.sect:'doubtful';
    t.dissent++;
    if(t.dissent>=3){
      t.dissent=0;
      t.sect=!t.sect;
      t.schism=note(t,at,(t.sect?realm.faith.sect:realm.faith.name)+' took custody of the shrine',
        {type:'schism',cause:record});
      t.devotion=t.sect?-1:1;
      if(t.sect)t.blight=t.schism;
    }
  }
  if(type==='vow'||type==='pilgrim'){p.log.at(-1).allegiance=t.sect?realm.faith.sect:'devout';t.devotion++}
  if(type==='accuse'){t.unrest++;t.dispute=record}
  return record;
}

export function pursue(w,t,at,adults,kin,note,dream){
  const realm=w.realms[t.realm];
  for(const p of adults){
    const recent=p.log[p.log.length-1];
    const bereaved=recent?.type==='mourning'&&recent.night===at;
    const obsolete=(p.plan?.other!==undefined&&w.people[p.plan.other].death)||(p.plan?.key==='court'&&p.spouse!==undefined);
    const inspired=dream?.id===p.personSeed;
    if(!inspired&&!bereaved&&!obsolete&&p.plan&&at<p.plan.due)continue;
    const draw=stream(w.worldSeed,p.personSeed,at+70913);
    if(!p.plan||bereaved||obsolete)
      p.plan=choose(p,t,realm,at,draw);
    if(!inspired&&at<p.plan.due)continue;
    const goal=inspired?project(dream.key,at,draw,dream.cause,dream.other):p.plan;
    const q=target(p,adults,goal,draw,kin);
    if(!q||(!inspired&&goal.other!==undefined&&q.personSeed!==goal.other)){
      p.plan=choose(p,t,realm,at,draw);
      continue;
    }
    const record=resolve(t,realm,p,q,goal,at,draw,note,inspired?dream:undefined);
    p.plan=choose(p,t,realm,at,draw);
    if(q.trust[p.personSeed]<=-2&&q.plan?.key!=='escape'&&draw([true,false])){
      q.plan=project(q.spouse===p.personSeed?'escape':draw(['forgive','revenge']),at,draw,record,p.personSeed);
    }
  }
}

export function council(w,realm,turn,note){
  const at=turn*90,draw=stream(w.worldSeed,realm.id,turn+21348);
  const seat=w.towns[realm.id*4];
  if(turn%48===0){
    const previous=realm.house;
    realm.house=draw([previous,previous,realm.ruler]);
    realm.reign=note(seat,at,realm.ruler+' took the throne of House '+realm.house,
      {type:'succession',cause:realm.reign});
  }
  if(turn%8)return;
  const district=w.towns.slice(seat.id,seat.id+4);
  const hungry=district.some(t=>t.stock===0);
  realm.policy=draw(hungry?['relief','relief','conscription']:['tithes','patronage','conscription','relief']);
  realm.decree=note(seat,at,realm.ruler+' ordered '+realm.policy,{type:'decree',cause:realm.reign});
  const t=draw(district);
  t.custom=draw(customs[realm.culture]);
  t.festival=note(t,at,'The households agreed to '+t.custom,{type:'festival',cause:realm.decree});
  const borders=w.roads.filter(r=>w.towns[r.a].realm===realm.id&&w.towns[r.b].realm!==realm.id);
  if(!borders.length)return;
  const road=draw(borders),from=w.towns[road.a],to=w.towns[road.b];
  const mode=realm.policy==='conscription'?'disputed':realm.policy==='tithes'?'tribute':'trade';
  if(mode===road.mode)return;
  road.mode=mode;
  road.controller=mode==='trade'?null:realm.id;
  road.terms=mode==='disputed'?'armed patrols contest the pass':mode==='tribute'?realm.ruler+' claims the toll':'caravans pass freely';
  const border=note(from,at,'Road to '+to.name+' · '+road.terms,{type:'border',cause:realm.decree});
  if(mode==='disputed'){
    road.conflict=note(from,at,'Fighting broke out on the pass to '+to.name,{type:'battle',cause:border,actors:[]});
    note(to,at,'The pass from '+from.name+' came under attack',{type:'battle',cause:road.conflict});
  }else delete road.conflict;
  note(to,at,'Road to '+from.name+' · '+road.terms,{type:'border',cause:border});
  for(const town of [from,to]){
    town.stock=Math.max(0,Math.min(4,town.stock+(mode==='trade'?1:-1)));
    if(mode!=='trade')town.shortage=border;
  }
}

// A harvest replenishes public stores. Households sharing their own bread
// do not each consume a settlement's granary. Failed harvests raise prices.
export function harvest(w,t,at,note){
  const season=Math.floor(at/days);
  const local=stream(w.worldSeed,t.id,season+71025);
  const regional=stream(w.worldSeed,t.realm,season+90741);
  const drought=regional([0,1,2,3,4,5,6,7,8,9])<(w.climate==='decline'?2:1);
  const realm=w.realms[t.realm];
  const old=t.stock;
  const yieldSize=drought?0:local([1,1,2,2,3]);
  t.stock=Math.min(4,Math.max(0,old+yieldSize-(t.damage||drought?1:0)));
  if(drought){
    const record=note(t,at,'The wells fell dry. Grain sold for twice its weight in salt.',{type:'drought'});
    t.shortage=record;
    const adults=t.population.map(i=>w.people[i]).filter(p=>at-p.born>=18*days);
    const farmer=local(adults);
    const buyer=adults.find(p=>p!==farmer);
    if(buyer){
      w.records[record].actors=[farmer.personSeed,buyer.personSeed];
      for(const p of [farmer,buyer]){
        const supplies=p===farmer;
        p.log.push({night:at,type:'drought',record,kind:'bread',other:supplies?buyer.personSeed:farmer.personSeed,
          fact:supplies?'sold the last of the seed grain':'paid double for grain',feelings:supplies?['guilt','fear']:['dread','anger'],
          detail:supplies?'I sold the seed we had kept for next year.':'I put my ring on the scale. The pan hardly moved.',
          image:'dry well',token:['dry well','wind in the bucket','cracked clay']});
        p.plan=project(supplies?'stores':'feed',at,local,record);
      }
    }
  }else if(old<2&&t.stock>=2){
    note(t,at,'The harvest filled the empty bins of '+t.name,{type:'harvest',cause:t.shortage});
    delete t.shortage;
  }
  if(realm.policy==='relief'&&t.stock<2){
    note(t,at,realm.ruler+' released grain from the royal stores',{type:'alms',cause:realm.decree});
    t.stock++;
  }
}

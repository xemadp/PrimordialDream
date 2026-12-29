// Canonical worlds. Absolute dates, never the number of visits, choose the draws.
import { continent, stream, year } from './world.mjs';
import { days } from './calendar.mjs';
import { homeland, localName } from './regions.mjs';
import { heraldry, word } from './traditions.mjs';

export const catalogue=Array.from({length:10},(_,i)=>120200+i);
export const horizon=1000*days;
export const launch=Date.UTC(2026,11,29);
export const today=ms=>horizon+Math.floor(Math.max(0,ms-launch)*3/5000);
export const earliest=present=>Math.max(0,present-horizon);
export const budget={towns:100,people:40000,relics:2000,figures:500,rumours:500,wars:12,houses:128,states:32,ruins:300};
export const geography=seed=>catalogue.includes(seed);
export const seat=r=>r<6?r*4:24+(r-6)*4;
export const frontier=r=>33+2*r;
// Six children per founding district/year. The birth year and place stay
// encoded even after flight. No sparse array indexed by these keys.
export const citizen=(y,t,slot=0)=>(y+256)*288+6*t+slot;
export const cohort=id=>Math.floor(id/288)-256;
export const nativeTown=id=>Math.floor(id%288/6);
const governments=['hereditary crown','merchant republic','council of elders','war council','league of free towns','patrician senate','high kingship','clan assembly'];
const crafts=[
  ['iron ore','charcoal','bellows forge','ploughshares','smith'],
  ['flax','ash','treadle loom','sailcloth','weaver'],
  ['quartz','copper','sun furnace','warding glass','glassblower'],
  ['cedar','pitch','water saw','keels','shipwright'],
  ['grain','stone','windmill','flour','miller'],
  ['silver','moon salt','rune press','healing seals','engraver']
];
const hazards=['drought','a fever in the granaries','a collapsed aqueduct','a blight on the winter crop','a locust swarm'];
const policies=['free passage','tithes','common granaries','guild privileges','military levies'];
const mod=(n,d)=>(n%d+d)%d;
export function geographyOf(seed){
  if(!geography(seed))throw RangeError('Unknown world');
  const w=continent(seed);
  const draw=stream(seed,0,2223);
  const origins=[draw(w.realms),draw(w.realms)];
  for(const [i,source] of origins.entries()){
    w.realms.push({...source,id:i+6,terrain:i?'sheltered island orchards':'salt cliffs and winter gales',
      mix:i?'crossroads':'local',goods:i?'figs':'whale oil',power:i?3:2});
  }
  const names=new Set(w.towns.map(t=>t.name));
  for(let id=24;id<48;id++){
    const r=id<32?6+Math.floor((id-24)/4):Math.floor((id-32)/2);
    const culture=w.realms[r].culture;
    const base=homeland(draw,culture);
    let name=base.town;
    if(names.has(name))name+=' '+word(draw,culture);
    names.add(name);
    w.towns.push({...w.towns[seat(r<6?r:origins[r-6].id)],id,realm:r,name,room:base.room,
      size:id===seat(r)?'capital':id%2?'fishing village':'market town',routes:[],signs:heraldry(draw,culture)});
  }
  function road(a,b,sea=false){
    const id=w.roads.length;
    w.roads.push({a,b,id,sea,mode:sea?'trade':'local',terms:sea?'packet boats':'market road'});
    for(const t of [a,b])w.towns[t].routes.push(id);
  }
  for(const r of w.realms){
    r.title=word(draw,r.culture)+(r.id>5?' Isle':'');
    r.industry=draw(crafts);
    r.offset=draw([0,2,5,8,11,14,18,21,24]);
    r.neighbour=[1,2,6,0,3,7,5,4][r.id];
    const a=seat(r.id);
    if(r.id>5){
      road(a,a+1);road(a,a+2);road(a+1,a+3);road(a+2,a+3);
      road(a,seat(r.neighbour),true);
      road(a+1,r.id===6?9:22,true);
    }
    road(a+2,frontier(r.id)-1);road(frontier(r.id)-1,frontier(r.id));road(frontier(r.id),a+3);
  }
  for(const t of w.towns){
    t.port=t.realm>5||t.routes.some(i=>w.roads[i].sea)||t.id%4===1;
    t.history=[];t.population=[];t.custom=t.event.custom;
    t.districts=['Old '+t.name,'Guild steps',t.port?'Lower quay':'Orchard gate'];
  }
  return w;
}

// A succession is tied to a cohort, with staggered terms across regions.
// Each calculation needs at most one preceding term, never replay from year zero.
function politics(w){
  const cache=new Map();
  return function reign(r,y){
    let generation=y-mod(y-r.offset,26);
    const next=generation+26;
    const coronation=n=>n-stream(w.worldSeed,n*8+r.id,39381)([0,1,2,3,4,5]);
    if(coronation(next)<=y)generation=next;
    const start=coronation(generation),key=start*8+r.id;
    if(cache.has(key))return cache.get(key);
    const draw=stream(w.worldSeed,key,34019);
    const line=generation-mod(generation-r.offset,104);
    const family=stream(w.worldSeed,line*8+r.id,118);
    const house=word(family,r.culture), government=family(governments);
    const [ore,fuel,tool,product,job]=r.industry;
    const risk=draw([0,1,2,3,4,5,6,7,8,9]);
    const scarcity=risk<(r.id===6?6:r.id===7?2:4);
    const policy=draw(policies);
    const revolt=scarcity&&['tithes','military levies'].includes(policy);
    const elective=!['high kingship','hereditary crown'].includes(government);
    const slot=revolt?4:elective?draw([0,1,2,3]):0;
    const rulerId=citizen(generation-26,seat(r.id),slot);
    const ruler=localName(stream(w.worldSeed,rulerId,333),r.culture,new Set());
    const opponent=w.realms[r.neighbour];
    const war=scarcity||policy==='military levies';
    const ally=draw(w.realms.filter(other=>other.id!==r.id&&other!==opponent));
    const pact=!scarcity&&ally.power>=2;
    const supplies=(pact?1:0)+(policy==='common granaries'?1:0)-(scarcity?1:0);
    const victory=war&&r.power+draw([0,1,2,3])+supplies>=opponent.power;
    const collapse=war&&!victory&&risk<=1;
    const invention=draw([tool,'enchanted '+tool,'geared '+tool]);
    const term={start,line,ally:pact?ally.title:null,house:revolt?word(draw,r.culture):house,government:revolt?'revolutionary council':government,
      ruler,rulerId,policy,scarcity,war,victory,collapse,revolt,opponent:opponent.title,job,ore,fuel,product,invention,
      disaster:draw(r.id>5?['a tidal wave','a pirate blockade','a salt storm',...hazards]:hazards),
      method:revolt?'was raised by the hungry guilds':elective?'won the assembly vote':generation===line?'founded a royal line':'inherited the throne'};
    cache.set(key,term);
    return term;
  };
}

export function timeline(seed,night,low=earliest(night)){
  if(!Number.isSafeInteger(night)||night<0)throw RangeError('Invalid night');
  const w=geographyOf(seed),term=politics(w);
  const y=Math.floor(night/days);
  Object.assign(w,{night,year:year+y,low,records:[],ages:[],canonical:true});
  const rows=[];
  function note(town,at,type,fact,cause,extra={}){
    const id=at+'-'+town+'-'+type;
    if(at>=0&&at<=night&&at>=low-100*days)
      rows.push({id,night:at,year:year+Math.floor(at/days),town,type,fact,cause,...extra});
    return id;
  }
  for(const r of w.realms){
    const capital=seat(r.id),edge=frontier(r.id),port=w.towns[edge];
    const now=term(r,y),prev=term(r,now.start-1);
    const age=y-now.start;
    const fallen=age>=6&&now.collapse;
    const authority=fallen?w.realms[r.neighbour]:r;
    const rule=term(authority,y);
    Object.assign(r,{...now,house:rule.house,ruler:rule.ruler,rulerId:rule.rulerId,
      government:fallen?'occupied province':now.government,sovereign:authority.id,fallen,
      technology:age>=3&&!now.scarcity?now.invention:r.technology});
    for(const t of w.towns.filter(t=>t.realm===r.id)){
      const frontierTown=t.id===edge;
      t.ruin=frontierTown&&(age>=6?now.collapse:age<2&&prev.collapse);
      t.controller=frontierTown&&age>=6&&now.war&&!now.victory?r.neighbour:r.sovereign;
      t.stock=now.scarcity&&age<9?Number(age>4):age>=3?4:2;
      t.unrest=now.war&&age>=4&&age<6;
      t.damage=t.ruin||t.unrest||fallen&&age<10;
      t.guilds=t.ruin?0:1+t.stock*r.tier;
      if(t.id===edge-1)t.size=now.scarcity?'hamlet':age>=8?'guild city':'market town';
    }
    for(let start=now.start;start>=Math.floor(low/days)-130;start=term(r,start-1).start){
      const a=term(r,start),before=term(r,start-1);
      const at=start*days;
      const crisis=note(capital,at,'harvest',a.scarcity?'After '+a.disaster+', the grain stores of '+r.title+' ran low.':
        'A surplus of '+r.goods+' paid for a new market in '+r.title+'.',undefined,{hard:a.scarcity});
      const challenge=before.house!==a.house&&before.government==='hereditary crown'&&!before.collapse;
      const claim=challenge?note(capital,at,'dispute','The heirs of House '+before.house+' challenged '+a.ruler+' before the council of '+r.title+'.',crisis,{hard:true}):undefined;
      const accession=note(capital,at,'succession',a.ruler+' '+(before.revolt&&a.method==='inherited the throne'?'restored the old crown':a.method)+' in '+r.title+'. House '+a.house+' declared '+a.policy+'.',
        challenge?claim:a.revolt?crisis:before.collapse?(before.start+6)*days+'-'+edge+'-fall':undefined,
        {house:a.house,ruler:a.ruler,government:a.government,actor:a.rulerId,previous:before.rulerId,policy:a.policy});
      if(challenge)note(capital,at+90,'exile','The defeated claimants of House '+before.house+' sought shelter in '+a.opponent+'.',accession,{hard:true});
      if(before.collapse)note(edge,at+2*days,'return','Families from '+w.towns[capital].name+' rebuilt '+port.name+' on the old foundations.',accession);
      const district=w.towns[edge-1];
      if(!a.scarcity){
        const charter=note(district.id,at+2*days,'charter','House '+a.house+' granted the '+a.job+'s a charter in '+district.name+'.',accession);
        note(district.id,at+8*days,'trade','Exports of '+a.product+' drew apprentices from '+a.opponent+' to '+district.name+'.',charter);
      }else note(district.id,at+days,'shortage','Work stopped at the '+a.ore+' yards. Families sold their tools for food.',crisis,{hard:true});
      const workshop=note(capital,at+3*days,'industry',a.scarcity?
        'The '+a.job+'s lost their supply of '+a.fuel+'. The last '+a.invention+' fell silent.':
        (before.scarcity?'Returning artisans restored':'Guilds built')+' the '+a.invention+' to turn '+a.ore+' and '+a.fuel+' into '+a.product+'.',crisis,{hard:a.scarcity});
      if(a.ally)note(capital,at+days,'pact',a.ally+' sent an envoy to '+a.ruler+'. Both councils agreed to share their grain reserves.',accession);
      if(a.war){
        const war=note(edge,at+4*days,'war',r.title+' raised troops against '+a.opponent+' over '+(a.scarcity?'grain shipments':'border tolls')+'.',a.scarcity?workshop:accession,{hard:true});
        const battle=note(edge,at+5*days,'battle',a.victory?(a.ally?'With supplies from '+a.ally+', the':'The')+' militia held the gates at '+port.name+'.':'The gates at '+port.name+' gave way under siege.',war,{hard:true});
        const peace=note(edge,at+6*days,a.collapse?'fall':'treaty',a.collapse?
          'The council dissolved. '+a.opponent+' annexed '+r.title+'. Survivors of '+port.name+' fled to '+w.towns[capital].name+'.':
          a.victory?'A treaty restored free passage through '+port.name+'.':a.opponent+' took the customs house and the border at '+port.name+'.',battle,{hard:a.collapse});
        note(capital,at+7*days,'migration',a.victory?'Discharged soldiers established a guild in '+w.towns[capital].name+'.':
          'Families from the border opened a quarter in '+w.towns[capital].name+'.',peace);
      }else note(edge,at+4*days,'alliance','A shipping compact with '+a.opponent+' opened a market for '+a.product+'.',workshop);
    }
  }
  for(const road of w.roads){
    const left=w.towns[road.a],right=w.towns[road.b];
    if(left.ruin||right.ruin)road.mode='closed';
    else if(left.unrest||right.unrest){road.mode='disputed';road.conflict=true}
    else if(left.controller!==right.controller||road.sea)road.mode='trade';
    road.terms=road.mode==='trade'?w.realms[left.realm].goods+' for '+w.realms[right.realm].goods:road.mode==='closed'?'abandoned crossing':road.terms;
  }
  // Local events run independently of government terms. A damaged route can
  // spread hunger, or a neighbour can send aid. Draws depend on the date only.
  for(let n=Math.max(0,Math.floor(low/days)-100);n<=y;n++){
    const draw=stream(seed,n,86124);
    const t=draw(w.towns.slice(0,32)),r=w.realms[t.realm],a=term(r,n);
    const kind=draw(t.port?['wave','raid','accident','fire','relief','miracle']:['fire','accident','relief','miracle','curse']);
    const facts={wave:'A tidal wave carried boats into the market.',raid:'Pirates emptied the customs house.',fire:'A fire consumed a row of workshops.',accident:'The mill axle broke during the night shift.',relief:'The bakers opened their stores to strangers.',miracle:'A dry spring ran again beneath the shrine.',curse:'The fruit blackened overnight in the temple garden.'};
    const hard=!['relief','miracle'].includes(kind);
    const cause=note(t.id,n*days+90,kind,facts[kind],undefined,{hard});
    const to=t.id===seat(r.id)?t.id+1:seat(r.id);
    // A later report may be wrong. The source survives as a separate record.
    if(n%5===0){
      const road=draw(t.routes.map(i=>w.roads[i]).filter(x=>x.a<32&&x.b<32));
      const other=road.a===t.id?road.b:road.a;
      const image={fire:'a burning loom',accident:'a broken wheel',wave:'a boat in the rafters',raid:'a black sail',relief:'a loaf of bread',miracle:'a silver spring',curse:'a black apple'}[kind];
      const rumour=note(other,n*days+180,'whisper','A traveller from '+t.name+' spoke of '+image+' that '+draw(['sang at dusk','would not cast a shadow','bled when touched','bore a dead king’s name'])+'.',cause,{image});
      note(to,n*days+270,'whisper','In the market they swore '+image+' had foretold '+draw(['an early winter','a royal death','the return of the missing','an end to hunger'])+'.',rumour,{image});
    }
    if(hard){
      const victim=citizen(n-39,t.id,5);
      const deathAt=n*days+90;
      if(deathAt<=night){
        (w.losses??={})[victim]={night:deathAt,reason:kind};
      }
      note(t.id,deathAt,'death','A household lost a member in the '+({wave:'flood',fire:'fire',accident:'mill accident',raid:'raid',curse:'blight'})[kind]+'.',cause,{victim,hard:true});
    }
    note(to,n*days+270,hard&&a.scarcity?'hunger':'market',hard&&a.scarcity?'Grain was rationed after supplies failed at '+t.name+'.':
      hard?'The market sent a relief train to '+t.name+'.':'Caravans brought '+r.goods+' from '+t.name+' to the market.',cause,{hard:hard&&a.scarcity});
  }
  rows.sort((a,b)=>a.night-b.night);
  for(const e of rows){
    const town=w.towns[e.town];
    town.history.push(e);
    if(['return','charter'].includes(e.type))town.founded=e.year;
    if(night-e.night<days){
      if(e.type==='hunger')town.stock=0;
      if(['fire','wave','raid'].includes(e.type))town.damage=true;
      if(e.type==='market')town.stock=Math.min(5,town.stock+1);
    }
    if(e.night>=low)w.records.push(e);
  }
  // Two inputs per workshop. Routes can relieve shortages, but occupied
  // crossings take tribute and closed roads provide no supplies.
  for(const t of w.towns){
    const r=w.realms[t.realm];
    const outlets=t.routes.map(i=>w.roads[i]).filter(road=>!['closed','disputed'].includes(road.mode));
    const imports=outlets.filter(road=>road.mode==='trade'&&w.towns[road.a===t.id?road.b:road.a].stock>1).length;
    const fuel=t.ruin?0:Math.min(5,t.stock+imports);
    const raw=t.damage?0:r.tier+Number(t.port);
    const output=Math.min(raw,fuel);
    t.market={raw,fuel,imports,output,orders:Math.max(0,3-output),goods:r.product};
    t.guilds=t.ruin?0:output*r.tier;
  }
  // An age takes its name from the balance of a completed fifty-year period.
  for(let n=Math.floor(y/50)*50;n>=Math.max(0,Math.floor(low/days)-50);n-=50){
    const recent=rows.filter(e=>e.night>=(n-50)*days&&e.night<n*days);
    const falls=recent.filter(e=>e.type==='fall'),wars=recent.filter(e=>e.type==='war');
    const patron=recent.findLast(e=>e.house)?.house??w.name;
    const title=falls.length?'The Ashes of '+w.towns[falls.at(-1).town].name:wars.length>7?'The Iron Banners of '+patron:'The Open Roads of '+patron;
    w.ages.push({night:n*days,title});
  }
  return w;
}

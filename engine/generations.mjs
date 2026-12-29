import { stream } from './world.mjs';
import { resident } from './inhabitants.mjs';
import { localName } from './regions.mjs';
import { days } from './calendar.mjs';
import { citizen, nativeTown, cohort, seat, budget } from './ages.mjs';
import { biographyAt, incidentsByName } from './chronicle.mjs';
import { ambitions, encounters, responses } from './intentions.mjs';
import { craft, forms, schools } from './crafts.mjs';
import { dreamScenes } from './scenes.mjs';

// The same household can be resolved at any date without allocating its ancestors.
function lifespan(seed,id){
  return stream(seed,id,985)([53,58,60,65,66,69,72,77,83]);
}
function birthNight(id){
  // Spread birthdays through the census year. A household can have twins.
  return cohort(id)*days+((Math.imul(id,7919)>>>0)%days);
}
function family(id){
  const born=cohort(id),town=nativeTown(id),slot=id%6;
  // Children of one couple marry outside their birth family.
  const father=citizen(born-26,town,(slot%3)*2);
  return {parents:[father,father+1],spouse:id%2?id-1:id+1,
    children:[0,3].map(i=>citizen(born+26,town,Math.floor(slot/2)+i))};
}
function location(w,id){
  const t=w.towns[nativeTown(id)];
  if(t.ruin)return seat(t.realm);
  return t.id;
}
export function census(w){
  const y=Math.floor(w.night/days),adults=[];
  for(const t of w.towns)t.population=[];
  for(let k=0;k<84;k++){
    const age=(k+24)%84;
    for(let i=0;i<288;i++){
      const id=citizen(y-age,0,i);
      const lived=w.night-birthNight(id);
      if(lived<0||lived>=days*lifespan(w.worldSeed,id)||w.losses?.[id])continue;
      w.towns[location(w,id)].population.push(id);
      if(lived>=18*days)adults.push(id);
    }
  }
  return adults;
}
export function identity(w,id){
  const y=Math.floor(w.night/days),birth=cohort(id),slot=id%6;
  if(!Number.isSafeInteger(id)||birth>y||birth< -120)return;
  const townId=location(w,id),town=w.towns[townId],r=w.realms[town.realm];
  const base=resident(w,id,townId),pick=stream(w.worldSeed,id,9400);
  const born=birthNight(id);
  if(born>w.night)return;
  const casualty=w.losses?.[id]?.night<=w.night?w.losses[id]:null;
  const years=lifespan(w.worldSeed,id),age=Math.min(Math.floor(((casualty?.night??w.night)-born)/days),years);
  const kin=family(id);
  const death=casualty??(age===years?{night:born+years*days,reason:pick(['old age','a winter fever','a fall','a failing heart'])}:undefined);
  const origin=townId!==nativeTown(id)?nativeTown(id):undefined;
  const immigrant=slot===5&&pick([true,false,false,false]);
  if(immigrant)kin.parents=[];
  if(slot<=4&&nativeTown(id)===seat(r.id)){
    base.name=localName(stream(w.worldSeed,id,333),r.culture,new Set());
    base.culture=r.culture;
  }
  if(immigrant&&pick([0,1,2,3,4,5,6,7,8,9])===0)base.race=town.signs.word+' folk';
  if(slot===1){
    const trained=town.history.findLast(e=>e.type==='industry'&&e.night<=born+15*days&&e.night<=w.night);
    if(!trained?.hard){base.trade=r.industry[4];base.trace='a bundle of '+r.industry[3]}
  }
  const crowned=townId===seat(r.id)&&town.history.findLast(e=>e.actor===id&&e.night<=w.night);
  if(crowned){
    base.house=crowned.house;
    base.trade='head of House '+crowned.house;
    base.trace='the '+r.title+' seal';
  }
  const arrived=origin===undefined?born:(w.towns[origin].history.findLast(e=>e.type==='fall')?.night??born);
  const wed=Math.max(born,birthNight(kin.spouse))+days*(19+(Math.floor(id/2)%6));
  return {...base,age,born,death,origin,wed,arrived:Math.max(arrived,born),parents:kin.parents,
    children:kin.children.filter(child=>birthNight(child)<=w.night&&!isOutsider(w,child)),
    spouse:w.night>=wed?kin.spouse:undefined,gender:slot%2?'female':'male',
    beyond:immigrant?'the outer reaches':undefined};
}
function isOutsider(w,id){
  return id%6===5&&stream(w.worldSeed,id,9400)([true,false,false,false]);
}
// Public facts are not first-person memories. The same crisis leaves
// different, local sensory traces. No hidden military or dynastic motive.
const impressions={
  war:['levy','surrendered the mule to the levy','There was still a warm patch under the saddle.','empty halter'],
  battle:['riot','sheltered during the siege','I held the cellar latch with both hands. Lime came down with each blow.','cellar latch'],
  fall:['exile','left the old quarter','We carried the door between us, with all the children on it.','unhinged door'],
  treaty:['pardon','crossed the checkpoint again','There was a different stamp on the permit.','stamped permit'],
  return:['rebuild','helped lay the new foundations','I could still find our threshold by the dip in the stone.','worn threshold'],
  industry:['commission','took work at the guild','There was a different sound to the street after they put the new machine in.','toothed wheel'],
  market:['relief','unloaded the wagons','Every sack was stitched with a different colour.','coloured thread'],
  harvest:['relief','helped weigh the surplus','We counted out the last measure by hand.','wooden measure'],
  succession:['vigil','attended the proclamation','By noon the faces on the coins were out of date.','headless coin'],
  migration:['arrival','made room for new families','Children were sleeping in the flour bins.','flour bin'],
  alliance:['commission','worked on the new quay','The tide brought back all our shavings.','cedar shaving'],
  death:['mourning','stood with the mourners','The mourners walked three times around the empty bed.','empty bed'],
  charter:['commission','joined the guild','My thumbprint in red wax stood for my name.','red wax'],
  trade:['apprenticeship','trained alongside strangers','We pointed at the tools until we knew the words.','bent awl'],
  dispute:['riot','saw two claimants at the gate','Two banners rose together. Only one came down whole.','torn banner'],
  pact:['vigil','watched the embassy pass','They put bells on the horses and veils on the riders.','bridle bell'],
  shortage:['hunger','pawned the good tools','I recognised the little notch in the handle at the pawnbroker’s.','notched handle'],
  exile:['exile','saw the heirs driven out','They stripped the gold from their shoes before letting them go.','gilt buckle']
};
function memory(row,at,type,other,fact,detail,extra={}){
  const [label,kind,line,image]=incidentsByName[type];
  row.log.push({night:at,type,kind,other,fact:fact??label,detail:detail??line,image,...extra});
}
function lives(w,id){
  const p=identity(w,id);
  if(!p||p.age<18||p.death)return;
  const town=w.towns[p.townId],draw=stream(w.worldSeed,id,442);
  const other=p.parents[0]??family(id).spouse;
  const row={...p,identity:p,log:[],heard:[],keepsakes:[],holdings:new Set(),trust:{},
    temper:draw(['ambitious','generous','resentful','cautious','restless','zealous'])};
  const since=p.born+18*days;
  memory(row,p.born+8*days,'childhood',other,'learned the paths of '+town.name,
    draw(['We followed the chalk marks back before dusk.','I could tell the houses apart by their smell.','We hid behind the '+town.signs.seal+' until the bell rang.']));
  memory(row,p.born+15*days,'apprenticeship',other,'first worked as a '+p.trade,'I recognised my own hands by the marks from '+p.trace+'.');
  if(p.spouse!==undefined)memory(row,p.wed,'wedding',p.spouse);
  for(const child of p.children)memory(row,birthNight(child),'birth',child);
  for(const parent of p.parents){
    const q=identity(w,parent);
    if(q.death)memory(row,q.death.night,'mourning',parent,'lost '+q.name);
  }
  if(p.origin!==undefined)memory(row,p.arrived,'arrival',other,'fled the border');
  const companion=family(id).spouse;
  const loss=identity(w,companion).death;
  if(loss)memory(row,loss.night,'mourning',companion,'lost a partner');
  const contact=loss?other:companion;
  const homeland=w.towns[nativeTown(id)];
  const past=homeland===town?[]:homeland.history.filter(e=>e.night<=p.arrived&&e.night>=p.born+8*days);
  const events=[...past,...town.history.filter(e=>e.night>=Math.max(p.arrived,p.born+8*days)&&e.night<=w.night)];
  for(const event of events.slice(-5)){
    if(event.type==='whisper'){
      memory(row,event.night,'vigil',contact,'heard a rumour',event.fact,{record:event.id,token:[event.image,'a low voice','road dust']});
      continue;
    }
    const impression=event.hard&&['industry','harvest'].includes(event.type)?impressions.shortage:impressions[event.type];
    const [type,fact,line,image]=impression??[event.type,event.fact];
    const token=image?[image,'feet on the paving stones','dust']:undefined;
    memory(row,event.night,type,contact,fact,line,{record:event.id,token});
  }
  const old=homeland.history.findLast(e=>e.night<p.born&&e.night>=p.born-18*days);
  if(old&&p.parents.length)memory(row,p.born+12*days,'vigil',other,'heard a family account of '+town.name,
    'At supper they told me again. '+old.fact,{record:old.id});
  for(let age=19;age<=p.age;age+=draw([5,7,11])){
    const action=draw(Object.keys(encounters));
    const [label,kind,image,sound,dust,[score,a,b,detail]]=encounters[action];
    const friend=citizen(cohort(id),nativeTown(id),(id%6+2)%6);
    if(w.losses?.[friend]?.night<=p.born+age*days||p.born+age*days>=birthNight(friend)+days*lifespan(w.worldSeed,friend))break;
    row.trust[friend]=(row.trust[friend]??0)+score;
    row.log.push({night:p.born+age*days,type:action,kind,image,token:[image,sound,dust],other:friend,
      fact:label+' '+identity(w,friend).name,detail,feelings:[a,b],motive:responses[action]});
  }
  row.log.sort((a,b)=>a.night-b.night);
  const latest=events.at(-1),key=latest?.hard?draw(['guard','stores','feed']):draw(Object.keys(ambitions));
  const [want,fear]=ambitions[key];
  row.plan={since:Math.max(since,latest?.night??0),key,want,fear,cause:latest?.id};
  return row;
}
function prepare(w,id){
  const row=lives(w,id);
  if(!row)return;
  const people={[id]:row};
  for(const i of [row.spouse,...row.parents,...row.children,...row.log.map(e=>e.other)]){
    if(i===undefined||people[i])continue;
    const q=people[i]=identity(w,i);
    if(row.parents.includes(i))for(const child of q.children)people[child]??=identity(w,child);
  }
  const frame={...w,people,records:{},relics:{}};
  if(row.house){
    const t=w.towns[row.townId],r=w.realms[t.realm];
    const record=t.history.findLast(e=>e.actor===id&&e.night<=w.night);
    const seal=regalia(w,r);
    frame.relics[seal.id]=seal;
    row.keepsakes.push({night:record.night,type:'relic',kind:'oath',other:family(id).spouse,
      fact:'accepted the seal of '+r.title,detail:'The ring was too large. I had to wear it on my thumb.',
      image:seal.name,token:seal.token,relic:seal.id,feelings:['pride','fear'],motive:['hold the house together','losing the succession']});
  }
  return frame;
}

const formsList=Object.keys(forms);
function workshop(seed,n){return stream(seed,n,56001)(Array.from({length:32},(_,i)=>i))}
// One surviving workshop account per year. Its maker's earlier dream is
// independent of who reads it, and can never include the work it inspired.
export function objectAt(w,n){
  const created=n*days+180;
  if(n<0||created>w.night)return;
  const town=workshop(w.worldSeed,n),maker=citizen(n-26,town,2);
  const frame=prepare({...w,night:created-1},maker);
  const row=frame.people[maker];
  const pick=stream(w.worldSeed,n,4059);
  const p=biographyAt(frame,maker);
  const scene=dreamScenes(p,created-1).scenes[0];
  const dream={id:maker,night:created-1,seed:created-1,object:scene.object,figure:scene.figure,feeling:scene.feeling};
  // Use the district's founding materials. Later changes of ruler or road
  // cannot rename a creation in retrospect.
  const site={...w.towns[town],routes:[],stock:2};
  const region={...w.realms[site.realm],ruler:site.name};
  const item=craft({...frame,towns:{[town]:site},realms:{[site.realm]:region}},row,created,n,pick(formsList),dream);
  item.history.push({night:created,owner:maker,town,action:'made'});
  const road=w.towns[town].routes.map(i=>w.roads[i]).find(r=>r.a<32&&r.b<32);
  const dest=road.a===town?road.b:road.a;
  const receiver=citizen(n-20,dest,3);
  const transfer=pick([1,3,7,10]),burial=pick([12,18,24,28]);
  const found=pick([30,31,34,41]);
  const end=pick([43,47,51,53]);
  const steps=[[transfer,receiver,dest,pick(['trade','gift','theft','smuggling'])],[burial,null,dest,pick(['burial','loss','offering'])]];
  if(item.grade==='masterwork'||pick([true,true,false])){
    steps.push([found,citizen(n+4,dest,4),dest,pick(['excavation','recovery','release'])]);
  }
  steps.push([end,null,dest,pick(['destruction','loss','destruction'])]);
  for(const [years,owner,place,action] of steps){
    const night=created+years*days;
    if(night<=w.night)item.history.push({night,owner,town:place,action});
  }
  const last=item.history.at(-1);
  item.owner=last.owner;item.town=last.town;
  item.status=last.owner!==null?'held':({destruction:'destroyed',burial:'buried',offering:'shrine',loss:'missing'})[last.action];
  item.wear=item.status==='destroyed'?4:Math.min(3,Math.floor((w.night-created)/(days*14)));
  return item;
}

export function reading(w,id){
  const frame=prepare(w,id);
  if(!frame)return;
  const row=frame.people[id],birth=cohort(id);
  const n=birth+({2:26,3:20,4:-4}[id%6]??-1000);
  if(n>=0){
    const item=objectAt(w,n);
    const step=item?.history.find(h=>h.owner===id);
    if(step){
      frame.relics[n]=item;
      if(item.owner===id)row.holdings.add(n);
      row.keepsakes.push({night:step.night,type:'relic',kind:'care',other:family(id).spouse,
        fact:step.action+' · '+item.name,detail:item.detail,image:item.noun,token:item.token,relic:n,figure:item.dream.figure,
        feelings:['wonder','fear'],motive:['keep the '+item.noun,'losing the '+item.noun]});
    }
  }
  const reader=biographyAt(frame,id);
  return {reader,people:frame.people,relics:frame.relics};
}
// Older than the written record. Only attestations in the window survive.
function regalia(w,r){
  const origin=seat(r.id),t=w.towns[origin],material=schools[r.culture][0];
  const history=t.history.filter(e=>e.house&&e.night>=w.low&&e.night<=w.night)
    .map(e=>({night:e.night,action:'investiture',town:origin,owner:e.actor,record:e.id}));
  return {id:-1-r.id,form:'ring',name:'The Seal of '+r.title,culture:r.culture,material,
    token:[material+' seal','a nail against metal','wax'],worldSeed:w.worldSeed,origin,
    inscription:t.signs.seal,grade:'masterwork',wear:2,created:-days,maker:-1-r.id,
    description:'An ancient signet passed between the rulers of '+t.name+'. The maker is unknown.',
    motif:t.signs.seal,status:'regalia',history};
}
export function collectionAt(w){
  const items=[],figures=new Map();
  for(let n=Math.floor(w.night/days);n>=Math.max(0,Math.floor(w.low/days));n--){
    const item=objectAt(w,n);
    if(!item||item.created<w.low)continue;
    items.push(item);
    const f=item.dream.figure;
    if(!f||item.dream.night<w.low)continue;
    if(!figures.has(f.key)&&figures.size>=budget.figures)continue;
    if(!figures.has(f.key))figures.set(f.key,{key:f.key,accounts:[]});
    figures.get(f.key).accounts.push({...item.dream,town:item.origin,relic:item.id});
  }
  items.unshift(...w.realms.map(r=>regalia(w,r)));
  return {items,bestiary:[...figures.values()]};
}

import { stream } from './world.mjs';
import { days } from './calendar.mjs';
import { craft, forms } from './crafts.mjs';
import { listeners } from './whispers.mjs';

const adult=(p,at)=>p&&!p.death&&at-p.born>=18*days;
const labels={
  made:'made',gift:'given',wedding:'wedding gift',trade:'sold',theft:'stolen',inheritance:'inherited',
  offering:'offered at the shrine',burial:'buried',loss:'lost',excavation:'unearthed',recovery:'recovered',
  damage:'damaged',repair:'repaired',destruction:'destroyed',capture:'taken in battle',
  confiscation:'confiscated by the crown',smuggling:'smuggled',release:'released from the shrine'
};
const locations={burial:'buried',loss:'missing',offering:'shrine',confiscation:'treasury',destruction:'destroyed'};
const impressions={
  made:'My mark was still wet when I put it down.',
  gift:'It passed between our hands without a word.',
  wedding:'Someone wrapped it in a corner of the wedding cloth.',
  theft:'I still hear the click of the latch.',trade:'The price was counted out twice.',
  inheritance:'It smelled of a room I could never go back to.',
  excavation:'There was earth in every groove.',recovery:'I almost walked past it.',
  smuggling:'We sewed it into the lining of a coat.',capture:'It lay under the torn banner.',
  release:'The seal broke like the crust of a loaf.',loss:'I kept reaching into an empty pocket.',
  destruction:'There was nothing left that I could mend.',damage:'I knew the sound of it breaking.',
  repair:'My thumb found the join even in the dark.',offering:'I left it where the incense fell.',
  confiscation:'The clerk weighed it without looking up.'
};

function companion(w,p,at,exclude){
  const ids=[p.spouse,...p.parents,...p.children,...w.towns[p.townId].population];
  return ids.find(id=>id!==p.personSeed&&id!==exclude&&adult(w.people[id],at));
}

function remember(w,item,p,other,at,action,leaving){
  if(!adult(p,at))return;
  const stolen=leaving&&action==='theft';
  const tie=stolen?companion(w,p,at,item.owner):other&&other!==p?other.personSeed:companion(w,p,at);
  if(tie===undefined)return;
  const parting=leaving||['loss','destruction','confiscation'].includes(action);
  const object=item.token[0];
  const image=stream(w.worldSeed,item.id,p.personSeed+at+11666);
  const texture=image(['I remember '+item.detail+' on the '+object+'.',
    'I can still feel '+item.detail+' on the '+object+'.',
    'What stays with me about the '+object+' is '+item.detail+'.']);
  const reading=item.writing&&!leaving&&action!=='made'?image([true,false]):false;
  const detail=reading?'On the first leaf of the '+object+' I read these words. “'+item.writing.text.split('\n')[0]+'”':
    impressions[action]+' '+texture;
  p.keepsakes.push({night:at,type:'relic',kind:parting?'parting':'care',other:tie,
    relic:item.id,image:object,token:item.token,fact:stolen?'found the '+object+' missing':item.name+' · '+labels[action],detail,
    feelings:parting?['longing','regret']:action==='inheritance'?['grief','affection']:['affection','wonder'],
    motive:parting?['hold it once more','forgetting its shape']:['keep it safe','losing it']});
}

// Custody has a single writer. A claim can never move the physical object.
function change(w,item,at,action,to,source){
  const from=w.people[item.owner];
  if(action==='damage')item.wear=Math.min(3,item.wear+1);
  if(action==='repair'){item.wear=0;item.repairs++}
  if(action==='destruction')item.wear=4;
  item.status=locations[action]??'held';
  item.owner=to?.personSeed??null;
  if(to)item.town=to.townId;
  const step={night:at,action,label:labels[action],from:from?.personSeed??null,
    owner:item.owner,town:item.town,status:item.status,wear:item.wear,repairs:item.repairs,source};
  if(from?.death)step.death=from.death.reason;
  if(item.power==='echo'&&from&&from!==to)item.imprint=from.trace;
  item.history.push(step);
  if(from&&from!==to){
    from.holdings.delete(item.id);
    // A theft victim learns of the absence, never the thief's identity.
    remember(w,item,from,action==='theft'?null:to,at,action,true);
  }
  if(to){
    to.holdings.add(item.id);
    remember(w,item,to,from,at,action,false);
  }
  return step;
}

function report(w,item,at,speaker,draw){
  if(!adult(speaker,at))return;
  const known=new Set([speaker.personSeed,...item.claims.map(c=>c.to)]);
  const options=listeners(w,speaker,{known},at);
  if(!options.length)return;
  const {p,road}=draw(options);
  const previous=item.claims.at(-1);
  const retold=previous?.to===speaker.personSeed;
  const alleged=retold&&draw([true,false])?previous.town:draw([speaker.townId,p.townId]);
  const place=w.towns[alleged].name;
  const account=draw(['was hidden beneath the shrine','was sold twice in a single night',
    'carries a curse from its first owner','was seen in the hands of a dead child','will not let its keeper sleep']);
  const words='the '+item.token[0]+' '+account+' in '+place;
  item.claims.push({night:at,from:speaker.personSeed,to:p.personSeed,town:alleged,words,
    road:road?.id,parent:retold?item.claims.length-1:null});
  p.keepsakes.push({night:at,type:'relicClaim',kind:'sign',relic:item.id,other:speaker.personSeed,
    image:item.token[0],token:item.token,fact:'heard a rumour from '+speaker.name,
    detail:speaker.name+' said '+words+'.',feelings:['doubt','fear'],motive:['learn the truth','believing a lie']});
}

function circulate(w,item,at,draw,battles){
  const t=w.towns[item.town],p=w.people[item.owner];
  if(p?.death){
    const kin=[...p.children,p.spouse,...p.parents,p.personSeed<192?p.personSeed^1:null]
      .map(i=>w.people[i]).filter(q=>adult(q,at));
    if(kin.length&&draw([true,true,true,false]))return change(w,item,at,'inheritance',draw(kin));
    return change(w,item,at,'burial');
  }
  const battle=battles.get(t.id);
  if(p&&battle&&draw([true,false,false])){
    const foe=battle.actors.map(i=>w.people[i]).find(q=>adult(q,at)&&q.townId!==t.id);
    if(foe)return change(w,item,at,'capture',foe,battle.id);
  }
  if(p&&p.wed===at&&adult(w.people[p.spouse],at)&&draw([true,false]))return change(w,item,at,'wedding',w.people[p.spouse],p.marriage);
  if(at<item.due)return;
  function marketCrowd(town){
    const ids=town.population;
    const start=ids.indexOf(draw(ids)),crowd=[];
    for(let i=0;i<ids.length&&crowd.length<12;i++){
      const q=w.people[ids[(start+i)%ids.length]];
      if(q!==p&&adult(q,at))crowd.push(q);
    }
    return crowd;
  }
  const locals=marketCrowd(t);
  if(!locals.length)return;
  if(!p){
    const action={missing:'recovery',buried:'excavation',shrine:'release',treasury:'release'}[item.status];
    return change(w,item,at,action,draw(locals));
  }
  const routes=t.routes.map(i=>w.roads[i]);
  const market=routes.filter(r=>r.mode!=='disputed');
  const smugglers=routes.filter(r=>r.mode==='disputed'||r.mode==='tribute');
  const options=['damage','loss','gift','trade','theft','offering'];
  if(item.wear)options.push('repair','damage');
  if(item.wear>=2||t.damage)options.push('destruction');
  // Age makes ordinary implements more fragile, especially organic materials.
  if(at-item.created>=20*days&&item.grade!=='masterwork'){
    options.push('damage','destruction');
    if(item.writing||['oak','cedar','yew','bamboo','ashwood'].includes(item.material))options.push('destruction');
  }
  if(smugglers.length)options.push('smuggling');
  if(w.realms[t.realm].policy==='tithes'||t.unrest)options.push('confiscation');
  let action=draw(options);
  if(item.power==='binding'&&action==='trade')action='loss';
  if(locations[action])return change(w,item,at,action);
  if(action==='damage'||action==='repair')return change(w,item,at,action,p);
  const roads=action==='smuggling'?smugglers:market;
  if(roads.length&&(action==='smuggling'||action==='trade')){
    const road=draw(roads);
    const dest=w.towns[road.a===t.id?road.b:road.a];
    const buyers=marketCrowd(dest);
    if(buyers.length){
      const step=change(w,item,at,action,draw(buyers));
      step.road=road.id;
      return step;
    }
  }
  return change(w,item,at,action,draw(locals));
}

export function collection(w,state={}){
  w.relics??=[];
  const active=state.active??=new Set(),pending=state.pending??=[];
  state.cursor??=0;
  function make(p,at,form,event,vision){
    const item=craft(w,p,at,w.relics.length,form,vision);
    w.relics.push(item);
    change(w,item,at,'made',p,event?.id);
    if(event){
      event.relic=item.id;
      change(w,item,at,'gift',w.people[event.actors[1]],event.id);
    }
    item.due=at+90*stream(w.worldSeed,item.id,70393)([2,4,6,9,13]);
    active.add(item);
  }
  return (at,dream)=>{
    const draw=stream(w.worldSeed,at,82734);
    const events=w.records.slice(state.cursor);
    state.cursor=w.records.length;
    const battles=new Map();
    for(const e of events)if(e.type==='battle'&&e.actors)
      for(const id of e.actors)battles.set(w.people[id].townId,e);
    if(dream?.relic!==undefined)w.relics[dream.relic].sightings.push(dream);
    for(const item of active){
      const old=w.people[item.owner];
      const spreading=item.claims.length>0&&item.claims.length<5;
      if(at<item.due&&!spreading&&!old?.death&&old?.wed!==at&&!battles.has(item.town))continue;
      const roll=stream(w.worldSeed,item.id,at+17184);
      const step=circulate(w,item,at,roll,battles);
      if(step){
        const years=item.status==='buried'?[8,17,45,103]:item.status==='missing'?[2,5,11,28]:[1,2,3,5];
        item.due=at+days*roll(years);
        if(at-item.created>30*days)item.due+=days*5;
        if(['theft','loss','capture','excavation','destruction'].includes(step.action))
          report(w,item,at,old??w.people[item.owner],roll);
        if(item.status==='destroyed')active.delete(item);
      }else if(spreading&&roll([0,1,2,3,4,5,6,7])===0){
        report(w,item,at,w.people[item.claims.at(-1).to],roll);
      }
    }
    for(const event of events){
      if(event.type==='carve')make(w.people[event.actors[0]],at,'icon',event,event.dream);
      else if(event.dream&&draw([true,false,false])){
        const maker=w.people[event.dream.id];
        if(!maker.study){
          maker.study={due:at+draw([2,4,8])*90,dream:event.dream};
          pending.push(maker.study);
        }
      }
    }
    for(let i=pending.length-1;i>=0;i--){
      if(pending[i].due>at)continue;
      const [{dream:vision}]=pending.splice(i,1);
      const p=w.people[vision.id];
      if(adult(p,at))make(p,at,draw(['panel','pendant','book','mirror','lute']),null,vision);
      p.study=undefined;
    }
    for(const town of at===0?w.towns:[draw(w.towns)]){
      const adults=town.population.map(i=>w.people[i]).filter(q=>adult(q,at));
      if(!adults.length)continue;
      const maker=draw(adults);
      const pool=[...Object.keys(forms),'book','scroll'];
      if(/scribe|clerk|priest|scholar/.test(maker.trade))pool.push('book','scroll','book');
      if(/smith|armour|blade/.test(maker.trade))pool.push('sword','helm','shield');
      make(maker,at,draw(pool));
    }
  };
}

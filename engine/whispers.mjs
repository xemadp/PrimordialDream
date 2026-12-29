import { article } from './english.mjs';
import { stream } from './world.mjs';
import { days } from './calendar.mjs';
import { rumours, localTales } from './folklore.mjs';

export function listeners(w,teller,tale,at){
  const home=w.towns[teller.townId];
  const options=[];
  function gather(town,road){
    // Rotate the market crowd each season. Kin and trusted contacts still have access.
    const crowd=town.population;
    const start=stream(w.worldSeed??0,town.id,at+teller.personSeed)(crowd.length?crowd:[0]);
    const offset=crowd.indexOf(start);
    const candidates=new Set();
    for(let i=0;i<Math.min(18,crowd.length);i++)candidates.add(crowd[(offset+i)%crowd.length]);
    if(!road)for(const id of [teller.spouse,...(teller.children??[]),...Object.keys(teller.trust).map(Number)])
      if(w.people[id]?.townId===town.id)candidates.add(id);
    for(const id of candidates){
      const p=w.people[id];
      if(p.death||at-p.born<18*days||tale.known.has(id)||teller.trust[id]<-1)continue;
      const weight=road?2:1+(teller.trust[id]>0?3:0)+(teller.spouse===id||teller.children.includes(id)?3:0);
      for(let i=0;i<weight;i++)options.push({p,road});
    }
  }
  gather(home);
  for(const index of home.routes){
    const road=w.roads[index];
    if(road.mode!=='disputed')gather(w.towns[road.a===home.id?road.b:road.a],road);
  }
  return options;
}

function passOn(w,tale,carrier,at,note){
  const teller=w.people[carrier.id];
  if(teller.death)return;
  const draw=stream(w.worldSeed,carrier.record,at+50829);
  const options=listeners(w,teller,tale,at);
  if(!options.length)return;
  const {p,road}=draw(options),town=w.towns[p.townId];
  const [base,...claims]=rumours[tale.kind];
  const token=tale.sign?[tale.sign,...base.slice(1)]:base;
  const prior=w.records[carrier.record].whisper;
  const level=prior?Math.min(claims.length-1,prior.level+draw([0,1,1])):0;
  const changed=prior&&level!==prior.level;
  const claim=changed||!prior?claims[level]+(tale.sign?' under the sign of the '+tale.sign:''):prior.claim;
  const embellish=level>0&&draw([false,false,true]);
  const ending=embellish?localTales[w.realms[town.realm].culture]:changed?'':prior?.ending??'';
  const object=w.relics?.[w.records[tale.origin].relic];
  const figure=prior?prior.figure:object?.dream?.figure;
  const words=claim+(ending?', and '+ending:'')+(figure?', and the carving showed '+article(figure.body)+' with '+figure.mark:'');
  const doubt=p.temper==='cautious'||p.trust[teller.personSeed]<0;
  const detail=draw(doubt?['I never believed it when '+teller.name+' said that ','Could it be true that ']:
    [teller.name+' told me that ','I kept hearing that ','They said that '])+words;
  const message=detail+(detail.startsWith('Could it')?'?':'.');
  const whisper={figure,root:tale.origin,level,claim,ending,words,road:road?.id,mode:road?.mode,
    change:!prior?'First telling':words===prior.words?'Repeated':changed?'Changed':'Local variation'};
  const fact=teller.name+' told '+p.name+' the story of the '+token[0];
  const record=note(town,at,fact,{type:'whisper',cause:carrier.record,actors:[carrier.id,p.personSeed],whisper});
  // The listener has no access to the chain of earlier speakers or the root.
  p.heard.push({night:at,record,figure,relic:w.records[tale.origin].relic,type:'whisper',kind:'sign',other:carrier.id,
    fact:'heard from '+teller.name+' that '+words,detail:message,image:token[0],token,
    feelings:doubt?['doubt','fear']:['wonder','dread'],
    motive:['find out what happened','passing on a lie']});
  tale.known.add(p.personSeed);
  tale.path.push(record);
  const due=at+90*draw([1,1,2,3]);
  if(level<3||draw([true,false]))tale.next.push({id:p.personSeed,record,due});
  if(road&&draw([true,false]))tale.next.push({...carrier,due:at+180});
}

// Work only on live chains and the previous season's incidents. Each telling
// must come after its parent. Bound both the frontier and the tale's lifespan.
export function whisperNetwork(w,note,state={}){
  w.tales??=[];
  state.active??=[];
  state.cursor??=0;
  return at=>{
    const candidates=[];
    while(state.cursor<w.records.length&&w.records[state.cursor].night<at){
      const e=w.records[state.cursor++];
      if(rumours[e.type]&&e.actors?.length)candidates.push(e);
    }
    if(candidates.length&&at%180===90){
      const draw=stream(w.worldSeed,at,30557);
      const event=draw(candidates);
      const witnesses=event.actors.filter(id=>!w.people[id].death);
      if(witnesses.length){
        const sign=['traveller','emblem'].includes(event.type)?w.people[event.actors[0]].emblem:undefined;
        const tale={origin:event.id,kind:event.type,sign,image:sign??rumours[event.type][0][0],path:[]};
        w.tales.push(tale);
        state.active.push({...tale,known:new Set(event.actors),next:[{id:draw(witnesses),record:event.id,due:at}]});
      }
    }
    state.active=state.active.filter(tale=>{
      const waiting=tale.next;
      tale.next=[];
      for(const carrier of waiting){
        if(tale.path.length>=9)break;
        if(carrier.due>at)tale.next.push(carrier);
        else passOn(w,tale,carrier,at,note);
      }
      return tale.next.length&&tale.path.length<9;
    });
  };
}

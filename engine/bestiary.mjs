import { stream } from './world.mjs';
import { hues, word } from './traditions.mjs';

const bodies=['hound','heron','moth','stag','serpent','spider','pilgrim','ray','goat','owl','fox','mantis','eider','wolf','locust','horse','kite','adder','crab','widow'];
const skins=['bristling','hollow','paper','scaled','smouldering','veiled','translucent','downy','thorny','braided','molting','stitched','striped','knotted','withered','ribbed','dappled','skeletal'];
const crowns=['antlers','spines','horns','plumes','tendrils','wings'];
const numbers=['two','three','four','five','six','seven','eight'];
const motions=['counting the footsteps overhead','shaking water from its shadow','calling the roll of the dead','listening to the ground','trying to stand in two places','eating the light','sewing up a wound in the air','laying teeth in a circle','rocking an empty cradle','gathering up the sound','breathing through a reed','folding itself into a letter','picking at a loose thread in the sky','pulling a chain out of its throat'];
const gestures={
  loss:['keeping a place at the table for','digging a grave for','weeping over'],
  debt:['weighing','bartering away','counting the cost of'],
  fear:['watching from behind','scratching at','hiding beneath'],
  care:['keeping watch over','singing softly to','wrapping its shadow around'],
  wonder:['drawing constellations on','bowing before','hatching out of']
};
const readings=['a guide for the unburied','a thief of names','a warning of spoiled grain','a servant of the old court','the first keeper of the pass','a child returned in disguise','a messenger of the new moon','a guardian of abandoned houses','an omen of broken contracts','a sign of a long winter','a patron of runaways'];
const reactions=[
 ['kept watch','I stayed up until the lamps went out.','dread','guard the door','falling asleep'],
 ['hid a likeness','I scratched its outline under the bed.','wonder','draw it again','forgetting the face'],
 ['took the long road','I went the long way round to avoid the place.','fear','stay away','meeting it again'],
 ['left out a bowl','I put a bowl of milk outside the door.','affection','bring it home','finding the bowl untouched'],
 ['asked after the dead','I went from house to house asking who had died.','grief','hear a familiar voice','another funeral']
];

// Resonance depends on emotional context. A local variant can drift away
// from the shared silhouette. No registry of future sightings is consulted.
export function apparition(p,s,seed){
  const draw=stream(p.worldSeed,seed,Math.imul(p.personSeed,71237)^p.night^51201);
  const known=p.history[s.id].figure;
  if(!known&&!draw([true,true,false,false,false]))return;
  const topic=['loss','care','fear','wonder','debt'].indexOf(s.topic);
  const era=Math.floor(p.night/7200);
  const family=era*128+topic*16+draw([0,0,0,0,1,1,2,3,4,5]);
  const core=stream(p.worldSeed,family,312711);
  const variant=stream(p.worldSeed,family,p.regionId*103+Math.floor(p.night/1800)*991+71482);
  const body=known?.body??core(bodies);
  const crown=known?.crown??core(crowns);
  const pigment=known?.pigment??core(hues);
  const count=known&&draw([true,false,false,false,false])?draw(numbers.filter(n=>n!==known.count)):known?.count??core(numbers);
  const skin=known?.skin??variant(skins);
  const eyes=known?.eyes??variant([1,2,3,4,5]);
  const shape=skin+' '+body,mark=count+' '+pigment+' '+crown;
  const action=draw([...motions,...gestures[s.topic].map(g=>g+' the '+s.object),
    'tracing the streets of '+p.place.town+' in '+s.substance,
    'trading its eyes for the '+s.object,'carrying the '+s.object+' between its teeth']);
  const key=[body,crown,pigment,count].join('-');
  return {body,crown,pigment,count,skin,eyes,shape,mark,action,key,
    inherited:!!known,source:known?.key,pose:draw([0,1,2,3]),ink:known?.ink??variant(hues)};
}

export function register(w,state={}){
  w.bestiary??=[];
  const index=state.index??=new Map(),similar=state.similar??=new Map();
  return (at,d)=>{
    const f=d?.figure;
    if(!f)return;
    const person=w.people[d.id],town=w.towns[person.townId],region=w.realms[town.realm];
    const draw=stream(w.worldSeed,at,290019+d.id);
    let entry=index.get(f.key);
    if(!entry){
      const id=w.bestiary.length;
      entry={id,key:f.key,accounts:[],variants:[],disputed:[]};
      index.set(f.key,entry);
      w.bestiary.push(entry);
      // A shared outline is weak evidence. Keep both readings accessible.
      const prior=index.get(f.source)??similar.get(f.body);
      if(prior){
        entry.disputed.push(prior.id);
        prior.disputed.push(id);
      }
      similar.set(f.body,entry);
    }
    let variant=entry.variants.find(v=>v.region===town.realm&&v.skin===f.skin&&v.eyes===f.eyes);
    if(!variant){
      const title=word(draw,region.culture);
      const interpretation=draw([...readings,'the keeper of the '+town.signs.seal,
        'a herald of '+region.faith.god,'an enemy of the '+town.event.institution,
        'the last of the '+town.signs.animal+' spirits','a curse on the '+region.goods+' trade']);
      variant={id:entry.variants.length,region:town.realm,skin:f.skin,eyes:f.eyes,
        title,reading:interpretation+' in '+town.name,first:d.night};
      entry.variants.push(variant);
    }
    if(!entry.name&&!f.inherited&&entry.accounts.some(a=>a.id!==d.id&&!a.figure.inherited)){
      entry.name=variant.title+' · The '+f.pigment[0].toUpperCase()+f.pigment.slice(1)+' '+f.body;
      entry.named=at;
    }
    const account={night:d.night,id:d.id,town:town.id,figure:f,variant:variant.id,
      object:d.object,feeling:d.feeling,relic:d.relic};
    entry.accounts.push(account);
    if(person.death||d.other===undefined||!w.people[d.other])return;
    const [fact,line,emotion,want,fear]=draw(reactions);
    account.response=fact;
    const detail='The '+f.shape+' had '+f.mark+'. '+line;
    person.keepsakes.push({night:at,type:'apparition',kind:emotion==='grief'?'parting':'care',
      other:d.other,figure:f,fact:fact+' after dreaming of the '+f.body,detail,
      image:f.shape,token:[f.shape,'a breath against the wall',f.pigment+' dust'],
      feelings:[emotion,d.feeling],motive:[want,fear]});
  };
}

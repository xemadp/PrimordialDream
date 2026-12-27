import { stream } from './world.mjs';
import { months } from './calendar.mjs';

const present={
  listened:'listen',slept:'sleep',weighed:'weigh',gave:'give',checked:'check',smoothed:'smooth',
  knelt:'kneel',traced:'trace',sat:'sit',ran:'run',
  beat:'beat',moved:'move',filled:'fill',began:'begin',grew:'grow',unravelled:'unravel',answered:'answer',
  rose:'rise',cast:'cast',had:'have',burned:'burn',broke:'break',opened:'open',split:'split',swallowed:'swallow',
  aged:'age',fell:'fall',put:'put',lay:'lie',held:'hold',counted:'count',marked:'mark',walked:'walk',
  leaned:'lean',covered:'cover',pressed:'press',read:'read',offered:'offer',let:'let',followed:'follow',
  tied:'tie',knocked:'knock',asked:'ask',waited:'wait',hurried:'hurry',stood:'stand',turned:'turn',
  sheltered:'shelter',blew:'blow',sorted:'sort',reached:'reach',made:'make',looked:'look',hid:'hide',
  tried:'try',warmed:'warm',scratched:'scratch',fed:'feed',kept:'keep',felt:'feel',climbed:'climb',
  called:'call',wiped:'wipe',heard:'hear',found:'find',came:'come',saw:'see',smelled:'smell',
  carried:'carry',left:'leave',spoke:'speak',said:'say',took:'take',wanted:'want',needed:'need',
  watched:'watch',noticed:'notice',woke:'wake',recognized:'recognize',remembered:'remember',tasted:'taste'
};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const article=s=>(/^(?:[aeiou]|hour)/i.test(s)?'an ':'a ')+s;
function verb(phrase,now,singular){
  if(!now)return phrase;
  return phrase.replace(/^\w+/,word=>{
    const v=present[word];
    if(!v)return word;
    if(!singular)return v;
    if(v==='have')return 'has';
    if(/[^aeiou]y$/.test(v))return v.slice(0,-1)+'ies';
    return v+(/(ch|sh|s|x|o)$/.test(v)?'es':'s');
  }).replace('rose and fell','rises and falls').replace('rise and fell','rise and fall')
    .replace('rises and fell','rises and falls').replace('it had been left','it was left')
    .replace('knock twice and waited','knock twice and wait').replace('knocks twice and waited','knocks twice and waits');
}

const publicRecall={
  tithe:['I knew whose grain it was when I stamped it.','I still count the missing loaves.'],
  siege:['I heard a voice I knew outside the gate.','We kept a place for someone who never came.'],
  flood:['The rope took the skin off my palms.','For weeks I slept in my boots.'],
  bounty:['I passed out bread through a window.','I hid half a loaf for later.'],
  truce:['The guard had cried into his sleeve.','I had forgotten how to greet someone I loved.'],
  plague:['I kept boiling water after the coughing stopped.','I wondered which side of the bridge was safe.']
};

const sensations={
  loss:['the empty side of the bed','the weight of a coat without a body','a place kept at table'],
  debt:['a number missing from the sum','a crust saved for tomorrow','the weight of the last coin'],
  fear:['the sound of someone waiting','the bolt on the wrong side','a footfall just behind'],
  care:['a forehead hot against a wrist','a lamp left burning','a cup held in two hands'],
  wonder:['light under a door','a note just beyond hearing','the smell of the first rain']
};

function recall(person,s,pick){
  const event=person.history[s.id];
  const memory=person.memories.find(m=>m.source===s.id);
  if(event.crisis){
    const detail=publicRecall[event.crisis][event.access==='witnessed'?0:1];
    const perception=event.access==='witnessed'?'I saw it again':'The way I pictured it';
    return pick([cap(event.image)+'. '+detail, memory.detail,detail+' '+cap(event.image)+'.',
      perception+', '+event.image+'.',detail, 'There it was again, '+event.image+'.']);
  }
  if(event.type==='mourning')return pick([memory.detail,'There was still clay on the borrowed spade.']);
  if(event.kind==='summer')return pick([memory.detail,'Two knocks through the wall. Our old signal.','We used to talk with our knuckles through the plaster.']);
  if(event.kind==='bread')return pick([memory.detail,'We both said we liked the crust better.']);
  if(event.kind==='debt')return pick([memory.detail,'The money left green circles on my skin.']);
  if(event.kind==='observance'&&person.rite)return pick([memory.detail,'The faithful would '+person.rite+'.']);
  return memory.detail;
}

export function narrate(d,variant=0){
  const p=d.person;
  const pick=stream(p.worldSeed,d.seed,p.personSeed^variant^0x491ca);
  const now=d.tense==='present';
  const compact=d.style==='terse';
  const mentioned=new Set(),used=new Set();
  const fresh=list=>{
    const options=list.filter(x=>!used.has(x));
    const choice=pick(options.length?options:list);
    used.add(choice);
    return choice;
  };
  const paragraphs=[];
  const repeated=new Set();
  const previousObjects=new Set();
  let lastSpeaker;
  for(const [i,s] of d.scenes.entries()){
    const tie=p.relationships[p.history[s.id].tie];
    const third=s.viewpoint==='third', group=s.viewpoint==='we';
    const pronoun=third?(p.gender==='female'?'she':'he'):s.viewpoint;
    const possessive=third?(p.gender==='female'?'her':'his'):group?'our':'my';
    const subject=third&&(!i||lastSpeaker||d.scenes[i-1].viewpoint!=='third')?p.name:pronoun;
    lastSpeaker=s.dialogue.length>0;
    const be=now?(third?'is':group?'are':'am'):group?'were':'was';
    const act=(phrase,who=pronoun)=>who+' '+verb(phrase,now,third);
    const sentence=phrase=>cap(phrase)+'.';
    const familiar=previousObjects.has(s.object);
    const object=(familiar?'the '+s.object:article(s.object));
    previousObjects.add(s.object);
    const known=mentioned.has(tie.id);
    const name=known?tie.name:pick([tie.name,possessive+' '+tie.role+' '+tie.name]);
    mentioned.add(tie.id);
    const change=verb(s.effect,now,true);
    const effect=sentence(object+' '+change);
    if(d.form==='fragment'){
      paragraphs.push(pick([effect,sentence('at '+s.location+', '+object+' '+change),
        sentence(cap(s.noise)+', and then '+s.residue),sentence(act('heard '+s.noise,subject))]));
      break;
    }
    const lines=[];
    let established=familiar;
    if(!i){
      const season=months[Math.floor(p.night/30)%12];
      const openings=[
        sentence(subject+' '+be+' back in '+p.place.town+', at '+s.location),
        sentence(act('heard '+s.noise,subject)),
        sentence('at '+s.location+', '+act('found '+object,subject)),
        sentence(cap(s.noise)+'. Then '+s.substance+' on '+possessive+' hands'),
        sentence('by the time '+subject+' '+(now?(third?'gets':'get'):'got')+' to '+s.location+', it '+(now?'is':'was')+' nearly dark'),
        sentence(cap(s.location)+', somewhere near '+p.district+'. '+cap(s.noise))];
      if(d.voice.faith)openings.push(sentence(act('called on '+p.god,subject)),
        sentence('it '+(now?'is':'was')+' forbidden to '+p.worship.taboo));
      if(compact)openings.push(cap(s.location)+'. '+cap(s.noise)+'.',cap(s.substance)+'. '+cap(object)+'.');
      if(d.style==='lyrical')openings.push(sentence('in '+season+', even '+s.substance+' '+(now?'smells':'smelled')+' of '+p.place.town),
        sentence(cap(s.location)+' '+(now?'floats':'floated')+' in a haze of '+s.substance));
      const opening=variant?pick(openings):openings[(d.seed+p.personSeed+Math.floor(p.night/30))%openings.length];
      lines.push(d.form==='recognition'?sentence(act('recognized '+s.noise,subject)):opening);
      established=lines[0].toLowerCase().includes(' '+object+'.');
    }else if(s.lapse){
      lines.push(fresh(['There is a piece missing here.','How long was I there?','Something else happened first. I’ve lost it.','I can’t place the next part.']));
    }else{
      const carry=s.carry;
      const transition=fresh([
        sentence(act('carried '+carry+' into '+s.location,subject)),
        sentence('at '+s.location+', '+act('noticed '+carry+' on the floor',subject)),
        sentence(cap(carry)+' '+(now?'marks':'marked')+' the way to '+s.location),
        sentence('under '+possessive+' tongue, '+carry),
        sentence('even in '+s.location+' there '+(now?'is':'was')+' '+carry)]);
      if(s.inherit&&d.form!=='ordinary'&&d.form!=='loop'&&d.form!=='awakening'){
        lines.push(fresh([sentence(carry+' '+(now?'turns':'turned')+' into '+object),
          sentence('in '+s.location+', '+object+' '+(now?'grows':'grew')+' out of '+carry),
          sentence(act('found '+object+' in the middle of '+carry,subject))]));
        established=true;
      }
      else if(d.form==='awakening'&&i===1)lines.push(sentence(act('woke with '+carry+' beside '+possessive+' pillow',subject)));
      else if(d.form==='loop')lines.push(sentence('again, '+s.location+'. This time '+carry+' on the sill'));
      else lines.push(transition);
    }
    if(s.crossing){
      const [cargo,destination,sign,answer]=d.quest;
      const [visitor,business,intervention,mark]=s.crossing;
      const quarter=Math.floor(d.scenes.length/4);
      if(!i)lines.push(sentence(subject+' had been given '+cargo+' to take to '+destination));
      if(i===quarter)lines.push(sentence('the first thing that made '+(third?(p.gender==='male'?'him':'her'):group?'us':'me')+' doubt the directions was '+sign));
      if(i===quarter*2)lines.push(sentence('halfway there, '+pronoun+' found '+answer+' in place of '+cargo));
      if(i===quarter*3)lines.push(sentence('by now '+pronoun+' was afraid of meeting '+destination).replace('we was','we were'));
      lines.push(fresh([
        sentence(cap(visitor)+' '+business+'. '+cap(pronoun)+' '+intervention),
        sentence('nearby, '+visitor+' '+business+'. For some reason '+pronoun+' '+intervention),
        sentence(subject+' stopped where '+visitor+' '+business+' and '+intervention),
        sentence('while '+visitor+' '+business+', '+pronoun+' '+intervention)]));
      lines.push(fresh([sentence('what stayed with '+(group?'us':third?(p.gender==='male'?'him':'her'):'me')+' was '+mark),
        sentence('even now, '+mark),sentence(cap(mark)+' came back later'),sentence('then just '+mark)]));
      if(i===d.scenes.length-1)lines.push(sentence('in the end '+destination+' wanted only '+sign));
    }
    if(s.recall){
      const memory=recall(p,s,pick);
      if(memory.toLowerCase().includes(s.object))established=true;
      if(!repeated.has(memory)){
        repeated.add(memory);
        if(third)lines.push(fresh([p.name+' '+(now?'remembers':'remembered')+' it this way.', 'A line from '+possessive+' journal.', 'In '+possessive+' own words.'])+' “'+memory+'”');
        else if(group)lines.push('One of us '+(now?'says':'said')+', “'+memory+'”');
        else lines.push(memory);
      }
    }
    if(s.visitation==='gift')lines.push(sentence(p.god+' '+(now?'offers':'offered')+' '+p.worship.gift));
    if(s.visitation==='vow')lines.push(sentence('in '+s.location+', '+pronoun+' had sworn to '+p.worship.vow));
    if(s.visitation==='silence')lines.push(sentence('even '+p.god+' '+(now?'keeps':'kept')+' silent'));
    if(s.trace)lines.push(sentence(act('remembered '+s.trace.replace(/\bmy\b/g,possessive))));
    if(s.goal)lines.push(sentence(act('wanted to '+s.goal.replace(/\bmy\b/g,possessive).replace(/\bour\b/g,third?'their':'our'))));
    if(s.gesture){
      const gesture=act(s.gesture);
      lines.push(compact&&pronoun==='I'&&!now?sentence(s.gesture):sentence(gesture));
    }
    if(!s.goal&&d.voice.frank&&(!i||d.scenes[i-1].feeling!==s.feeling)&&pick([true,false])){
      lines.push(sentence(act('felt '+s.feeling,subject)));
    }else if(!compact&&!s.gesture&&!s.trace&&pick([true,false])){
      lines.push(sentence(act('remembered '+pick(sensations[s.topic]))));
    }
    if(d.form!=='recognition'&&!s.dialogue.length&&!compact&&s.attention==='companion'){
      lines.push(fresh([sentence(name+' '+(now?'stands':'stood')+' just out of reach'),
        sentence(act('heard '+name+' breathing')),sentence(name+' '+(now?'has':'had')+' '+s.substance+' on both hands')]));
    }
    if(['touch','texture'].includes(s.attention)&&!compact)lines.push(fresh([
      sentence(act('felt '+s.substance+' under '+possessive+' nails')),
      sentence('the cuffs of '+possessive+' shirt '+(now?'smell':'smelled')+' of '+s.substance),
      sentence(cap(s.substance)+' on '+possessive+' tongue')]));
    if(s.kind==='summer'&&s.change==='echo')lines.push('The next knock came from below.');
    const reply=verb(s.response,now,third);
    const reference=established?'the '+s.object:object;
    const clause=reference+' '+change;
    if(compact)lines.push(sentence(clause),sentence(pronoun+' '+reply));
    else if(d.voice.rhythm==='flowing'||pick([true,false])){
      lines.push(fresh([sentence('when '+clause+', '+pronoun+' '+reply),
        sentence(clause+' and '+pronoun+' '+reply),sentence(clause+'. '+cap(pronoun)+' '+reply)]));
    }else lines.push(sentence(clause),sentence(act(s.response)));
    if(d.form==='recognition'&&!i)lines.push(pick(['Only then did '+pronoun+' recognize '+tie.name+'.',tie.name+'. Of course.','It was '+tie.name+' all along.']));
    if(s.dialogue.length){
      const speech=s.dialogue[0].endsWith('?')?(now?'asks':'asked'):(now?'says':'said');
      lines.push(cap(name)+' '+speech+', “'+s.dialogue[0]+'”');
      for(const line of s.dialogue.slice(1))lines.push('“'+line+'”');
    }
    if(i===d.scenes.length-1 && d.form!=='ordinary'&&!s.dialogue.length){
      const beginning=d.scenes[0];
      if(d.form==='return')lines.push(sentence('inside the '+beginning.object+', '+s.residue));
      else if(!compact)lines.push(pick([sentence('all that '+(now?'remains':'remained')+' '+(now?'is':'was')+' '+s.residue),
        sentence(act('noticed '+s.residue+' beside '+possessive+' bed')),cap(s.residue)+'.']));
    }
    paragraphs.push(lines.join(' ').replaceAll('” “','”\n“')
      .replace(/\b([Ii])n (the (road|steps|edge|roof|bridge|gatehouse|stairs))/g,(_,letter,place)=> (letter==='I'?'On ':'on ')+place));
  }
  if(d.omen)paragraphs.push(d.omen);
  return paragraphs.join('\n\n');
}

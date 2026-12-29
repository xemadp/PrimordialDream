import { stream } from './world.mjs';
import { months } from './calendar.mjs';
import { changes } from './imagery.mjs';
import { parallels, bridges, echoesOfLife } from './phrasing.mjs';
import { cap, article, verb, placeAt, voiceFor, rotation } from './english.mjs';
import { circumstances } from './circumstances.mjs';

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
  if(event.type){
    const alternatives=echoesOfLife[event.type];
    if(!alternatives)return memory.detail;
    const second=memory.detail===circumstances[event.type][4];
    return pick([memory.detail,alternatives[Number(second)]]);
  }
  if(event.kind==='summer')return pick([memory.detail,'Two knocks through the wall. Our old signal.','We used to talk with our knuckles through the plaster.']);
  if(event.kind==='bread')return pick([memory.detail,'We both said we liked the crust better.']);
  if(event.kind==='debt')return pick([memory.detail,'The money left green circles on my skin.']);
  if(event.kind==='observance'&&person.rite)return pick([memory.detail,'The faithful would '+person.rite+'.']);
  return memory.detail;
}

const sentence=text=>cap(text)+'.';
const plural=text=>text.startsWith('two identical shadows');
const massPlural=new Set(['bread crumbs','crushed petals','red berries','bright filings','pine shavings','soft reeds']);

// Keep passage order and the actual participants even in very long pilgrimages.
function crossing(d,s,index,v,choose){
  const [cargo,destination,sign,answer]=d.quest;
  const [visitor,business,intervention,mark]=s.crossing;
  const quarter=Math.floor(d.scenes.length/4);
  const who=v.subject;
  const lines=[];
  if(index===0)lines.push(sentence(who+' had been given '+cargo+' to take to '+destination));
  if(index===quarter)lines.push(sentence(sign+' made '+v.object+' doubt the directions'));
  if(index===quarter*2)lines.push(sentence('halfway there, '+who+' found '+answer+' in place of '+cargo));
  if(index===quarter*3)lines.push(sentence('by now '+who+(who==='we'?' were':' was')+' afraid of meeting '+destination));
  const encounter=visitor+' '+business;
  const action=who+' '+intervention;
  lines.push(choose('passage',[
    sentence(encounter)+' '+sentence(action),
    sentence('while '+encounter+', '+action),
    sentence(who+' stopped where '+encounter)+' '+sentence(action),
    sentence(encounter)+' '+sentence('without thinking, '+action),
    sentence('nearby, '+encounter)+' '+sentence(action),
    sentence(encounter+' and '+action)
  ]));
  lines.push(sentence(choose('mark',[
    'what stayed with '+v.object+' was '+mark,'even now, '+mark,mark+' came back later',
    'then just '+mark, 'of that part '+who+' remember'+(s.viewpoint==='third'?'s':'')+' only '+mark,
    'a blank after that, except for '+mark
  ])));
  if(index===d.scenes.length-1)lines.push(sentence('in the end '+destination+' wanted only '+sign));
  return lines;
}

function dialogue(lines,name,now,choose,v){
  const question=lines[0].endsWith('?');
  const speech=question?(now?'asks':'asked'):(now?'says':'said');
  const words=lines.map(line=>'“'+line+'”');
  const quote=words[0].replace(/\.”$/,',”');
  words[0]=choose('speech',[
    cap(name)+' '+speech+', '+words[0],
    quote+' '+name+' '+speech+'.',
    cap(name)+' '+(now?'speaks':'spoke')+' first. '+words[0]
  ]);
  if(words.length>1){
    const answer=lines[1].endsWith('?')?(now?'ask':'asked'):(now?'say':'said');
    const narrator=v.subject;
    const tag=now&&['she','he'].includes(narrator)?answer+'s':answer;
    words[1]=choose('answer',[
      words[1],cap(narrator)+' '+tag+', '+words[1],
      words[1].replace(/\.”$/,',”')+' '+narrator+' '+tag+'.'
    ]);
  }
  return words.join('\n');
}

function arrival(d,i,v,choose,object){
  const s=d.scenes[i], prior=d.scenes[i-1];
  const now=d.tense==='present';
  const place=placeAt(s.location), carry=s.carry;
  const agree=plural(carry)?(now?'are':'were'):(now?'is':'was');
  if(s.lapse){
    const gaps=['A gap here. Then '+s.noise+'.',
      'What happened to the '+prior.object+'? Only '+carry+' now.',
      'After that, a blank until '+s.location+'.',
      'Something missing here. '+cap(s.noise)+', quite distinct.'];
    if(s.viewpoint==='I')gaps.push('I can’t remember how I got there. One thing is clear. '+cap(s.noise)+'.',
      'Perhaps there was more in between. The next thing I remember is '+s.location+'.');
    return choose('gap',gaps);
  }
  if(d.form==='awakening'&&i===1)
    return sentence(v.subject+' '+verb('woke',now,s.viewpoint==='third')+' with '+carry+' beside '+v.possessive+' pillow');
  if(d.form==='loop')return choose('loop',[
    'Again, '+s.location+'. This time '+carry+' on the sill.',
    sentence('back '+place+'. There '+agree+' '+carry+' now'),
    sentence('the same place again, down to '+carry)
  ]);
  if(s.inherit){
    if(carry==='grass growing between the boards')return choose('grass',[
      'Between the boards, a patch of grass. One grass stem in particular.',
      'Of all the grass that grew through the boards, '+v.subject+' '+verb('noticed',now,s.viewpoint==='third')+' a single grass stem.'
    ]);
    const relation=choose('bridge-'+prior.change,bridges[prior.change]);
    const joins=phrase=>verb(phrase,now,!plural(carry));
    return sentence(choose('inherit',[
      carry+' '+joins(relation)+' '+object,
      place+', '+carry+' '+joins('turned')+' into '+object,
      'where there '+agree+' '+carry+', there '+(now?'is':'was')+' now '+object,
      object+' '+verb('grew',now,true)+' out of '+carry
    ]));
  }
  if(d.form==='ordinary')return sentence(place+', '+v.subject+' '+verb('noticed',now,s.viewpoint==='third')+' '+carry);
  return sentence(choose('arrival',[
    place+', '+v.subject+' '+verb('noticed',now,s.viewpoint==='third')+' '+carry,
    'even '+place+' there '+agree+' '+carry,
    carry+' again. This time '+place,
    'the only way to '+s.location+' '+(now?'is':'was')+' to follow '+carry,
    'then '+s.location+'. '+cap(carry)+' still there',
    carry+' '+verb('marked',now,!plural(carry))+' the way to '+s.location
  ]));
}

export function narrate(d,variant=0){
  const p=d.person;
  const pick=stream(p.worldSeed,d.seed,p.personSeed^variant^0x491ca);
  const choose=rotation(pick);
  const now=d.tense==='present', compact=d.style==='terse';
  const spoken=new Set(), objects=new Set(), memories=new Set();
  const paragraphs=[];
  const visits=new Set(), impressions=new Set();
  const alternates=new Map();
  for(const [i,s] of d.scenes.entries()){
    const tie=p.relationships[p.history[s.id].tie];
    const third=s.viewpoint==='third';
    const v=voiceFor(p,s.viewpoint,now);
    const who=v.subject;
    const act=phrase=>who+' '+verb(v.adapt(phrase),now,third);
    const object=objects.has(s.object)?'the '+s.object:article(s.object);
    objects.add(s.object);
    const alt=parallels[s.change];
    const responseIndex=changes[s.change].indexOf(s.response);
    const flip=alternates.get(s.change)??Boolean((d.seed+variant+i)%2);
    alternates.set(s.change,!flip);
    const effect=verb(flip?alt[0]:s.effect,now,true);
    const reply=flip&&responseIndex>0?alt[responseIndex]:s.response;
    const place=placeAt(s.location);
    const f=s.figure;
    const sight=f&&sentence([
      article(f.shape)+' with '+f.mark+', '+f.action,
      'behind the '+s.object+', '+article(f.shape)+' with '+f.mark+', '+f.action,
      cap(f.mark)+'. Then the whole shape of the '+f.shape+', '+f.action,
      'there '+(now?'is':'was')+' '+article(f.shape)+' '+f.action+'. From its back '+(now?'rise':'rose')+' '+f.mark
    ][f.pose]);
    if(d.form==='fragment'){
      const fragments=[object+' '+effect,place+', '+object+' '+effect,
        cap(s.location)+'. '+cap(object)+' '+effect,s.noise+'. '+cap(object)+' '+effect];
      paragraphs.push(sentence(fragments[(d.seed+variant)%fragments.length]));
      if(sight)paragraphs.push(sight);
      if(s.dialogue.length)paragraphs.push(dialogue(s.dialogue,tie.name,now,choose,v));
      break;
    }
    const lines=[];
    const previous=d.scenes[i-1];
    if(third&&previous?.viewpoint==='I'){
      lines.push(choose('shift',['I could see myself now. I was '+p.name+'.',
        'Then I was outside it all, watching '+p.name+'.','It was happening to '+p.name+' now.']));
    }
    if(!i){
      const openings=[
        who+' '+v.be+' back in '+p.place.town+', '+place,
        act('heard '+s.noise),place+', '+act('found '+object),
        s.noise+'. Then '+s.substance+' on '+v.possessive+' hands',
        'by the time '+who+' '+(now?(third?'gets':'get'):'got')+' to '+s.location+', it '+(now?'is':'was')+' nearly dark',
        s.location+', somewhere near '+p.district+'. '+cap(s.noise),
        s.noise+', close enough to wake '+v.object,
        'the first thing '+who+' '+verb('noticed',now,third)+' '+(now?'is':'was')+' '+s.substance
      ];
      if(d.voice.faith)openings.push(act('called on '+p.god),'it '+(now?'is':'was')+' forbidden to '+p.worship.taboo);
      if(compact)openings.push(s.location+'. '+cap(s.noise),s.substance+'. '+cap(object));
      if(d.style==='lyrical')openings.push('in '+months[Math.floor(p.night/30)%12]+', even '+s.substance+' '+(now?(massPlural.has(s.substance)?'smell':'smells'):'smelled')+' of '+p.place.town,
        s.location+' '+(now?'floats':'floated')+' in a haze of '+s.substance);
      if(d.form==='recognition')openings.splice(0,openings.length,act('recognized '+s.noise),s.noise+'. '+cap(who)+' knew that sound',s.noise+', unmistakable');
      const index=(d.seed+p.personSeed+Math.floor(p.night/30)+variant)%openings.length;
      lines.push(sentence(openings[index]));
    }else{
      lines.push(arrival(d,i,v,choose,object));
    }
    if(third&&(!i||previous.dialogue.length||previous.viewpoint!=='third')){
      const index=lines.length-1;
      const pronouns=p.gender==='male'?/\bhe\b/i:/\bshe\b/i;
      if(pronouns.test(lines[index]))lines[index]=lines[index].replace(pronouns,p.name);
      else if(!i){
        const opening=lines[index];
        const anchor=opening.toLowerCase().includes(s.location.toLowerCase())?p.place.town:s.location;
        lines[index]=sentence(p.name+' '+v.be+' '+placeAt(anchor))+' '+opening;
      }
      else if(previous.dialogue.length)lines[index]=choose('resume',[
        sentence(p.name+' '+(now?'remembers':'remembered')+' the next part'),
        sentence('back with '+p.name),sentence(p.name+' again')
      ])+' '+lines[index];
    }
    if(sight)lines.push(sight);
    if(s.crossing)lines.push(...crossing(d,s,i,v,choose));
    if(s.recall){
      const memory=recall(p,s,pick);
      if(!memories.has(memory)){
        memories.add(memory);
        if(third){
          if(!/\b(I|we|my|our|us|mine|me|ours)\b/i.test(memory))lines.push(memory);
          else lines.push(choose('memory',[p.name+' '+(now?'remembers':'remembered')+' it this way.', 'In '+v.possessive+' own words.', cap(who)+' could still hear the words.'])+' “'+memory+'”');
        }
        else if(s.viewpoint==='we')lines.push('One of us '+(now?'says':'said')+', “'+memory+'”');
        else lines.push(memory);
      }
    }
    if(s.visitation){
      const again=visits.has(s.visitation);
      visits.add(s.visitation);
      if(s.visitation==='gift'){
        const gift=again?'the same gift':p.worship.gift;
        lines.push(sentence(choose('gift',[
          p.god+' '+(now?'offers':'offered')+' '+gift,
          'from '+p.god+', '+gift, gift+' from the hands of '+p.god
        ])));
      }
      if(s.visitation==='vow'){
        const vow='to '+p.worship.vow;
        lines.push(sentence(choose('vow',[
          place+', '+who+' had sworn '+vow,
          (again?'the old vow again':'the vow')+'. '+cap(vow),
          who+' had made a promise '+place+' '+vow
        ])));
      }
      if(s.visitation==='silence')lines.push(sentence(choose('silence',[
        'even '+p.god+' '+(now?'keeps':'kept')+' silent',
        (again?'still no answer':'no answer')+' from '+p.god,
        place+', '+p.god+' '+(now?'says':'said')+' nothing'
      ])));
    }
    const related=spoken.has(tie.id)?tie.name:pick([tie.name,v.possessive+' '+tie.role+' '+tie.name]);
    if(d.form!=='recognition'&&!s.dialogue.length&&!compact&&s.attention==='companion'){
      lines.push(sentence(choose('companion',[related+' '+(now?'stands':'stood')+' just out of reach',
        act('heard '+related+' breathing'),related+' '+(now?'has':'had')+' '+s.substance+' on both hands'])));
      spoken.add(tie.id);
    }
    if(['touch','texture'].includes(s.attention)&&!compact)lines.push(sentence(choose('touch',[
      act('felt '+s.substance+' under '+v.possessive+' nails'),
      'the cuffs of '+v.possessive+' shirt '+(now?'smell':'smelled')+' of '+s.substance,
      s.substance+' on '+v.possessive+' tongue'
    ])));
    const actions=[];
    if(s.trace)actions.push('remembered '+s.trace);
    if(s.goal){
      const goal=now?s.goal:s.goal.replace('what remains','what remained');
      if(s.gesture)lines.push(choose('goal',[
        sentence('all '+who+' '+verb('wanted',now,third)+' '+(now?'is':'was')+' to '+v.adapt(goal)),
        sentence(act('wanted to '+goal)),
        sentence('if only '+who+' could '+v.adapt(goal))
      ]));
      else actions.push('wanted to '+goal);
    }
    if(s.gesture)actions.push(s.gesture);
    if(!s.goal&&d.voice.frank&&(!i||d.scenes[i-1].feeling!==s.feeling)&&pick([true,false]))
      actions.push('felt '+s.feeling);
    else if(!compact&&!actions.length&&pick([true,false])){
      const available=sensations[s.topic].filter(image=>!impressions.has(image));
      if(available.length){
        const image=pick(available);
        impressions.add(image);
        if(d.style==='lyrical')lines.push(sentence(image+', as clear as '+s.location));
        else actions.push('remembered '+image);
      }
    }
    if(actions.length){
      const predicate=actions.map(a=>verb(v.adapt(a),now,third)).join(' and ');
      const omit=who==='I'&&compact&&!now&&!s.goal;
      const previousLine=lines.at(-1);
      const repeatedSubject=previousLine?.startsWith(cap(who)+' ');
      if(omit)lines.push(sentence(predicate));
      else if(repeatedSubject&&actions.length===1&&previousLine.endsWith('.')&&
          !previousLine.slice(0,-1).includes('.')&&previousLine.length<56&&!memories.has(previousLine)&&
          d.voice.rhythm==='flowing'&&!previousLine.includes(' and ')&&
          !now){
        lines[lines.length-1]=previousLine.slice(0,-1)+' and '+predicate+'.';
      }else{
        const lead=repeatedSubject?choose('lead',['by then, ','there, ','for some reason, ','']):'';
        lines.push(sentence(lead+who+' '+predicate));
      }
    }
    const established=lines.some(line=>line.toLowerCase().includes(s.object));
    const reference=established?'the '+s.object:object;
    const clause=reference+' '+effect;
    const reaction=act(reply);
    const patterns=[
      sentence(clause)+' '+sentence(reaction),
      sentence('when '+clause+', '+reaction),
      sentence(clause+', and '+reaction),
      sentence(clause)+' '+sentence('after that, '+reaction),
      sentence('as soon as '+clause+', '+reaction)
    ];
    const syntax=s.change==='ordinary'?[patterns[0],patterns[2]]:
      compact?patterns.slice(0,2):d.voice.rhythm==='flowing'?patterns.slice(1):patterns;
    if(s.change==='ordinary'&&responseIndex===1){
      lines.push(sentence(choose('replace',[
        act('found '+reference+' where it '+(now?'was':'had been')+' left')+' and '+verb(reply,now,third),
        reference+' '+effect+'. '+cap(act('picked it up'))+' and '+verb(reply,now,third),
        act('picked up '+reference)+' and '+verb(reply,now,third)
      ])));
    }else lines.push(choose('change',syntax));
    if(d.form==='recognition'&&!i){
      lines.push(pick(['Only then did '+who+' recognize '+tie.name+'.',tie.name+'. Of course.','It was '+tie.name+' all along.']));
      spoken.add(tie.id);
    }
    if(s.dialogue.length){
      lines.push(dialogue(s.dialogue,spoken.has(tie.id)?tie.name:related,now,choose,v));
      spoken.add(tie.id);
    }
    if(i===d.scenes.length-1&&d.form!=='ordinary'&&!s.dialogue.length){
      if(d.form==='return')lines.push(sentence('inside the '+d.scenes[0].object+', '+s.residue));
      else if(!compact)lines.push(sentence(pick([
        act('noticed '+s.residue+' beside '+v.possessive+' bed'),s.residue,
        'what '+(now?'remains':'remained')+' '+(plural(s.residue)?(now?'are':'were'):(now?'is':'was'))+' '+s.residue,
        'by morning, only '+s.residue
      ])));
    }
    paragraphs.push(lines.join(' '));
  }
  if(d.omen)paragraphs.push(d.omen);
  return paragraphs.join('\n\n');
}

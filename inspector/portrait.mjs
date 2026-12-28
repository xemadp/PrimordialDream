import { stream } from '../engine/world.mjs';

// Every layer is drawn on the integer grid, including sloping edges.
export function portrait(canvas,person) {
  const {worldSeed=0,personSeed:id,age,race,gender,parents}=person;
  const pick=stream(worldSeed,id,9183);
  const family=stream(worldSeed,parents?.[0]??(id<192?id&~1:id),4827);
  const K='#000000',D='#49345f',M='#b68bca',W='#ffffff';
  canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');
  if(pick([true,false])) {ctx.translate(32,0);ctx.scale(-1,1)}
  function box(color,x,y,w=1,h=1){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function line(color,x,y,u,v){
    const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    for(let i=0;i<=steps;i++)box(color,Math.round(x+i*(u-x)/steps),Math.round(y+i*(v-y)/steps));
  }
  function shape(color,...points){
    for(let y=0;y<32;y++){
      const crossings=[];
      let [a,b]=points.at(-1);
      for(const [x1,y1] of points){
        if((b>y)!==(y1>y))crossings.push(Math.round(a+(x1-a)*(y-b)/(y1-b)));
        a=x1;b=y1;
      }
      crossings.sort((l,r)=>l-r);
      for(let i=0;i<crossings.length;i+=2)box(color,crossings[i],y,crossings[i+1]-crossings[i]);
    }
  }

  const dwarf=race==='dwarf',orc=race==='orc',elf=race==='elf',young=age<18;
  const broad=orc||dwarf;
  const left=family(broad?[4,5,6]:[5,6,7]),right=32-left;
  const jaw=family(broad?[5,6,7]:elf?[1,2,3]:[2,3,4,5]);
  const chin=family([27,28,29])-(young?2:0);
  const eye=family([13,14,15]),gap=family([2,3]);
  const skin=pick([W,W,M]),shade=skin===W?M:D;
  const hair=pick([K,K,D,D,M,W]),shine=hair===K?D:hair===D?M:hair===M?W:M;
  const style=pick(['crop','bald','crest','part','sweep','curls','braids','bob','widow','locks','spikes','waves']);
  const hat=pick(['none','none','none','none','none','none','band','circlet','hood','wrap','cap']);
  const beard=pick(dwarf?['fork','plait','full','short','full']:['none','none','none','short','fork','plait','full','lip']);
  const facial=young||gender==='female'?'none':beard;
  const jewelry=pick(['none','none','stud','ring','drop']);
  const mark=pick(['plain','plain','plain','scar','freckles','paint','bindi','mole','patch','runes']);
  const brow=pick([-2,-1,0,1,2]),gaze=pick([-1,0,0,1]);
  const lids=pick(['wide','narrow','slant','low','deep']);
  const bridge=family([15,16,17]),tip=pick([18,19,20]);
  const mouth=pick([2,3,4]),lip=pick([21,22,23]),smile=pick([-1,0,0,1]);
  const collar=pick([2,4,6,8]);
  const trim=pick([W,M,D]);

  box(K,0,0,32,32);
  shape(D,[0,32],[3,28],[11,24],[21,24],[29,28],[32,32]);
  shape(M,[10,32],[12,21],[20,21],[22,32]);
  for(const s of [-1,1]){
    const x=16+s*collar;
    shape(K,[x,24],[16+s*14,28],[16+s*12,32],[16,32]);
    line(trim,x,25,16+s*3,31);
    line(M,16+s*14,29,16+s*9,27);
  }
  box(W,15,30,2,2);
  if(['bob','locks','braids','waves'].includes(style)||hat==='hood'){
    shape(D,[2,29],[4,9],[12,3],[24,4],[29,11],[30,28],[21,25],[10,25]);
  }
  for(const s of [-1,1]){
    const base=16+s*(15-left),end=16+s*15;
    const top=elf?eye-6:orc?eye-2:eye+1;
    shape(M,[end,top],[base,eye+2],[base,22],[end-s*2,20]);
    line(D,end-s,top+2,base,eye+4);
    if(jewelry!=='none'){
      const x=end-s*3;
      box(W,x,20,2,2);
      if(jewelry==='drop'){box(M,x,22,1,3);box(W,x-1,25,3)}
      if(jewelry==='ring'){box(M,x-1,21,3,3);box(K,x,22)}
    }
  }

  // Planes of the forehead, temple, cheek and lower jaw.
  shape(D,[left-1,8],[12,2],[21,2],[right+1,8],[right,21],[16+jaw,chin+1],[16-jaw,chin+1],[left,22]);
  shape(shade,[left,8],[12,3],[21,3],[right,8],[right-1,21],[16+jaw,chin],[16-jaw,chin],[left+1,21]);
  shape(skin,[left+4,7],[15,3],[21,4],[right-1,9],[right-1,17],[right-4,19],[right-2,20],
    [16+jaw-1,chin-1],[15,chin-1],[12,24],[13,20],[left+2,17]);
  line(W,right-2,10,right-2,15);
  line(D,left+1,18,left+4,20);
  if(age>48){
    line(shade,12,8,19,8);
    line(D,11,20,10,23);
    line(shade,21,20,22,23);
  }

  if(style!=='bald'){
    const edge={
      crop:[9,8,9,8,9],crest:[6,5,9,5,6],part:[12,8,6,10,12],
      sweep:[15,13,9,7,9],curls:[10,8,11,9,10],braids:[11,8,7,8,11],
      bob:[12,10,10,10,13],widow:[9,7,12,7,9],locks:[13,9,8,10,14],
      spikes:[10,7,10,8,11],waves:[12,9,6,9,11]
    }[style];
    const peak=pick([11,15,19]);
    shape(hair,[left-2,14],[left-1,5],[peak,1],[right-3,3],[right+2,7],[right+1,15],
      [right-1,edge[4]],[21,edge[3]],[16,edge[2]],[11,edge[1]],[left+1,edge[0]]);
    if(hair===skin||hair===shade){
      const xs=[left+1,11,16,21,right-1];
      for(let i=1;i<xs.length;i++)line(D,xs[i-1],edge[i-1],xs[i],edge[i]);
    }
    line(shine,left,6,peak,1);line(shine,peak,1,right-2,4);
    for(let i=0;i<5;i++){
      const x=6+i*5;
      if(style==='spikes'||style==='crest'&&i===2){
        shape(hair,[x-4,7],[x+2,0],[x+3,7]);line(shine,x-3,6,x+2,0);
      }else if(style==='curls'){
        box(hair,x-2,edge[i]-4,5,5);box(shine,x-2,edge[i]-4,3);
        box(D,x+1,edge[i]-2,1,2);
      }else line(i%2?shine:D,peak,3,x,edge[i]-2);
    }
    for(const s of [-1,1]){
      const x=16+s*(16-left);
      if(['braids','locks','bob','waves'].includes(style)){
        const bottom=style==='bob'?21:28;
        for(let y=9;y<bottom;y++){
          const shift=style==='waves'?Math.round(1.5*Math.sin(y*.6)):0;
          box(hair,x+shift-1,y,3);
          box(shine,x+shift+(style==='braids'?y%3-1:-1),y);
        }
        if(style==='braids')box(W,x-1,27,3,2);
      }
      if(age>=50)line(age>=65?W:M,x,9,x,14);
    }
  }
  if(hat==='hood'){
    for(const s of [-1,1]){
      const x=16+s*12;
      shape(D,[16,0],[x,4],[x+s*3,28],[x-s*2,25],[x-s*4,9],[16,5]);
      line(M,16,1,x,5);line(M,x,5,x+s*2,25);
      line(K,16,5,x-s*4,9);
    }
  }else if(hat==='cap'||hat==='wrap'){
    shape(D,[3,10],[6,3],[18,0],[26,2],[29,9]);
    line(M,5,6,17,1);line(M,17,1,25,3);
    line(W,4,9,28,7);
    if(hat==='wrap'){line(M,7,4,24,7);line(M,6,8,23,3);box(W,14,5,3,3)}
    else box(K,5,9,22);
  }else if(hat!=='none'){
    box(D,left-1,7,right-left+2,3);
    box(M,left-1,8,right-left+2);
    if(hat==='circlet'){
      for(const x of [10,16,22])line(W,x-2,7,x,5);
      box(W,15,7,3,3);box(D,16,8);
    }
  }

  for(const s of [-1,1]){
    const x=16+s*gap;
    const outer=x+s*5;
    const start=Math.min(x,outer);
    const y=eye-(lids==='low'?2:3);
    line(K,x,y+brow,outer,y);
    if(broad||lids==='deep')line(K,x,y+brow-1,outer,y-1);
    box(D,start,eye-1,6,4);
    box(K,start,eye,6,2);
    const h=lids==='wide'?2:1;
    box(W,start+1,eye+1,4,h);
    box(K,start+2+gaze,eye+1,2,h);
    if(lids==='narrow'){
      box(K,outer-s,eye+1);
      box(K,x+s,eye+1);
      box(W,start+2+gaze,eye+1);
    }
    if(lids==='slant'){
      line(K,outer+s,eye-1,outer-s,eye+1);
      box(W,outer-s,eye);
    }
    if(lids==='low')box(shade,start+1,eye-1,4);
    if(lids==='deep')box(D,start,eye+2,6);
    if(age>42||lids==='deep')line(D,x,eye+3,outer-s*2,eye+3);
  }
  line(D,15,eye-1,bridge-2,tip);
  line(K,bridge-2,tip,bridge+1,tip+1);
  box(W,bridge,tip-1);
  box(K,bridge+(broad?3:2),tip,broad?2:1);

  if(facial!=='none'&&facial!=='lip'){
    const end=facial==='short'?chin:32;
    shape(hair,[left,18],[12,23],[16,24],[21,22],[right,18],[right-2,26],[19,end],[13,end],[left+2,26]);
    for(let x=10;x<=22;x+=3)line(shine,x,25,16+Math.round((x-16)/2),end-2);
    if(facial==='fork')shape(K,[13,32],[16,26],[19,32]);
    if(facial==='plait')box(W,13,29,7,1);
  }
  if(facial!=='none'){
    if(hair===skin)for(const s of [-1,1])line(D,16+s*4,23,16+s*9,20);
    line(K,16,21,10,23);line(K,16,21,22,23);
  }
  const ink=facial!=='none'&&hair===K?M:K;
  box(ink,16-mouth,lip,2*mouth+1);
  for(const s of [-1,1])box(ink,16+s*(mouth+1),lip+smile);
  if(facial==='none')box(D,14,lip+2,4);
  if(orc)for(const x of [12,20]){
    box(D,x-1,lip-2,3,4);box(W,x,lip-3,1,4);
  }
  if(mark==='scar')line(D,21,eye+2,24,eye+6);
  if(mark==='patch'){
    line(K,left,8,22,eye);box(K,18,eye-1,7,4);box(K,19,eye+3,5);
  }
  if(mark==='paint')for(const x of [9,11,21,23])box(D,x,eye+3,1,4);
  if(mark==='mole')box(K,21,20);
  if(mark==='bindi')box(D,15,10,2,2);
  if(mark==='runes')for(let j=0;j<3;j++)line(K,8+j*2,18,9+j*2,19);
  if(mark==='freckles')for(const x of [9,11,13,19,21,23])box(D,x,eye+3+x%3);
}

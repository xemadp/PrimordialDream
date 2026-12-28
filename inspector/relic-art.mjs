import { days } from '../engine/calendar.mjs';
import { stream } from '../engine/world.mjs';

// Six inks per object. A separate integer grid lets scratches follow the surface
// without writing into the background. Ink 1 is the outer contour.
const metals={
  blue:['#303751','#7384ae','#c6def2','#fffbea'],
  warm:['#512838','#ac573b','#f2a94c','#fff0ad'],
  wood:['#452436','#985339','#dc935c','#fff0bd'],
  green:['#123540','#34837e','#71d2ae','#deffd4'],
  paper:['#4b3442','#9a7062','#edd4a1','#fff9de'],
  red:['#521c3f','#aa3251','#ff8165','#ffefc0']
};
const tones={iron:'blue',steel:'blue',silver:'blue',brass:'warm',bronze:'warm',copper:'warm',
  horn:'paper',ashwood:'paper',bamboo:'green',lapis:'blue',jade:'green',garnet:'red',agate:'red',moonstone:'blue',amber:'warm',vellum:'paper'};
const jewels={Azhravan:'#5ebaff','Suyun Reach':'#67edb7',Wychmere:'#ff525c',
  'Khordun Deeps':'#ffb139','Varkesh Marches':'#ff8752',Lethiriel:'#cbacff'};

export function relicArt(canvas,r,state=r){
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d');
  const pick=stream(r.worldSeed,r.id,72615);
  const a=new Uint8Array(4096);
  const colors=['#0b0817',...metals[tones[r.material]??'wood'],jewels[r.culture]];
  function dot(x,y,c){
    x=Math.round(x);y=Math.round(y);
    if(x>=0&&x<64&&y>=0&&y<64)a[y*64+x]=c;
  }
  function box(x,y,w,h,c){
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)dot(x+i,y+j,c);
  }
  function line(x,y,u,v,c,w=1){
    const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
    for(let j=0;j<=n;j++)box(x+(u-x)*j/n,y+(v-y)*j/n,w,w,c);
  }
  function oval(x,y,h,v,c){
    for(let i=-v;i<=v;i++){
      const n=Math.round(h*Math.sqrt(1-i*i/(v*v)));
      box(x-n,y+i,n*2+1,1,c);
    }
  }
  function gem(x,y,n=3){
    for(let j=-n;j<=n;j++){
      const l=n-Math.abs(j);
      box(x-l,y+j,l*2+1,1,1);
      if(l)box(x-l+1,y+j,l*2-1,1,5);
    }
    dot(x,y-1,4);
  }
  function bar(x,y,w,h){
    box(x,y,w,h,1);box(x+1,y+1,w-2,h-2,2);
    box(x+1,y+1,w-3,1,4);box(x+1,y+2,1,h-3,3);
  }
  const span=pick([11,13,15]),cut=pick([0,1,2]),n=pick([3,4,5]);
  // A repeated maker's mark. The subject sets the internal ornament.
  const signature=stream(r.worldSeed,r.maker,13894);
  const mark=[...r.motif].reduce((n,c)=>n+c.charCodeAt(0),0)%5;
  function seal(x,y){
    for(let j=0;j<4+cut*2;j++){
      const angle=Math.PI*j/(2+cut);
      line(x,y,Math.round(x+Math.cos(angle)*7),Math.round(y+Math.sin(angle)*7),3);
    }
    if(mark===0){oval(x,y,6,6,4);oval(x+2,y-2,5,5,1)}
    if(mark===1){oval(x,y,6,3,4);oval(x,y,2,3,1);dot(x,y,5)}
    if(mark===2)gem(x,y,5);
    if(mark===3){for(const s of [-1,1])oval(x+s*3,y,3,5,5);line(x,y-6,x,y+6,4)}
    if(mark===4){line(x,y-6,x,y+6,5);line(x-4,y,x+4,y,4);gem(x,y,2)}
  }
  switch(r.form){
    case 'dagger':
    case 'sword':{
      const k=r.form==='dagger'?1.4:1;
      for(let j=0;j<37;j++){
        const w=Math.min(Math.floor(j/2),Math.floor(n*k));
        const x=32+(cut===2?Math.round((36-j)**2/170):0),y=41-Math.floor((36-j)/k);
        box(x-w,y,w*2+1,1,1);
        box(x-w+1,y,w,1,3);box(x+1,y,w-1,1,2);dot(x-w,y,4);
        if(cut===1&&j%5===0)dot(x,y,5);
      }
      bar(29,42,7,15);
      for(let j=0;j<4;j++)line(30,46+j*3,34,44+j*3,3);
      for(const s of [-1,1]){
        line(32,40,32+span*s,38+cut*3,1,4);
        line(32,40,32+span*s,38+cut*3,3,2);
        gem(33+span*s,39+cut*3);
      }
      gem(32,42,5);gem(32,57,4);break;
    }
    case 'shield':
      for(let j=0;j<49;j++){
        const w=Math.round((span+5)*Math.min(1,.7+j/12,Math.sqrt((49-j)/22)));
        box(32-w,j+7,2*w+1,1,1);
        box(33-w,j+7,2*w-1,1,3);
        if(j>2&&j<45)box(35-w,j+7,2*w-5,1,2);
      }
      line(32,10,32,49,1,2);line(18,18,44,37,3,2);line(18,37,44,18,3,2);
      oval(32,28,10,10,1);seal(32,28);break;
    case 'helm':
      oval(32,28,span+4,18,2);oval(30,27,span,16,3);oval(35,28,span-3,16,2);
      box(31,9,3,18,4);
      for(const s of [-1,1]){
        line(31+s*14,22,31+s*22,10+cut*2,3,3);
        line(31+s*13,28,31+s*11,47,1,5);line(31+s*13,28,31+s*11,47,3,2);
        line(32,32,32+s*12,29,0,4);
        for(let i=1;i<4;i++)box(32+s*i*3,38,1,6,0);
      }
      bar(15,24,35,5);bar(30,26,6,19);gem(32,25,4);break;
    case 'ring':
    case 'mirror':
    case 'pendant':{
      const ring=r.form==='ring',mirror=r.form==='mirror',cy=ring?36:mirror?22:38;
      if(mirror){bar(29,39,7,17);gem(32,56,4)}
      if(!ring&&!mirror)for(const s of [-1,1])for(let i=0;i<11;i++){
        const x=32+s*(18-i*1.7),y=5+i*2;
        oval(x,y,2,2,3);dot(x,y,0);
      }
      const h=mirror?18:span;
      oval(32,cy,span+3,h+3,1);oval(31,cy-1,span+1,h+1,4);
      oval(33,cy+1,span,h,2);oval(32,cy,span-3,h-3,ring?0:1);
      if(ring){gem(32,cy-span-2,8);for(const s of [-1,1])gem(32+s*10,cy-span+1)}
      else if(mirror){
        oval(32,cy,span-4,h-4,2);
        for(let j=0;j<3;j++)line(26+j*3,25,34+j*3,14,4);
        gem(32,42);
      }else seal(32,cy);
      break;
    }
    case 'key':
      bar(29,19,6,39);oval(32,17,n+6,10,3);oval(32,17,n+3,7,0);
      gem(32,17,n);bar(26,28,12,5);
      for(let j=0;j<3;j++)bar(33,42+j*5,pick([6,9,12]),5);break;
    case 'spoon':
      bar(30,24,5,32);oval(32,19,n+5,13,3);oval(33,20,n+3,10,1);
      oval(34,22,n+1,7,2);gem(32,55,4);break;
    case 'chalice':
      bar(29,28,7,24);bar(19,50,27,5);gem(32,42,4);
      oval(32,16,span+2,18,2);box(11,0,45,14,0);
      line(22,16,26,28,3,2);oval(32,14,span+3,5,4);oval(32,14,span+1,3,1);
      gem(32,26,5);break;
    case 'icon':
      for(let j=0;j<25;j++){
        const w=Math.round(j*(cut+2)/7);
        box(30-w,27+j,5+2*w,1,2);
      }
      for(let j=0;j<5;j++)line(32,27,22+j*5,50,3);
      oval(32,18,span,span,3);oval(32,18,span-2,span-2,1);
      oval(32,20,n+3,10,3);box(26,18,13,3,1);
      if(mark===0||mark===2){
        for(let i=-1;i<=1;i++)line(31+i*4,13,30+i*7,5+Math.abs(i)*2,4,2);
        bar(24,11,17,4);gem(32,10);
      }else if(mark===1)oval(32,19,4,5,1);
      else if(mark===3){
        for(const s of [-1,1]){
          line(31+s*5,13,30+s*12,9,3,3);
          line(30+s*12,9,31+s*14,4,4,2);
        }
      }else box(28,14,9,2,5);
      if(cut===0)box(30,24,5,1,1);
      if(cut===1)line(32,23,32,28,2,2);
      for(const s of [-1,1]){
        dot(32+3*s,19,4);line(32,38,32+12*s,26,1,3);line(32,38,32+12*s,26,4);
      }
      if(mark===1)gem(32,19);
      seal(32,37);bar(16,51,33,6);break;
    case 'horse':
      oval(30,32,16,8,2);line(34,29,39,15,2,7);
      box(39,14,12,8,3);box(47,17,9,6,3);box(39,10,3,6,2);dot(46,17,0);
      line(38,14,32,25,4,2);line(15,29,8,39,3,3);
      for(const x of [19,41]){bar(x-2,36,6,11);oval(x,48,7,7,3);oval(x,48,5,5,1);gem(x,48)}
      bar(21,23,13,10);gem(27,30);break;
    case 'lute':
      oval(30,41,span,16,3);oval(32,41,span-2,15,2);bar(28,7,8,30);
      for(let j=0;j<3;j++)bar(25,7+j*4,14,4);
      oval(32,36,6,6,0);box(24,49,16,3,1);
      for(let j=0;j<3;j++)line(30+j*2,10,30+j*2,49,4);
      break;
    case 'panel':
    case 'book':
    case 'scroll':{
      const scroll=r.form==='scroll',book=r.form==='book';
      bar(14,9,36,47);box(17,12,30,40,scroll?3:1);
      if(book){bar(13,9,7,46);box(20,52,29,2,4);bar(43,27,9,9)}
      if(scroll){
        for(const y of [8,50])bar(10,y,44,7);
        for(let j=0;j<7;j++)box(21,19+3*j,pick([13,15,18,20]),1,1);
        gem(38,42,5);
      }else{
        seal(33,30);
        for(const y of [15,43])box(22,y,22,2,3);
        for(const x of [23,43])for(const y of [19,39])dot(x,y,4);
      }
      break;
    }
  }
  // Motif, damage and mending use independent placement on occupied pixels.
  const surface=[];
  for(let i=0;i<a.length;i++)if(a[i])surface.push(i);
  if(!surface.length)throw Error('Missing relic art for '+r.form);
  const center=surface[Math.floor(surface.length/2)];
  const stamp=surface.filter(i=>i%64>=29&&i%64<=34);
  const mid=stamp[Math.floor(stamp.length/2)]??center;
  if(r.gem)gem(mid%64,mid>>6,3);
  for(let i=0;i<5;i++){
    const u=signature([-2,-1,0,1,2]);
    for(const s of [-1,1]){
      const x=mid+s*u+64*(i-2);
      if(a[x])a[x]=r.grade==='rough'?1:5;
    }
  }
  for(let i=0;i<17;i++){
    const k=pick(surface);
    if(a[k]===2||a[k]===3)a[k]=pick([2,3,4]);
  }
  const patina=stream(r.worldSeed,r.id,3398);
  const years=Math.floor(((state.night??r.created)-r.created)/days);
  for(let j=0;j<Math.min(36,Math.floor(years/2));j++){
    const i=patina(surface);
    if(a[i]>1)a[i]--;
  }
  const detail=stream(r.worldSeed,r.id,5319);
  for(let j=0;j<state.wear*14;j++)a[detail(surface)]=j%3?1:0;
  if(state.wear>=4)for(const i of surface)if(i>64*32&&i%64>26)a[i]=0;
  for(let j=0;j<Math.min(state.repairs,5);j++){
    const i=surface[Math.floor(surface.length*(.35+j*.1))];
    for(let x=-3;x<=3;x++)if(a[i+x])a[i+x]=x%2?5:4;
  }
  for(let i=0;i<4096;i++){
    ctx.fillStyle=colors[a[i]];
    ctx.fillRect(i%64,i>>6,1,1);
  }
}

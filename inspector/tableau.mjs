import { signs } from './signs.mjs';

// Night, distant ridge, haze, horizon, luminous edge.
const palettes={
  dusk:['#100d2b','#302456','#81558c','#ef907c','#ffe4b2'],
  fever:['#200e26','#492038','#a83944','#fd7941','#fff1ac'],
  frost:['#071028','#183256','#3877a0','#78c9da','#e8fffe'],
  mourning:['#0d0e25','#27284b','#555886','#bc97bf','#ffe6ea'],
  amber:['#211330','#51304a','#ac5450','#f5ad5d','#fff3bf'],
  jade:['#061226','#12384a','#297477','#82cca2','#f4f4b4']
};
const ink='#070715',tau=Math.PI*2;
const {sin,cos,round,floor,sqrt,abs}=Math;
function surface(){
  const c=document.createElement('canvas');
  c.width=256;c.height=144;
  return c;
}
function tools(c){
  function box(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function disk(x,y,r,color){
    for(let i=-r;i<=r;i++){
      const n=round(sqrt(r*r-i*i));
      box(x-n,y+i,2*n+1,1,color);
    }
  }
  function peak(x,y,w,h,color){
    for(let j=0;j<h;j++){
      const a=round(w*(1-j/h));
      box(x-a,y-j,a*2+1,1,color);
    }
  }
  function ray(x,y,u,v,color){
    const n=Math.max(1,abs(u-x),abs(v-y));
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,1,1,color);
  }
  return {box,disk,peak,ray};
}
function landscape(v,rnd,mx,fx){
  const back=surface(),front=surface(),c=back.getContext('2d');
  const [night,far,haze,sunset,glow]=palettes[v.mood];
  const {box,peak,disk}=tools(c);
  const g=c.createLinearGradient(0,0,0,92);
  for(const [i,tint] of [night,far,haze,sunset].entries())g.addColorStop(i/3,tint);
  box(0,0,256,144,g);
  for(let i=0;i<180;i++)box(rnd(256),rnd(68),1,1,glow+'66');
  for(let i=0;i<60;i++){
    const x=rnd(256),y=30+rnd(47);
    for(let j=0;j<4;j++)box(x+rnd(22),y+rnd(4),5+rnd(32),1,i%3?night+'29':glow+'26');
  }
  // An eclipsed moon behind the sign, with a stippled corona.
  const r=v.effect==='hollow'?32:22+rnd(6);
  for(let j=4;j>0;j--)disk(mx,42,r+j*4,glow+'0e');
  disk(mx,42,r,glow);
  disk(mx+1,41,r-1,v.effect==='hunger'?ink:far);
  for(let i=0;i<420;i++){
    const a=rnd(628)*.01,b=r+2+rnd(16);
    box(mx+cos(a)*b,42+sin(a)*b,1,1,glow+'55');
  }
  for(const layer of [0,1]){
    let z=0;
    const shift=rnd(100);
    for(let x=0;x<256;x++){
      z=z*.92+rnd(3)-1;
      const h=round((v.setting==='sea'?4:12)+layer*4+z+sin(x/20+shift)*5+sin(x/7+shift)*2);
      box(x,92-h,1,h,layer?far:far+'80');
    }
  }
  function fir(x,y,h,tint){
    box(x,y-h,1,h,tint);
    for(let j=1;j<=4;j++)peak(x,y-h+j*h/5,1+j*h/24,h/4,tint);
  }
  for(let i=0;i<50;i++){
    const x=rnd(256),h=6+rnd(18),y=92-h;
    if(abs(x-mx)<32||v.setting==='sea'&&i>8)continue;
    if(v.region==='Lethiriel'||v.setting==='grove'){
      fir(x,92,h*2,night);continue;
    }
    const w=2+rnd(4);
    box(x-w,y,w*2+1,h,night);
    switch(v.region){
      case 'Azhravan':disk(x,y,w,night);box(x,y-w-4,1,5,night);break;
      case 'Suyun Reach':
        for(let j=0;j<3;j++)peak(x,y-j*4,w+4-j,6,night);
        break;
      case 'Khordun Deeps':box(x-1,y-9,3,10,night);box(x-2,y-9,5,2,haze);break;
      case 'Varkesh Marches':peak(x,86,10,11,night);box(x,y-5,1,14,night);box(x,y-5,6,2,sunset);break;
      default:peak(x,y,w+1,h*.7,night);box(x,y-h+2,1,h,night);
    }
    for(let j=y+3;j<91;j+=4)if(rnd(3))box(x+rnd(w)-1,j,1,2,rnd(2)?sunset:glow);
  }
  box(0,90,256,2,night);
  // Dry ground changes the composition to a winding path, or a flight of stairs.
  const dry=v.setting!=='sea'&&v.effect!=='tide'&&(v.setting!=='vale'||v.seed%2===0);
  if(dry){
    box(0,92,256,52,night);
    for(let i=0;i<650;i++)box(rnd(256),92+rnd(52),1+rnd(4),1,far);
    for(let j=0;j<52;j++){
      const bend=v.setting==='arch'?0:sin(j*.14)*j*.65;
      const w=2+floor(j*.61);
      box(mx+bend-w,92+j,w*2,1,j%4===0?haze:far);
    }
    for(let i=0;i<50;i++){
      const x=rnd(256),y=94+rnd(28);
      if(abs(x-mx)>35)fir(x,y,3+rnd(12),ink);
    }
  }
  const f=tools(front.getContext('2d'));
  for(let x=0;x<256;x++){
    const y=round(136-21*Math.exp(-(((x-fx)/40)**2))-abs(x-128)*.09+sin(x/8)*2+rnd(3));
    f.box(x,y,1,144-y,ink);
    if(!rnd(3))f.ray(x,y,x+2,y-rnd(9),ink);
    if(!rnd(5))f.box(x,y-1,2,1,haze);
  }
  if(v.setting==='arch'){
    for(const x of [18,238]){
      f.box(x-6,0,13,144,ink);
      for(const y of [28,33,111,118])f.box(x-10,y,21,3,ink);
    }
    for(let x=0;x<256;x++)f.box(x,0,1,Math.max(0,46-sqrt(Math.max(0,110**2-(x-128)**2))*.65),ink);
  }else if(v.setting==='cavern'){
    for(let x=0;x<256;x++)f.box(x,0,1,4+rnd(8)+abs(x-128)*.13+6*sin(x),ink);
  }else if(v.setting==='grove'||v.setting==='vale'){
    for(const side of [0,1]){
      const x=side?248:8;
      f.ray(x,124,x,46,ink);
      for(let j=0;j<19;j++)f.peak(x,55+j*4,4+j*.81,21,ink);
      if(v.setting==='grove')for(let j=0;j<21;j++)f.disk(x+(side?-1:1)*rnd(80),rnd(10),8+rnd(12),ink);
    }
  }
  return {back,front,dry};
}

export function tableau(canvas,v){
  let state=v.seed;
  const rnd=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return floor(state/4294967296*n)};
  const mx=84+rnd(89),fx=mx>128?51+rnd(35):171+rnd(35);
  const {back,front,dry}=landscape(v,rnd,mx,fx);
  const plane=surface(),c=plane.getContext('2d'),out=canvas.getContext('2d');
  const {box,ray,disk,peak}=tools(c);
  const [night,far,haze,sunset,glow]=palettes[v.mood],e=v.effect;
  const dots=Array.from({length:86},()=>[rnd(256),rnd(144),rnd(7)]);
  function sign(name,x,y,size,color){
    const rows=signs[name].split(' ');
    rows.forEach((row,j)=>{
      for(let i=0;i<9;i++)if(parseInt(row,16)&(256>>i))box(x+(i-4)*size,y+(j-4)*size,size,size,color);
    });
  }
  function figure(x,y,t,color){
    peak(x,y,7,23,color);disk(x,y-21,3,color);
    box(x-3,y-21,7,6,color);box(x-5,y-15,11,5,color);
    const dir=mx>x?1:-1;
    box(x+dir*3,y-21,1,2,sunset);
    for(let j=0;j<19;j++)box(x-j*dir,y-15+sin(t*2-j*.33)*j*.12+j*.21,1,2,sunset);
  }
  return phase=>{
    const p=phase%1,t=tau*p;
    c.drawImage(back,0,0);
    for(const [x,y,a] of dots.slice(0,23)){
      if(y>54||abs(x-mx)<29)continue;
      const w=sin(t+a+x)>0.84?1:0;
      box(x-w,y,1+w*2,1,glow);box(x,y-w,1,1+w*2,glow);
    }
    const y=41+3*sin(t),x=mx+(e==='distance'?10*cos(t):0);
    if(e==='gravity'||e==='sky'||e==='distance'){
      // Islands with drifting waterfalls.
      for(const side of [-1,1]){
        const u=mx+side*64,w=24+6*sin(t+side);
        for(let i=-16;i<=16;i++){
          const h=round((17-abs(i))*.7+2*sin(i*7));
          box(u+i,w,1,h,night);
          box(u+i,w-1,1,1,sunset);
        }
        peak(u,w-2,4,13,ink);
        for(let j=0;j<28;j++){
          box(u+9+sin(j*.25+t),w+j,2,1,glow+'70');
          if((j+floor(p*24))%6===0)box(u+9,w+j,1,1,glow);
        }
      }
    }
    if(e==='threshold'||e==='hollow'){
      disk(mx,39,17,ink);box(mx-17,39,35,51,ink);
      box(mx-18,39,1,51,sunset);box(mx+18,39,1,51,sunset);
      for(let j=0;j<10;j++)box(mx-j*2,88-j*2,j*4+1,1,haze);
    }
    if(['echo','pulse','age'].includes(e)){
      for(let j=0;j<3;j++){
        const a=(p*2+j/3)%1;
        c.globalAlpha=1-a;
        for(let k=0;k<200;k++)box(mx+cos(k*.032)*(16+32*a),y+sin(k*.032)*(16+32*a),1,1,glow);
      }
      c.globalAlpha=1;
    }
    if(e==='thread'||e==='root'||e==='hands'){
      for(let j=-2;j<=2;j++)for(let i=0;i<54;i++)
        box(mx+j*i*.47+sin(t+i*.2+j)*4,y+11+i,2,1,e==='thread'?'#ff5362':sunset);
    }
    if(e==='mask'||e==='hands'||e==='age'||e==='sky'||e==='summer'){
      for(let j=0;j<6;j++){
        const a=t+j*tau/6;
        sign(({mask:'eye',hands:'hand',age:'tree',sky:'star',summer:'moth'})[e],mx+36*cos(a),42+34*sin(a),1,glow);
      }
    }
    if(e==='ink'){
      for(let j=0;j<7;j++){
        const a=j*tau/7+t;
        sign(['page','quill'][j%2],mx+31*cos(a),42+30*sin(a),1,ink);
      }
    }
    if(e==='hunger')disk(mx,y,15+round(5*cos(t)),ink);
    const size=e==='pulse'&&sin(t*4)>.6?4:3;
    for(const offset of e==='double'?[-13,13]:[0]){
      const scale=offset?2:size;
      sign(v.motifs[0],x+offset,y+2,scale,ink);
      sign(v.motifs[0],x+offset,y,scale,glow);
    }
    v.motifs.slice(1,3).forEach((m,j)=>{
      const sx=mx+(j?1:-1)*(48+6*sin(t)),sy=48+9*cos(t+j*3);
      disk(sx,sy,8,night);sign(m,sx,sy,1,sunset);
    });
    // Reflect the changing skyline one scanline at a time.
    if(!dry)for(let j=0;j<52;j++){
      box(0,92+j,256,1,night);
      const dx=round((2+j*.12)*sin(j*3+t*2)+sin(j+t*3));
      const dy=floor(j*1.6+(e==='tide'?6+6*cos(t):0));
      c.drawImage(plane,0,Math.max(0,91-dy),256,1,dx,92+j,256,1);
      box(0,92+j,256,1,j%3?night+'75':haze+'80');
      box(mx+sin(j*9+t)*(6+j*.4),92+j,2+j%7,1,glow+'aa');
    }
    c.drawImage(front,0,0);
    if(e==='thread'){
      for(let j=0;j<=100;j++){
        const a=j/100;
        box(x+(fx-x)*a,y+10+(91-y)*a+sin(a*Math.PI)*sin(a*14+t)*6,2,1,'#ff5362');
      }
    }
    if(v.companion||e==='shadow')figure(fx+19+round(5*sin(t)),119,t+1,far);
    figure(fx,116,t,ink);
    const fall=v.rain||['winter','gold','ink'].includes(e);
    for(const [u,w,a] of dots){
      const xx=u+sin(t+a)*3,yy=((w/144+(fall?p:1-p)*(1+a%2))%1)*144;
      if(e==='ink'&&a<2)box(xx,yy,1,4,ink);
      else if(e==='gold'&&a<3)box(xx,yy,2+sin(t*4+a),3,'#ffcd55');
      else if(e==='gravity'&&a<3)box(xx,yy,a+2,a+2,ink);
      else if(e==='winter')box(xx,yy,1+a%2,1,'#ffffff');
      else if(v.rain)ray(xx,yy,xx-1,yy+4,glow+'77');
      else if(e==='ash'||a<2)box(xx,yy,1,1,e==='ash'?'#ff7745':glow+'bc');
    }
    out.drawImage(plane,0,0);
  };
}

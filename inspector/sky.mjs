import { country } from './country.mjs';
// Fixed-resolution pixel scenery. No clock or engine random stream.
export function paint(canvas, seed=0, culture) {
  const bg=canvas.id==='sky';
  const w=canvas.width=bg ? Math.min(960,Math.ceil(innerWidth/2)) : 188;
  const h=canvas.height=bg ? Math.min(640,Math.ceil(innerHeight/2)) : 152;
  const c=canvas.getContext('2d');
  let n=seed^12467;
  const rand=()=> (n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
  function rect(x,y,a,b,color){
    c.fillStyle=color;
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b));
  }
  function grad(y,height,palette){
    const g=c.createLinearGradient(0,y,0,y+height);
    palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));
    rect(0,y,w,height,g);
  }
  function star(x,y){
    rect(x-3,y,7,1,'#e1ace1');rect(x,y-4,1,9,'#e1ace1');rect(x-1,y-1,3,3,'#fff2dc');
  }
  function moon(ctx,x,y,r,cut){
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      if(Math.hypot(i,j)>r || (cut && Math.hypot(i-r*.48,j+r*.17)<r*.93))continue;
      ctx.fillStyle=['#b887ab','#e9b9ba','#ffe1c1','#fff1d2'][Math.min(3,Math.floor(rand()*1.7+1.4-i/r*.65))];
      ctx.fillRect(x+i,y+j,1,1);
    }
  }
  if(!bg&&culture)return country(culture,rect,grad,moon,c,rand);
  if(bg){
    moon(document.getElementById('crescent').getContext('2d'),30,32,28,true);
    const eye=document.getElementById('seal').getContext('2d');
    eye.fillStyle='#be91cc';
    for(let a=0;a<48;a++){
      const angle=Math.PI*a/24;
      const len=18+rand()*19;
      for(let i=14;i<len;i++)
        eye.fillRect(Math.round(68+Math.cos(angle)*i*1.95),Math.round(24+Math.sin(angle)*i),1,1);
    }
    for(let x=-27;x<=27;x++){
      const r=Math.round(10*Math.cos(x/17.5));
      eye.fillStyle='#f0cce2';eye.fillRect(68+x,24-r,1,2*r);
    }
    for(let r=9;r>=4;r-=3){
      eye.fillStyle=r===6?'#9972b3':'#151027';
      eye.beginPath();eye.arc(68,24,r,0,Math.PI*2);eye.fill();
    }
    eye.fillStyle='#fff4ef';eye.fillRect(63,19,3,3);
  }
  const water=Math.floor(h*.8);
  grad(0,water,bg?['#02020a','#0b1030','#303669','#87669e','#e3a8b3']:['#0b1234','#344475','#86699c','#f5bfad']);
  for(let i=0;i<w*h/157;i++){
    const x=rand()*w,y=rand()*h*.62;
    rect(x,y,1,1,rand()<.8?'#a7bdf97a':'#ffe6d6');
    if(i%92===0)star(x,y);
  }
  if(!bg)moon(c,57,38,25,false);
  // Overlapping banks of shaded, broken-edged cloud.
  function bank(x,y,r){
    for(let i=0;i<14;i++){
      const a=x+(rand()-.5)*r*3,b=y+rand()*r*.8,s=r*(.25+rand()*.65);
      for(let j=-s;j<s;j++){
        const top=b-Math.sqrt(s*s-j*j)*.72;
        rect(a+j,top,1,b-top+3,'#474479');
        rect(a+j,top,1,rand()*s*.24,'#71639a');
        if(j<0)rect(a+j,top,1,rand()*s*.08,'#bc8fae');
      }
    }
  }
  for(let i=0;i<14;i++)bank(rand()*w,h*(.35+rand()*.37),h*.085);
  if(bg) {
    bank(w*.09,h*.26,h*.12);bank(w*.94,h*.37,h*.14);
    grad(water,h-water,['#565282','#121737','#050819']);
    for(let i=0;i<w*3;i++)rect(rand()*w,water+rand()*h*.2,1+rand()*11,1,'#ada0db38');
  } else {
    grad(water,h-water,['#c392ac','#38447b']);
    bank(4,119,38);bank(177,115,40);
  }
  const center=bg?Math.floor(w*.935):95;
  const base=bg?water-16:85;
  const radius=bg?Math.max(47,w*.09):59;
  function tower(x,y,r,t) {
    const roof=y-t;
    rect(x-r,roof,2*r,t,'#11152f');
    rect(x-r,roof,r*.65,t,'#4c4166');
    rect(x-r,roof,1,t,'#cc939f');
    for(let k=0;k<r*3;k++){
      const a=Math.floor(k*k/(9*r));
      rect(x-a,roof-r*3+k,a*2+1,1,'#090d24');
      rect(x-a,roof-r*3+k,1,1,'#81678a');
    }
    rect(x,roof-r*3-5,1,6,'#110e25');
    rect(x,roof-r*3-5,1,1,'#f8cea4');
    rect(x-r-1,roof,2*r+2,2,'#0c1026');
    for(let i=roof+4;i<y-3;i+=6)for(let j=x-r+2;j<x+r-1;j+=3){
      rect(j,i,1,rand()*3,rand()<.28?'#ffcd97':'#080a20');
    }
  }
  for(let i=0;i<30;i++){
    const x=(rand()-.5)*radius*1.6;
    tower(center+x,base,2+Math.floor(rand()*4),6+(1-Math.abs(x)/radius)*rand()*(bg?72:36));
  }
  tower(center+3,base,6,bg?76:49);
  tower(center-13,base,5,23);
  rect(center-2,base-10,6,10,'#ffe7ba');
  for(let x=-radius;x<radius;x++){
    const depth=1-Math.abs(x)/radius;
    const y=base+Math.floor(rand()*4-depth*3);
    const len=bg?water-y:depth*(20+rand()*29);
    rect(center+x,y,1,len,'#0b0e27');
    rect(center+x,y,1,rand()*len*.6,'#292747');
    if(rand()<.4)rect(center+x,y,1,rand()*3,'#8e6e98');
  }
  if(bg) {
    for(let i=0;i<120;i++)rect(center+(rand()-.5)*25,water+rand()*h*.2,rand()*7,1,'#ffc4c458');
  } else {
    for(let x=-3;x<=3;x++)rect(center+x,base+1,1,70,'#abc5fa60');
  }
  for(let i=0;i<w*h*.12;i++)rect(rand()*w,rand()*h,rand()*3,1,rand()<.5?'#b4ceff18':'#09061f33');
}

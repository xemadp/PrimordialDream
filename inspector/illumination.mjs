import { stream } from '../engine/world.mjs';
import { hues } from '../engine/traditions.mjs';

const inks=['#e8e1c4','#ef8547','#f7eedf','#aba4b5','#8af1dc','#8278af','#ede5cd','#ffce63','#ffa348','#a4afc4','#ead78d','#f6c0dc','#77d1ea','#ffc86b','#c1ccdf','#62e0b3','#9e8881','#f86b64','#ff947e','#f9e5bc'];
const counts=['two','three','four','five','six','seven','eight'];
export function illuminate(canvas,seed,f){
  canvas.width=canvas.height=96;
  canvas.setAttribute('aria-label',f.shape+' with '+f.mark);
  const c=canvas.getContext('2d');
  const hash=s=>[...s].reduce((n,a)=>Math.imul(n,31)+a.charCodeAt(0)|0,0);
  const draw=stream(seed,hash(f.key),hash(f.skin));
  const palette=['#100d1c','#392440','#725068',inks[hues.indexOf(f.ink)],inks[hues.indexOf(f.pigment)],'#fff0cc'];
  function dot(x,y,i){
    c.fillStyle=palette[i];c.fillRect(Math.round(x),Math.round(y),1,1);
  }
  function line(x,y,a,b,i){
    const steps=Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b)))||1;
    for(let n=0;n<=steps;n++)dot(x+(a-x)*n/steps,y+(b-y)*n/steps,i);
  }
  function oval(x,y,w,h,i){
    for(let j=-h;j<=h;j++){
      const r=Math.round(w*Math.sqrt(1-j*j/(h*h)));
      line(x-r,y+j,x+r,y+j,i);
    }
  }
  c.fillStyle=palette[0];c.fillRect(0,0,96,96);
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48;
    dot(48+40*Math.cos(a),47+40*Math.sin(a),2);
    if(i%8===0)dot(48+42*Math.cos(a),47+42*Math.sin(a),4);
  }
  for(const x of [4,91])for(const y of [4,91]){
    line(x-3,y,x+3,y,3);line(x,y-3,x,y+3,3);dot(x,y,5);
  }
  const bird=['heron','owl','kite','eider'].includes(f.body);
  const wing=bird||['ray','moth','locust'].includes(f.body);
  const crawler=['spider','mantis','crab'].includes(f.body);
  const coil=['serpent','adder'].includes(f.body);
  const upright=['pilgrim','widow'].includes(f.body);
  const x=upright?48:draw([24,26,29,32]),y=upright?26:bird?30:draw([34,39,44]);
  const height=draw([8,10,12,14]),length=upright?9:draw([16,19,21]);
  const surface=draw([3,5,7,9]);
  function flesh(a,b,w,h){
    oval(a,b,w+1,h+1,0);oval(a,b,w,h,3);oval(a,b+1,w-1,h-1,1);
    for(let j=-h+2;j<h;j++)for(let i=-w+2;i<w-1;i++)
      if(i*i/(w*w)+j*j/(h*h)<.83&&(i+j*2)%surface===0)dot(a+i,b+j,j<0?3:2);
  }
  if(wing)for(let k=0;k<14;k++){
    const end=64+k*2,top=12+Math.floor(k*k/5);
    line(48,54,end,top,3);line(end,top,47,45,2);
    dot(end,top,5);
  }
  if(coil){
    for(let i=0;i<33;i++)flesh(85-i*1.6,64+Math.sin(i*.27)*11,3+Math.floor(i/7),4+Math.floor(i/8));
  }else{
    const legs=crawler?8:wing||upright?2:4;
    for(let k=0;k<legs;k++){
      const foot=legs===2?40+k*15:12+Math.floor(70*k/(legs-1));
      const hip=49+(foot-47)*.44;
      const knee=foot+draw([-7,-3,3,7]),bend=crawler?draw([39,46,49]):draw([64,68,72]);
      for(let j=0;j<3;j++){
        line(hip+j,53,knee+j,bend,j?1:3);line(knee+j,bend,foot+j,80,j?1:3);
      }
      line(foot,80,foot-4,82,4);
    }
    if(!wing&&!upright)for(let j=0;j<4;j++)
      for(let i=0;i<24;i++)dot(61+i,53+j-16*Math.sin(i/13),j?2:3);
    flesh(49,52,length,upright?21:height);
  }
  for(let i=0;i<=12;i++)flesh(46+(x-46)*i/12,51+(y-51)*i/12,6,6);
  if(['stag','goat','horse','fox','wolf','hound'].includes(f.body)){
    for(const side of [-1,1]){
      const tip=x+side*(f.body==='fox'?12:8);
      for(let j=0;j<5;j++)line(x+side*5+j-2,y-5,tip,y-15,j===0?3:2);
      if(f.body==='stag'||f.body==='goat'){
        line(tip,y-14,tip+side*4,y-22,5);
        if(f.body==='stag')line(tip+side*2,y-18,tip+side*7,y-20,5);
      }
    }
  }
  const n=counts.indexOf(f.count)+2;
  for(let i=0;i<n;i++){
    const a=i/(n-1),base=32+a*34,top=base+(a-.5)*27;
    const h=draw([10,14,18,22,26]);
    const mid=base+draw([-5,-2,2,5]);
    line(base,45,mid,h+10,4);line(mid,h+10,top,h,4);
    if(f.crown==='antlers')line(mid,h+10,mid+5,h+2,4);
    if(['wings','plumes','horns'].includes(f.crown))line(base+3,44,top,h,4);
    oval(top,h,1,1,5);
  }
  if(bird)for(let i=-2;i<=2;i++)line(x-6,y+i,7,y+6,4);
  else if(!upright&&!crawler)flesh(x-7,y+4,7,4);
  flesh(x,y,10,9);
  for(let i=0;i<f.eyes;i++){
    const a=x-5+i%3*5,b=y-3+Math.floor(i/3)*5;
    oval(a,b,2,2,0);oval(a,b,1,1,5);dot(a,b,4);
  }
  for(let i=12;i<85;i++)if(draw([true,true,false]))dot(i,84+draw([0,0,1,2]),2);
}

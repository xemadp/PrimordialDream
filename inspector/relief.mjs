import { stream } from '../engine/world.mjs';

// Atlas units are half the SVG viewBox scale. Stagger towns inside each realm.
const anchors=[
  [51,62],[115,39],[37,110],[101,95],
  [185,55],[248,31],[164,118],[224,92],
  [305,67],[371,48],[292,119],[403,99],
  [76,155],[136,178],[113,224],[175,215],
  [201,151],[270,169],[237,235],[304,212],
  [333,147],[390,167],[355,222],[411,210]
];
const width=450,height=270;
const land=['#664034','#354966','#69384d','#244a45','#625032','#473662'];
const ridge=['     w    ','    wwX   ','   wwxX   ','  wx  XX  ',' xx  xXXX ','x   xXXXXX'];
const pine=['  x  ',' xxx ','  x  ','xxxxx','  X  '];

export function relief(world, colors){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  const pick=stream(world.worldSeed,0,23453);
  const jitter=()=>pick([-4,-2,0,2,4]);
  const west=pick([true,false]);
  const north=pick([true,false]);
  const points=anchors.map(([x,y])=>({
    x:(west?width-x:x)+jitter(),
    y:(north?height-y:y)+jitter(),
    radius:pick([23,28,34,41])
  }));
  const phase=pick([1,2,3,4,5,6]);
  const pixels=new Int8Array(width*height).fill(-1);
  const distance=new Float32Array(pixels.length).fill(Infinity);
  // Overlapping catchments form land. Narrow passes support the real road network.
  function hill(cx,cy,radius,realm){
    for(let y=Math.max(0,cy-radius);y<Math.min(height,cy+radius);y++){
      for(let x=Math.max(0,cx-radius);x<Math.min(width,cx+radius);x++){
        const d=((cx-x)**2+(cy-y)**2)/(radius*radius);
        const i=y*width+x;
        if(d<distance[i]){distance[i]=d;pixels[i]=realm;}
      }
    }
  }
  points.forEach(({x,y,radius},i)=>hill(x,y,radius,world.towns[i].realm));
  for(const {a,b} of world.roads){
    const from=points[a],to=points[b];
    const radius=pick([14,17,21,28]);
    for(let n=1;n<10;n++){
      hill(Math.round(from.x+(to.x-from.x)*n/10),Math.round(from.y+(to.y-from.y)*n/10),
        radius,world.towns[n<5?a:b].realm);
    }
  }
  const terrain=new Int8Array(pixels.length).fill(-1);
  function dot(x,y,color,w=1){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,1);
  }
  ctx.fillStyle='#0c152c';
  ctx.fillRect(0,0,width,height);
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
      const u=Math.round(x+5*Math.sin(y*.13+phase)+3*Math.cos(.32*y+x*.13)+jitter()/3);
      const v=Math.round(y+5*Math.cos(x*.12+phase)+3*Math.sin(.28*x-y*.15)+jitter()/3);
      if(u<0||u>=width||v<0||v>=height)continue;
      const i=v*width+u;
      const edge=Math.min(x,width-x,y,height-y);
      const d=Math.max(distance[i],(21-edge)/12+jitter()*.04);
      if(d>1){
        if(d<1.17)dot(x,y,'#27536a');
        else if(y%5===0 && (x+y*17)%47===0)dot(x,y,'#234060',4);
        continue;
      }
      const id=pixels[i];
      terrain[y*width+x]=id;
      dot(x,y,d>.89?'#d2ad89':land[id]);
      if(jitter()===0)dot(x,y,colors[id]+'23');
    }
  }
  function stamp(x,y,glyph){
    glyph.forEach((line,j)=>[...line].forEach((value,k)=>{
      if(value!==' ')dot(x+k,y+j,value==='w'?'#f5debb':value==='X'?'#151428':'#bfa67d');
    }));
  }
  // Mountain ranges follow divides. Streams run from a divide to the first coast.
  for(let y=10;y<height-10;y+=7){
    for(let x=10;x<width-10;x+=10){
      const i=y*width+x,id=terrain[i];
      if(id<0||terrain[i+5*width+9]<0)continue;
      const border=terrain[i+9]!==id||terrain[i+5*width]!==id;
      const type=world.realms[id].terrain;
      if((border && jitter()!==0) || (type==='iron mountains'&&jitter()===0))stamp(x,y,ridge);
      else if(type==='old forest'&&jitter()>=0)stamp(x,y,pine);
    }
  }
  for(const [a,b,direction] of [[1,4,-1],[3,6,1],[7,10,-1],[13,16,1],[17,20,1],[10,20,1]]){
    const dir=north?-direction:direction;
    const start=Math.round((points[a].x+points[b].x)/2);
    const top=Math.round((points[a].y+points[b].y)/2);
    stamp(start-5,top-5,ridge);
    let x=start;
    for(let y=top;terrain[y*width+x]>=0;y+=dir){
      const next=x+pick([-1,0,1])+Math.round(Math.sin(y*.19+phase));
      dot(Math.min(x,next),y,'#71c9ef',Math.abs(next-x)+1);
      x=next;
    }
  }
  return {canvas,points};
}

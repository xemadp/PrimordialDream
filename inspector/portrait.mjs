import { stream } from '../engine/world.mjs';

// Scanline fills keep diagonal cuts sharp and the palette strictly three inks.
export function portrait(canvas,person) {
  const pick=stream(person.worldSeed??0,person.personSeed,9183);
  const black='#000', white='#fff', shade='#b68bca';
  canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');
  if(pick([true,false])) {ctx.translate(32,0);ctx.scale(-1,1);}
  function block(color,x,y,w=1,h=1){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function shape(color,...points){
    for(let y=0;y<32;y++){
      const crossings=[];
      let [a,b]=points.at(-1);
      for(const [x1,y1] of points){
        if((b>y)!==(y1>y)) crossings.push(Math.round(a+(x1-a)*(y-b)/(y1-b)));
        a=x1;b=y1;
      }
      crossings.sort((l,r)=>l-r);
      for(let i=0;i<crossings.length;i+=2) block(color,crossings[i],y,crossings[i+1]-crossings[i]);
    }
  }
  const chin=pick([1,3,5]), eye=pick([13,14,15]), nose=pick([16,17,18]);
  const beard=person.race==='dwarf'||pick([false,false,false,true]);
  const ear=person.race==='elf'?8:15;
  block(black,0,0,32,32);
  shape(shade,[1,32],[11,26],[20,25],[31,32]);
  shape(black,[7,32],[13,26],[21,26],[26,32]);
  shape(shade,[1,ear],[8,16],[7,22],[4,20]);
  shape(white,[31,ear],[24,17],[25,21],[28,19]);
  shape(shade,[5,6],[17,2],[26,7],[25,22],[18+chin,29],[15-chin,29],[6,22]);
  shape(white,[12,6],[24,6],[25,16],[22,19],[24,20],[18+chin,27],[15,28],[11,24],[13,19],[9,17]);
  const hair=pick([0,1,2,3,4]);
  if(hair===0) shape(black,[4,3],[21,2],[7,16],[5,20]);
  if(hair===1) shape(black,[3,4],[25,2],[28,14],[21,7],[19,12],[18,6],[8,9],[7,17]);
  if(hair===2) shape(black,[4,4],[29,3],[28,14],[23,11],[15,7],[6,13]);
  if(hair===3) shape(black,[3,4],[28,3],[25,9],[21,7],[17,10],[14,7],[9,11],[8,8],[5,17]);
  if(hair!==4){
    const peak=pick([10,16,22]);
    shape(shade,[2,10],[peak,0],[27,4],[peak,3],[7,8]);
    shape(white,[8,6],[peak,1],[peak+3,2]);
    block(shade,4,10,1,5);
  }
  const slope=pick([-2,0,2]);
  for(const x of [7,18]){
    const tilt=x===7?slope:-slope;
    shape(black,[x,eye-3],[x+7,eye-3+tilt],[x+7,eye-1+tilt],[x,eye-1]);
    block(black,x,eye,6,2);
    block(white,x+1,eye+1,4,1);
    block(black,x+3,eye,2,2);
    if(person.age>45) block(black,x+1,eye+3,3);
  }
  shape(black,[15,eye-1],[nose,19],[13,20],[15,18]);
  block(black,18,19,2);
  if(beard){
    shape(black,[6,19],[12,24],[13,21],[20,21],[23,24],[25,20],[23,27],[16,32],[8,28]);
    for(let x=10;x<23;x+=3) block(shade,x,26,1,pick([1,2,3]));
  }
  block(beard?white:black,13,23,pick([5,6,7]));
  block(black,14,25,3);
  if(person.race==='orc') for(const x of [12,19]) block(white,x,21,1,3);
  if(pick([true,false]))block(white,4,21,1,3);
}

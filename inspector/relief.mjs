import { stream } from '../engine/world.mjs';

const symbols = {
  'iron mountains':['   x   ','  xXx  ',' xxXXx ','x  XXXx'],
  'old forest':['  x  ',' xxx ','  x  ','xxxxx','  X  '],
  'river delta':[' xx  x','x  xx '],
  'salt escarpment':[' xxx  ','x   xx','  X  X'],
  'steppe':['x x x',' xxx '],
  'chalk downs':['  xx  ',' x  x ','x    x']
};

export function relief(world, colors){
  const canvas=document.createElement('canvas');
  canvas.width=360;
  canvas.height=190;
  const ctx=canvas.getContext('2d');
  const pick=stream(world.worldSeed,0,23453);
  const phase=pick([1,2,3,4,5,6]);
  const land=['#523646','#253951','#51293f','#204044','#4a4031','#382b52'];
  const draw=(x,y,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(x,y,1,1);
  };
  ctx.fillStyle='#101429';
  ctx.fillRect(0,0,360,190);
  for(let y=0;y<190;y++){
    for(let x=0;x<360;x++){
      const u=x+6*Math.sin(y*.12+phase)+3*Math.cos(.3*y+x*.13);
      const v=y+7*Math.cos(x*.09+phase)+3*Math.sin(.23*x-y*.15);
      const edge=Math.min(u,360-u,v,190-v)-pick([0,1,2]);
      if(edge<10){
        if(edge>8 || (y%4===0 && (x+y)%23<4)) draw(x,y,'#486281');
        continue;
      }
      const id=Math.floor(u/120)+3*Math.floor(v/95);
      const border=u%120<1 || v%95<1;
      draw(x,y,edge<12?'#c29886':border?'#100e20':land[id]);
      if(!border && pick([0,1,2,3,4,5,6,7])===0) draw(x,y,colors[id]+'19');
    }
  }
  for(const realm of world.realms){
    const glyph=symbols[realm.terrain];
    for(let i=0;i<36;i++){
      const x=realm.id%3*120+15+pick([0,13,26,39,52,65,78,87])+pick([0,2,4]);
      const y=Math.floor(realm.id/3)*95+14+pick([0,8,16,24,32,40,48,56,64]);
      glyph.forEach((line,j)=>[...line].forEach((value,k)=>{
        if(value!==' ')draw(x+k,y+j,value==='X'?'#100e20':colors[realm.id]+'74');
      }));
    }
  }
  return canvas;
}

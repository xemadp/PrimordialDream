const skies={
  Azhravan:['#220f33','#854465','#ffc168','#603554'],
  'Suyun Reach':['#102142','#365584','#a9dbc9','#215574'],
  Wychmere:['#121636','#49427a','#f7a999','#574374'],
  'Khordun Deeps':['#170f2a','#632947','#fa7641','#542540'],
  'Varkesh Marches':['#220f29','#813a52','#e8a96e','#924353'],
  Lethiriel:['#0c1631','#24516b','#b0d69e','#23465a']
};
export function country(culture,rect,grad,moon,c,rand){
  const [ink,far,light,middle]=skies[culture];
  const dark='#080c1e';
  grad(0,152,[ink,far,light,middle]);
  for(let i=0;i<140;i++)rect(rand()*188,rand()*65,1,1,light);
  moon(c,34+rand()*120,28+rand()*14,14+Math.floor(rand()*10),false);
  for(let i=0;i<16;i++)rect(rand()*170,39+rand()*43,rand()*47,1+rand()*2,'#ffd3cf48');
  function peak(x,y,r,h,color){
    for(let i=0;i<h;i++){
      const span=Math.floor(i*r/h);
      rect(x-span,y-h+i,span*2+1,1,color);
      rect(x-span,y-h+i,1,1,light);
    }
  }
  for(let layer=0;layer<2;layer++){
    const color=layer?middle:far;
    for(let x=-15;x<218;x+=20){
      peak(x,110,35,(culture==='Khordun Deeps'?60:22)+rand()*36,color);
    }
  }
  function wall(x,y,w,h){
    rect(x,y,w,h,ink);
    rect(x,y,2,h,middle);
    for(let i=3;i<w-1;i+=4)for(let j=3;j<h-3;j+=6)
      rect(x+i,y+j,1,3,rand()<.4?light:dark);
  }
  rect(0,103,188,49,ink);
  for(let i=0;i<26;i++){
    const x=rand()*188,h=3+rand()*13;
    wall(x,104-h,8+rand()*13,h);
  }
  if(culture==='Azhravan'){
    for(const x of [19,47,133,164]){
      wall(x,44,7,60);
      rect(x-2,51,11,3,ink);
      peak(x+3,44,5,11,ink);
    }
    for(const [x,r] of [[70,15],[115,15],[94,24]]){
      wall(x-r,75,r*2,30);
      for(let y=0;y<r;y++){
        const w=Math.round(Math.sqrt(r*r-y*y));
        rect(x-w,75-y,w*2,1,ink);
        rect(x-w,75-y,2,1,light);
      }
      rect(x,39,1,18,ink);
    }
  }else if(culture==='Suyun Reach'){
    for(const [x,levels] of [[40,3],[95,6],[150,4]]){
      for(let j=0;j<levels;j++){
        const y=94-j*11,r=21-j*2;
        wall(x-r+6,y,r*2-12,11);
        peak(x,y,r,8,ink);
        for(let k=0;k<6;k++)rect(x-r-k,y-k/2,2*r+2*k,1,ink);
      }
      rect(x,89-levels*11,1,15,ink);
    }
  }else if(culture==='Varkesh Marches'){
    for(let x=10;x<189;x+=24){
      const h=12+rand()*14;
      peak(x,106,20,h,ink);
      rect(x,97-h,1,18,dark);
    }
    for(const x of [23,73,125,158]){
      const y=31+rand()*32;
      rect(x,y,2,108-y,dark);
      for(let i=0;i<24;i++)rect(x+i,y+Math.sin(i/5)*3,1,16-i/2,i%8?'#451829':light);
    }
  }else if(culture==='Khordun Deeps'){
    for(let i=0;i<8;i++){
      const x=rand()*173,y=37+rand()*39;
      wall(x,y,10,109-y);
      rect(x-1,y,12,2,light);
      for(let k=0;k<22;k++)rect(x+rand()*11+k/3,y-rand()*k,1,1,light);
    }
    for(const x of [34,93,142]){
      for(let i=0;i<360;i+=2){
        const a=i*Math.PI/180,r=i%20?19:22;
        rect(x+Math.cos(a)*r,89+Math.sin(a)*r,3,3,dark);
        if(i%30===0)for(let k=0;k<21;k++)rect(x+Math.cos(a)*k,89+Math.sin(a)*k,2,2,dark);
      }
    }
  }else if(culture==='Lethiriel'){
    for(const x of [15,52,124,170]){
      const y=19+rand()*29;
      for(let i=0;i<100;i++)rect(x+Math.sin(i/13)*3,y+i,5+i/20,1,ink);
      for(let i=0;i<170;i++){
        const angle=rand()*6.28,r=rand()*34;
        rect(x+Math.cos(angle)*r,y+Math.sin(angle)*r*.62,6,5,rand()<.15?middle:ink);
      }
      for(let i=0;i<7;i++){
        const u=x+rand()*42-21;
        rect(u,y,1,31,ink);rect(u,y+30,2,4,light);
      }
    }
    for(let i=0;i<188;i++)rect(i,69+Math.sin(i/23)*10,1,4,dark);
  }else{
    for(const x of [44,61,89,116,137]){
      const y=x===89?43:53+rand()*23;
      wall(x,y,15,108-y);
      peak(x+7,y,10,27,ink);
      rect(x+7,y-32,1,8,dark);rect(x+5,y-30,5,1,dark);
    }
  }
  grad(110,42,[middle,ink,dark]);
  for(let i=0;i<490;i++)rect(rand()*188,110+rand()*42,rand()*9,1,rand()<.18?light+'80':dark+'80');
  for(let x=0;x<188;x++){
    const h=(Math.abs(x-94)/94)**3*29+rand()*4;
    rect(x,152-h,1,h,dark);
  }
}

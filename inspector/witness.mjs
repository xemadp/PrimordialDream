import { visions } from '../engine/vision.mjs';
import { tableau } from './tableau.mjs';

const get=id=>document.getElementById(id);
const dialog=get('vision'),canvas=get('apparition'),motion=get('motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let frames=[],index,draw,paused,elapsed,last,request;

function tick(now){
  if(!dialog.open||paused||document.hidden)return;
  if(now-last>=1000/16){
    elapsed=(elapsed+now-last)%12000;
    last=now;
    draw(elapsed/12000);
  }
  request=requestAnimationFrame(tick);
}
function schedule(){
  cancelAnimationFrame(request);
  motion.textContent=paused?'Play':'Pause';
  last=performance.now();
  if(dialog.open&&!paused&&!document.hidden)request=requestAnimationFrame(tick);
}
function select(n){
  index=(n+frames.length)%frames.length;
  const frame=frames[index];
  get('visionTitle').textContent=index?'Passage '+index+' / '+(frames.length-1):'Whole dream';
  get('passages').value=index;
  get('passages').setAttribute('aria-valuetext',get('visionTitle').textContent);
  get('passage').textContent=frame.text??'';
  canvas.setAttribute('aria-label',[frame.region,frame.setting,frame.mood,frame.motifs.slice(0,3).join(', '),frame.effect].filter(Boolean).join(' · '));
  draw=tableau(canvas,frame);
  elapsed=0;
  draw(0);
  schedule();
}
export function witness(d,text){
  frames=visions(d,text);
  if(!frames.length)return;
  paused=reduced.matches;
  get('passages').max=frames.length-1;
  dialog.showModal();
  select(0);
}
get('passages').oninput=e=>select(e.target.valueAsNumber);
get('earlier').onclick=()=>select(index-1);
get('later').onclick=()=>select(index+1);
get('entire').onclick=()=>select(0);
get('dismiss').onclick=()=>dialog.close();
motion.onclick=()=>{paused=!paused;schedule()};
dialog.onkeydown=e=>{
  if(e.target===get('passages'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    select(index+(e.key==='ArrowRight'?1:-1));
  }
};
dialog.onclose=()=>{
  if(dialog.open)return;
  cancelAnimationFrame(request);
  frames=[];draw=null;
};
document.addEventListener('visibilitychange',()=>{if(dialog.open)schedule()});
reduced.addEventListener('change',()=>{if(dialog.open&&reduced.matches){paused=true;schedule()}});

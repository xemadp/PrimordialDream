import { today, earliest, geography, horizon } from '../engine/ages.mjs';
import { replaySession } from '../engine/replay.mjs';

// Results are read-only and scoped to this page/version. A small reading
// never retains a full world. Keep only the latest archive and two maps.
const limits={kin:8,collection:1,reading:8,history:8,map:2,records:1};
const caches=Object.fromEntries(Object.keys(limits).map(k=>[k,new Map()]));
let active;
let worker,local,pending;
function run(request,job){
  if(!worker&&!local){
    try{worker=new Worker(new URL('./replay-worker.mjs',import.meta.url),{type:'module'})}
    catch{local=replaySession()}
  }
  return new Promise((resolve,reject)=>{
    const fallback=()=>setTimeout(()=>{
      if(pending!==job)return;
      try{resolve(structuredClone(local(request)))}
      catch(e){reject(e)}
    },0);
    if(local)return fallback();
    worker.onmessage=({data})=>data.error?reject(new Error(data.error)):resolve(data);
    worker.onerror=e=>{
      if(pending!==job)return;
      e.preventDefault();
      worker.terminate();
      worker=null;
      local=replaySession();
      fallback();
    };
    worker.postMessage(request);
  });
}

// A single versioned reading survives reloads. Storage denial or expiry is
// a cache miss. Never write archive pages or overwrite the reader's journal.
const bookmark='primordial-reading-12.2-r1';
function restored(key){
  try{
    const entry=JSON.parse(localStorage.getItem(bookmark));
    if(entry?.key===key&&entry.data?.reader&&entry.data.night>=earliest(today(Date.now())))return entry.data;
    if(entry)localStorage.removeItem(bookmark);
  }catch{}
}
const status=document.getElementById('replaying');
export function cancelReplay(){
  if(!pending)return;
  worker?.terminate();
  worker=null;
  pending.cancel();
  pending=null;
  status.close();
}
function stop(event){
  event.preventDefault();
  cancelReplay();
  status.dispatchEvent(new Event('stopped'));
}
status.oncancel=stop;
document.getElementById('stopReplay').onclick=stop;

export async function load(request){
  cancelReplay();
  if(geography(request.seed)){
    const present=today(Date.now());
    if(request.night<earliest(present)||request.night>present+horizon){
      document.getElementById('error').textContent='Lost History · This date is outside the accessible millennium. Saved prose remains in the Journal.';
      return null;
    }
    request={...request,present};
  }
  if(active!==request.seed){
    active=request.seed;
    for(const c of Object.values(caches))c.clear();
  }
  const view=request.view??'reading';
  const cache=caches[view];
  const key=view==='reading'?[request.seed,request.night,request.id??'selected'].join(':'):JSON.stringify(request);
  if(cache.has(key))return cache.get(key);
  if(view==='reading'&&request.present!==undefined&&request.id!==undefined){
    const saved=restored(key);
    if(saved)return saved;
  }
  let cancel;
  const cancelled=new Promise(resolve=>{cancel=()=>resolve(null)});
  const job=pending={cancel};
  status.showModal();
  try{
    const reply=await Promise.race([run(request,job),cancelled]);
    if(!reply||pending!==job)return null;
    // A follow request may substitute a living relative for a deceased reader.
    if(view==='reading'&&request.id!==undefined&&reply.data.reader?.personSeed!==request.id)return reply.data;
    if(view==='reading'&&request.present!==undefined&&request.id!==undefined){
      try{localStorage.setItem(bookmark,JSON.stringify({key,data:reply.data}))}catch{}
    }
    cache.set(key,reply.data);
    if(cache.size>limits[view])cache.delete(cache.keys().next().value);
    return reply.data;
  }catch(error){
    document.getElementById('error').textContent='Replay failed. '+error.message;
    return null;
  }finally{
    if(pending===job){pending=null;status.close()}
  }
}

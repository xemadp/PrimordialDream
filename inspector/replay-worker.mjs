import { replaySession } from '../engine/replay.mjs';

const replay=replaySession();
self.onmessage=({data})=>{
  try{self.postMessage(replay(data))}
  catch(error){self.postMessage({error:error.message})}
};

import { year, stream } from './world.mjs';

export const days=360;
export const epoch=Date.UTC(2026,10,1);
export const interval=1800000;
export const currentNight=ms=>Math.max(0,Math.floor((ms-epoch)/interval));
export const months=['Thaw','Grafting','Hares','Milk','Roses','Long Sun','Reaping','Threshing','Cinders','Crows','First Ice','Deep Snow'];
export function dateOf(night){
  return (night%30+1)+' '+months[Math.floor(night/30)%12]+' · '+(year+Math.floor(night/days));
}
export function selected(world){
  const adults=world.people.filter(p=>p && !p.death && p.age>=18);
  const draw=stream(world.worldSeed,world.night,514);
  const recent=adults.filter(p=>p.log.some(e=>world.night-e.night<days));
  return draw(recent.length && draw([true,false])?recent:adults).personSeed;
}

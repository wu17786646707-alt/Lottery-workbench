import {pathsFor,consecutive,patternNames} from './chart-patterns.js';
import {GAMES} from './core.js';

const asc=(a,b)=>a-b;
const sorted=ns=>[...ns].sort(asc);
export const samePair=(a,b)=>a.length===b.length&&a.every(n=>b.includes(n));
export const countHits=(pick,actual)=>pick.filter(n=>actual.includes(n)).length;

// Work only inside the published-size compound pool, in the base rule's rank order.
export function rearTrack(past,game,rankedPool){
  const dlt=game==='dlt',max=GAMES[game].extraMax,previous=sorted(past[0].extra);
  const pool=new Set(rankedPool),singles=new Set(),pairs=[],paths=[];
  const record=(path,kind,step,gap)=>{
    if(!path.ends.every(n=>pool.has(n)))return;
    if(path.ends.length===2)pairs.push(path.ends);
    else singles.add(path.ends[0]);
    paths.push({...path,kind,step,gap});
  };
  const kinds=dlt?['line','turn','v','inverted']:['line','turn'];
  for(const kind of kinds){
    for(const gap of [1,2])for(const step of [1,2]){
      for(const p of pathsFor(past,'extra',max,kind,step,gap))record(p,kind,step,gap);
    }
  }
  if(dlt&&consecutive(past,2)){
    const before=sorted(past[1].extra),delta=previous[0]-before[0];
    if([1,2].includes(Math.abs(delta))&&previous[1]-before[1]===delta){
      const ends=previous.map(n=>n+delta);
      if(ends.every(n=>pool.has(n))){
        pairs.push(ends);
        paths.push({kind:'parallel',step:Math.abs(delta),gap:1,ends,
          arms:ends.map((n,i)=>[[before[i],-2],[previous[i],-1],[n,0]])});
      }
    }
  }
  const choices=dlt?[[0,1],[0,2],[1,2]].map(ids=>ids.map(i=>rankedPool[i])):rankedPool.map(n=>[n]);
  const alternatives=choices.map(nums=>({nums:sorted(nums),pair:pairs.some(p=>samePair(nums,p)),marks:nums.filter(n=>singles.has(n)).length}));
  // Iteration order preserves the published ranking on ties.
  const best=alternatives.reduce((a,b)=>Number(b.pair)>Number(a.pair)||(b.pair===a.pair&&b.marks>a.marks)?b:a);
  const base=alternatives[0].nums,repeat=dlt&&samePair(base,previous);
  return {previous,rankedPool:[...rankedPool],alternatives,paths,pick:best.nums,repeat,
    avoid:repeat?sorted([rankedPool[0],rankedPool[2]]):base};
}
export const trackNames={...patternNames,parallel:'双号同向平移'};
export const trackRule='斜连和折返均检查步长1、2格，时点可逐期或隔一期。大乐透另查V型中点、倒V的双端，以及近两期大小号同时平移1或2格后再走一步。只比较同一复式池内的完整单式。优先有整对轨迹的组合，其次取有单号轨迹的号码较多者；并列沿用原排名。';

import {rearTrack} from './rear-track.js';
import {formalFacts,eligible} from './unified-rule.js';
import {officialExclusions} from './engine.js';

const ascending=(a,b)=>a-b;
export function officialRear(rows,game,exclusions=officialExclusions(rows,game),shapes){
  const ssq=game==='ssq';
  const all=formalFacts(rows,ssq?16:12,'extra',ssq?[.55,.45]:[.35,.65],shapes);
  const ranked=eligible(all,exclusions.extra);
  return {all, stages:[6,4,ssq?2:3,ssq?1:2].map(k=>ranked.slice(0,k).map(f=>f.n).sort(ascending))};
}
export const rearNames={track:'池内走势',avoid:'整对重复时换第三名',official:'工作台现行单式',hot10:'近10期追热',hot30:'近30期追热',gap:'最长遗漏',repeat:'上期原号',neighbor:'上期邻号',balanced:'一大一小且一奇一偶'};
function pairs(numbers){
  return numbers.flatMap((a,i)=>numbers.slice(i+1).map(b=>[a,b]));
}
const balanced=([a,b])=>a<=6 && b>=7 && (a+b)%2===1;
function rankedPairs(numbers,freq){
  const score=p=>p.reduce((sum,n)=>sum+freq.get(n),0);
  return pairs([...numbers].sort(ascending)).sort((a,b)=>score(b)-score(a)||a[0]-b[0]||a[1]-b[1]);
}
export function rearStudy(rows,game) {
  const {all,stages}=officialRear(rows,game),k=game==='ssq'?1:2;
  const pick=(key,count=k,facts=all)=>[...facts].sort((a,b)=>b[key]-a[key]||a.n-b.n).slice(0,count).map(f=>f.n).sort(ascending);
  const prev=rows[0].extra;
  const picks={official:stages[3],hot10:pick('ten'),hot30:pick('thirty'),gap:pick('miss'),
    repeat:[...prev].sort(ascending),neighbor:pick('thirty',k,all.filter(f=>prev.some(n=>Math.abs(n-f.n)===1)))};
  const pool=stages[2];
  const inside={official:stages[3],hot30:pick('thirty',k,all.filter(f=>pool.includes(f.n)))};
  if(game==='dlt'){
    const freq=new Map(all.map(f=>[f.n,f.thirty]));
    picks.balanced=rankedPairs(all.map(f=>f.n),freq).find(balanced);
    const within=rankedPairs(pool,freq);
    inside.balanced=within.find(balanced)??within[0];
  }
  const trial=rearTrack(rows,game,all.map(f=>f.n).filter(n=>pool.includes(n)));
  inside.track=trial.pick;
  if(game==='dlt')inside.avoid=trial.avoid;
  return {stages,picks,inside,trial};
}

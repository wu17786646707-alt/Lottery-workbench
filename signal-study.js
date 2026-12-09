import {GAMES} from './core.js';
import {rankFacts} from './unified-rule.js';
import {consecutive,pathsFor} from './chart-patterns.js';

// past is newest first and ends strictly before the target. Score is never used here.
export function independentRanks(past,game,part,window=30,actual=null) {
  if (!consecutive(past,30,actual)) return null;
  const cfg=GAMES[game],max=cfg[part+'Max'],count=cfg[part+'Count'];
  const facts=rankFacts(past,max,part,[1,0]).map(f=>({
    n:f.n,ten:f.ten,thirty:f.thirty,previous:f.ten-f.change,change:f.change,
    miss:f.miss,missLower:f.miss===past.length,trendRank:f.trendRank
  }));
  const frequencyKey=window===10?'ten':'thirty';
  for(const f of facts) f.frequencyRank=1+facts.filter(other=>other[frequencyKey]>f[frequencyKey]).length;
  const frequency=[...facts].sort((a,b)=>a.frequencyRank-b.frequencyRank||a.n-b.n);
  const trend=[...facts].sort((a,b)=>a.trendRank-b.trendRank||a.n-b.n);
  return {facts: facts.sort((a,b)=>a.n-b.n), frequency,trend,
    topFrequency:frequency.slice(0,count).map(f=>f.n),topTrend:trend.slice(0,count).map(f=>f.n)};
}

export function recentComparisons(rows,game,part,window,start=0) {
  const result=[];
  for(let i=start;i<Math.min(rows.length,start+30);i++) {
    const actual=rows[i];
    const r=independentRanks(rows.slice(i+1),game,part,window,actual);
    if(!r) continue;
    const hits=picks=>picks.filter(n=>actual[part].includes(n));
    result.push({issue:actual.issue,actual:actual[part],frequency:r.topFrequency,trend:r.topTrend,
      frequencyHits:hits(r.topFrequency),trendHits:hits(r.topTrend)});
  }
  return result;
}

export function pointPaths(past,game,part,n) {
  const matched=[];
  for(const kind of ['line','v','inverted','turn']) {
    for(const gap of [1,2]) for(const step of [1,2]) {
      for(const path of pathsFor(past,part,GAMES[game][part+'Max'],kind,step,gap)) {
        if(path.ends.includes(n)) matched.push({...path,kind,step,gap});
      }
    }
  }
  return matched;
}

export function destination(plan,part,n) {
  if(!plan?.stages || plan.stages.length!==4) return '无公开记录';
  if(plan.exclusions?.[part]?.some(x=>x.number===n))return '正式排除';
  const index=plan.stages.findIndex(s=>!s[part].includes(n));
  return index===-1?'保留至单式':['大底外','止于大底','止于第二层','止于复式'][index];
}

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GAMES} from './core.js';
import {jointPlan} from './joint-rule.js';
import {independentRanks,recentComparisons,pointPaths,destination} from './signal-study.js';
const h=JSON.parse(fs.readFileSync(new URL('./history.json',import.meta.url)));
for(const [game,cfg] of Object.entries(GAMES)){
  for(const part of ['main','extra'])test(game+' '+part+'：独立排名、同额逐期对照和正式阶段',()=>{
    const rows=h[game],actual=rows[0],past=rows.slice(1),plan=jointPlan(past,game);
    const snapshots=structuredClone(plan.stages),raw=part==='main'?plan.evidence:plan.rearEvidence;
    const rank=independentRanks(past,game,part,30,actual);
    for(const f of rank.facts){
      const r=raw.find(e=>e[0]===f.n);
      assert.deepEqual([f.frequencyRank,f.trendRank,f.ten,f.thirty,f.change],[r[3],r[4],r[6],r[1],r[2]]);
      assert.equal(f.previous,past.slice(10,20).filter(x=>x[part].includes(f.n)).length);
      const banned=plan.exclusions[part].some(x=>x.number===f.n);
      const stage=plan.stages.map(x=>x[part].includes(f.n)).lastIndexOf(true);
      assert.equal(destination(plan,part,f.n),banned?'正式排除':['大底外','止于大底','止于第二层','止于复式','保留至单式'][stage+1]);
    }
    assert.deepEqual(snapshots,plan.stages);
    const short=independentRanks(past,game,part,10,actual);
    assert.deepEqual(rank.topTrend,short.topTrend);
    const byCount=[...rank.facts].sort((a,b)=>b.ten-a.ten||a.n-b.n);
    assert.deepEqual(short.topFrequency,byCount.slice(0,cfg[part+'Count']).map(x=>x.n));
    assert.equal(destination(null,part,1),'无公开记录');
    const back=recentComparisons(rows,game,part,30);
    assert.equal(back.length,30);
    assert.deepEqual(back[0].frequency,rank.topFrequency);
    assert.deepEqual(back[0].trend,rank.topTrend);
    const modified=recentComparisons([{...actual,[part]:[]},...past],game,part,30);
    assert.deepEqual(modified[0].frequency,back[0].frequency);
    assert.deepEqual(modified[0].trend,back[0].trend);
    assert.deepEqual(modified[0].trendHits,[]);
    assert.equal(recentComparisons(rows,game,part,30,2)[0].issue,rows[2].issue);
    assert.equal(independentRanks(past.slice(0,29),game,part,30),null);
  });
}
test('红20两格斜连与蓝01单格斜连可单独查看',()=>{
  const rows=[{issue:'2026140',date:'2026-12-06',main:[1,6,7,10,12,18],extra:[2]},{issue:'2026139',date:'2026-12-03',main:[2,8,15,16,23,32],extra:[3]}];
  const has=(part,n,step)=>pointPaths(rows,'ssq',part,n).some(p=>p.kind==='line'&&p.step===step&&p.gap===1&&p.ends.includes(n));
  assert(has('main',20,2));assert(has('extra',1,1));
});

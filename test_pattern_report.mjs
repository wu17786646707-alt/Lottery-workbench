import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathsFor,distinctMarks,isComplete} from './chart-patterns.js';
import {patternPlot} from './pattern-plot.js';
import {historicCase, rearCase} from './pattern-study.js';
import {rearStudy} from './rear-methods.js';
import {jointPlan} from './joint-rule.js';
const draws=JSON.parse(fs.readFileSync(new URL('./history.json',import.meta.url)));
const rows=[
  {issue:'2026139',date:'2026-12-03',main:[2,8,15,16,23,32],extra:[3]},
  {issue:'2026138',date:'2026-12-01',main:[2,14,19,21,24,27],extra:[10]},
  {issue:'2026137',date:'2026-11-29',main:[2,7,9,12,18,29],extra:[8]}
];
test('139期两条指定轨迹及逐期、隔期的区别',()=>{
  const [actual,...past]=rows;
  const v=pathsFor(past,'main',33,'v',1,2);
  assert.deepEqual(v.find(p=>p.ends.includes(8)).points,[[7,-2],[8,0],[9,-2]]);
  assert(!distinctMarks(pathsFor(past,'main',33,'v',1,1)).includes(8));
  assert.deepEqual(pathsFor(past,'main',33,'line',2,1).find(p=>p.ends.includes(16)).points,[[12,-2],[14,-1],[16,0]]);
  const config={past,actual,title:actual.issue,part:'main',max:33,kind:'line',step:2,gap:1,windowSize:10,historyLines:true,zoom:false,focus:16};
  const plot=patternPlot(config);assert.deepEqual(plot.marks,[16]);assert(plot.html.includes('class="known"'));assert(plot.html.includes('class="forecast"'));
  assert.deepEqual(plot.paths,patternPlot({...config,actual:{...actual,main:[1,2,3,4,5,6]}}).paths);
});
test('倒 V 需要两端，单蓝不可成形，标记去重，边界不外推',()=>{
  const past=[{...rows[1],main:[1,3,5,33]}];
  const p=pathsFor(past,'main',33,'inverted',1,1);
  assert.deepEqual(p.map(x=>x.ends),[[2,4],[4,6]]);assert.deepEqual(distinctMarks(p),[2,4,6]);
  assert(!isComplete(p[0],[2]));assert(isComplete(p[0],[2,4]));
  for(const kind of ['v','inverted'])assert.deepEqual(pathsFor(past,'extra',16,kind,1,1),[]);
});
test('断期不能连线、隔一期开四行，左右均可折返',()=>{
  const four=[{...rows[0],issue:'2026140',date:'2026-12-06',main:[14]},rows[0],rows[1],rows[2]];
  four[1]={...four[1],main:[14]};
  assert(pathsFor(four,'main',33,'line',2,2).some(p=>p.ends[0]===16));
  assert(!pathsFor([four[0],four[2]],'main',33,'line',2,1).length);
  assert(pathsFor(rows.slice(1),'main',33,'turn',2,1).some(p=>p.ends[0]===12));
});
for(const g of ['ssq','dlt'])test('双区图形候选、统一正式后区、相同名额及开奖隔离 '+g,()=>{
  const actual=draws[g][0],past=draws[g].slice(1),rear=rearStudy(past,g);
  assert.deepEqual(rear.stages,jointPlan(past,g).stages.map(s=>s.extra));
  for(const p of [...Object.values(rear.inside),...Object.values(rear.picks)])assert.equal(new Set(p).size,actual.extra.length);
  for(const p of Object.values(rear.inside))assert(p.every(x=>rear.stages[2].includes(x)));
  assert.deepEqual(rear,rearCase(g,[{...actual,extra:[99]},...past],0));
  for(const part of ['main','extra'])for(const kind of ['v','inverted','turn','line'])for(const gap of [1,2])for(const step of [1,2]){
    const opts={part,kind,step,gap},a=historicCase(g,[actual,...past],0,opts),b=historicCase(g,[{...actual,[part]:[]},...past],0,opts);
    assert.deepEqual(a.marks,b.marks);assert.equal(b.hits.length,0);assert.equal(b.complete,0);
  }
});

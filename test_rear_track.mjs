import test from 'node:test';
import assert from 'node:assert/strict';
import {rearTrack,samePair} from './rear-track.js';
import {forPlan,summarizeTracks,trackPanel} from './rear-track-view.js';
const draw=(n,extra)=>({issue:'2026'+String(n).padStart(3,'0'),date:'2026-11-'+String(n).padStart(2,'0'),extra});
const past=[draw(4,[6,8]),draw(3,[2,5]),draw(2,[9,11]),draw(1,[3,4])];
test('两枚06、08原对仍从正式池取；走势在同池给出06、07',()=>{
  const r=rearTrack(past,'dlt',[6,8,7]);
  assert.deepEqual(r.pick,[6,7]);assert.deepEqual(r.alternatives[0].nums,[6,8]);assert(r.repeat);assert.deepEqual(r.avoid,[6,7]);
  assert(r.paths.some(p=>p.kind==='v'&&p.ends[0]===7));assert(r.paths.some(p=>p.kind==='line'&&p.ends[0]===6));
  const html=trackPanel('dlt',past,r,null,'2026005',10,true);
  assert(html.includes('06 08')&&html.includes('公开记录')&&html.includes('06 07')&&html.includes('<svg'));
});
test('成对平移保留两条完整路径，倒V双端须同时在池内',()=>{
 const p=[draw(4,[4,8]),draw(3,[3,7])];
 const r=rearTrack(p,'dlt',[5,9,7]);const move=r.paths.find(x=>x.kind==='parallel');
 assert.deepEqual(move.ends,[5,9]);assert.equal(move.arms.length,2);assert(r.alternatives.find(a=>samePair(a.nums,[5,9])).pair);
 assert(!rearTrack(p,'dlt',[5,7,8]).paths.some(x=>x.kind==='parallel'));
 assert(!rearTrack([draw(4,[4,8]),draw(2,[3,7])],'dlt',[5,9,7]).paths.some(x=>x.kind==='parallel'));
});
test('双色球单蓝无双端形状，不足以分出高低时沿用原顺位',()=>{
 const r=rearTrack([draw(3,[2]),draw(2,[12])],'ssq',[8,10]);
 assert.deepEqual(r.paths,[]);assert.deepEqual(r.pick,[8]);assert.equal(r.repeat,false);
});
test('旧期逐期开奖只使用该期留档池和单式；配对比较不重复计功',()=>{
 const stage=extra=>({extra});
 const plan={stages:[stage([]),stage([]),stage([6,7,8]),stage([6,8])],rearEvidence:[[7],[6],[8]]};
 const r=forPlan('dlt',past,plan);assert.deepEqual(r.rankedPool,[6,8,7]);
 const actual={extra:[6,7]};const caseRow={shape:{actual},rear:{stages:plan.stages.map(s=>s.extra),trial:r}};
 const s=summarizeTracks([caseRow]);assert.equal(s.changed,1);assert.equal(s.official,0);assert.equal(s.trackOnly,1);assert.equal(s.repeatTrack,1);
 assert.equal(forPlan('dlt',past,{stages:[stage([]),stage([]),stage([1,2]),stage([1,2])]}),null);
});

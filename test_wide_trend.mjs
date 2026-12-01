import test from 'node:test';
import assert from 'node:assert/strict';
import {wideTrend} from './wide-trend.js';
import {poolReview} from './pool-review.js';
import {jointPlan} from './joint-rule.js';
import fs from 'node:fs';
const history=JSON.parse(fs.readFileSync(new URL('./history.json',import.meta.url)));
for(const game of ['ssq','dlt']){
 test('全局走势图使用所选区、期数及开奖顺序 '+game,()=>{
  const rows=history[game];
  for(const w of [10,20,30]){
   for(const part of ['main','extra']){
    const svg=wideTrend(rows,game,part,w);
    assert.equal((svg.match(/<circle /g)||[]).length,rows[0][part].length*w);
    assert(svg.includes(rows[w-1].issue+' 至 '+rows[0].issue));
    assert.equal(svg.includes('最近30期按每10期分段'),part==='main');
   }
  }
  assert(wideTrend([],game,'main',30).includes('同步'));
 });
 test('公开落选清单与基准之前的号码一致 '+game,()=>{
  const rows=history[game],past=rows.slice(2),joint=jointPlan(past,game);
  const r={baseIssue:past[0].issue,game,joint};
  const panel=poolReview(r,rows);
  assert.equal(panel,poolReview(r,past));
  assert.equal(panel.split('池内第 ').length-1,15-joint.stages[2].main.length);
  assert(poolReview(r,[]).includes('轨迹待核'));
  assert(!panel.includes('独立单式同票'));
  r.picks=['analyst','trend','veteran'].map(mode=>({mode,main:[1,3],extra:[2]}));
  assert(poolReview(r,rows).includes('独立单式同票'));
  r.picks[0].extra=[3];assert(!poolReview(r,rows).includes('独立单式同票'));
 });
}

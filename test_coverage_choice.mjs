import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {jointPlan} from './joint-rule.js';
import {jointCard} from './joint-view.js';
import {globalShapes} from './global-shapes.js';
const history=JSON.parse(fs.readFileSync(new URL('./history.json',import.meta.url)));

for(const game of ['ssq','dlt']){
  test(game+' 分散覆盖、金胆、换号和长图按开奖前数据一致留档',()=>{
    const rows=history[game].slice(0,300);
    const j=jointPlan(rows,game);
    const {panel,choices,paths}=j.review;
    assert.equal(new Set(panel.map(c=>String(c[3].extra))).size,3);
    assert.deepEqual(j.stages,panel[0]);
    assert.deepEqual(choices[0].changes,{});
    const seen=new Set();
    for(const [index,chain] of panel.entries()){
      const {gold,compare,changes}=choices[index];
      for(const [i,stage] of chain.entries()){
        for(const part of ['main','extra']){
          assert.equal(new Set(stage[part]).size,stage[part].length);
          if(i)assert(stage[part].every(n=>chain[i-1][part].includes(n)));
        }
        for(const list of Object.values(compare[i])){
          assert.equal(new Set(list).size,stage.main.length);
          if(i)assert(list.every(n=>chain[i-1].main.includes(n)));
          if(i>=2)assert(gold.every(n=>list.includes(n)));
        }
      }
      if(changes.main){
        const {previous,before}=changes.main;
        const incoming=chain[3].main.filter(n=>!previous.includes(n));
        const outgoing=previous.filter(n=>!chain[3].main.includes(n));
        assert.equal(incoming.length,1);
        assert.equal(outgoing.length,1);
        assert(!seen.has(incoming[0]));
        assert(seen.has(outgoing[0]));
        if(index===1)assert(before.includes(incoming[0]));
      }
      assert(gold.every(n=>chain[3].main.includes(n)));
      chain[3].main.forEach(n=>seen.add(n));
    }
    for(const part of ['main','extra']){
      const max=paths[part].length-1;
      const short=globalShapes(rows,part,max);
      const full=globalShapes(rows,part,max,true);
      assert.deepEqual(full.byNumber,short.byNumber);
      for(const [n,signals] of paths[part].entries()){
        for(const [,span,marked,points] of signals){
          assert(span>=8 && span<=60);
          assert(marked<=Math.floor(max/4));
          assert(points.some(([x,t])=>x===n && t===0));
          for(const [x,t] of points)if(t<0)assert(rows[-t-1][part].includes(x));
        }
      }
    }
    const rec={game,baseIssue:rows[0].issue,joint:j,targetDate:'2026-12-19'};
    assert(jointCard(rec).includes('data-path-audit'));
    delete j.review.choices;
    delete j.review.paths;
    assert(!jointCard(rec).includes('data-path-audit'));
  });
}

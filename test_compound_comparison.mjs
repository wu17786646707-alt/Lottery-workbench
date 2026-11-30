import test from 'node:test';
import assert from 'node:assert/strict';
import {compoundComparison} from './shrink-audit.js';
const plan={gold:[9],evidence:[[1],[2],[3],[4],[9]],proposals:[[1,4,9],[2,4,9]],selected:1,
 stages:[{}, {main:[1,2,3,4,9]}, {main:[2,4,9]}]};
test('compares two windows and same-gold alternatives before the draw',()=>{
 const view=compoundComparison(plan);
 assert.ok(view.includes('共同 2 个，各有 1 个不同'));
 assert.ok(view.includes('仅30期有 01，仅10期有 02。采用10期方案'));
 assert.ok(view.includes('换出 01（池内第1），换入 04（池内第4）'));
 assert.ok(!view.includes('开奖核对'));
});
test('both windows can agree even when the score-only reference differs',()=>{
 const view=compoundComparison({...plan,proposals:[plan.proposals[1],plan.proposals[1]]},{main:[1,9]});
 assert.ok(view.includes('完全相同'));assert.ok(view.includes('换出组命中 01，换入组命中 —'));
});
test('reference excludes numbers outside the mid pool and allows zero gold',()=>{
 const same={...plan,gold:[],proposals:[plan.proposals[1],plan.proposals[0]],evidence:[[8],[9],[4],[2],[1]],selected:0};
 const view=compoundComparison(same);
 assert.ok(view.includes('采用30期方案'));assert.ok(view.includes('与同胆按分选出的主区号码完全相同'));
});

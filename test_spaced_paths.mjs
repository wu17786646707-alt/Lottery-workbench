import test from 'node:test';
import assert from 'node:assert/strict';
import {spacedPaths} from './spaced-paths.js';
test('隔期V跳过中间行，两格斜线连续三行',()=>{
 const p=spacedPaths([2,7,9,12,18,29],[2,14,19,21,24,27]);
 assert.deepEqual(p.find(x=>x.n===8&&x.kind==='隔期V').points,[[7,0],[8,2],[9,0]]);
 assert.deepEqual(p.find(x=>x.n===16&&x.kind==='上行两格').points,[[12,0],[14,1],[16,2]]);
 assert(!spacedPaths([31,33],[33]).some(x=>x.n>33));
});

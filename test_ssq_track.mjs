import test from 'node:test';
import assert from 'node:assert/strict';
import {poolReview} from './pool-review.js';
test('SSQ flags only marked mid-pool balls omitted in both plans using the base draw',()=>{
 const rows=[{issue:'2026138',date:'2026-12-01',main:[2,14,19,21,24,27]},{issue:'2026137',date:'2026-11-29',main:[2,7,9,12,18,29]}];
 const joint={stages:[[2,14,16,19],[2,14,16],[2,14],[2]].map(main=>({main})),proposals:[[2,14],[2,14]],evidence:[[2],[14],[16],[19]],gold:[]};
 const rec={game:'ssq',baseIssue:'2026138',joint};
 const s=poolReview(rec,rows);
 assert.ok(s.includes('23码缩15码'));assert.match(s,/两套复式均未选<\/b>　16 ·/);
 assert.equal(s,poolReview(rec,[{issue:'2026139',main:[32]},...rows]));
 assert.match(poolReview(rec,[]),/两套复式均未选<\/b>　轨迹待核/);
});

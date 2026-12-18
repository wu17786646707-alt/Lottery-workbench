import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jointPlan} from './joint-rule.js'
import {make47,inspect47,expand47,key47,compact47,types47} from './combo47.js'
import {jointCard} from './joint-view.js'
const get=n=>JSON.parse(readFileSync(new URL(n,import.meta.url)))
const H=get('history.json'),R=get('research.json').records
for(const [g,base,changes,rising,trial] of [['ssq','2026145',1,5,2],['dlt','2026144',2,3,0]]){
 test(g+' · verify both archive and replay, no future leakage',()=>{
  const h=H[g].filter(r=>r.issue<=base).slice(0,60).reverse()
  const j=jointPlan(h.slice().reverse(),g),frozen=JSON.stringify(j)
  const v=make47(g,h,j)
  assert.equal(v.changes.length,changes);assert.equal(v.rising.length,rising)
  assert.equal(v.rising.filter(r=>r.specific).length,trial);assert.equal(v.trial.enter,0)
  assert.deepEqual(v.trial.pool,j.stages[2].main)
  const same=structuredClone(v);same.count=1;assert.throws(()=>inspect47(g,h,j,same))
  assert.throws(()=>make47(g,h.filter((_,i)=>i!==48),j))
  const rec={game:g,joint:j,baseIssue:base,status:'pending',targetDate:g==='ssq'?'2026-12-20':'2026-12-19'}
  const html=compact47(rec,h)
  assert.ok(html.includes('整注去重'))
  assert.equal(compact47(rec,[{issue:'2099001'},...h]),html)
  assert.equal(JSON.stringify(j),frozen)
  const rr=R.find(r=>r.game===g&&r.baseIssue===base&&r.joint?.lead)
  if(rr)assert.ok(jointCard(rr,H[g]).includes('data-c47copy'))
 })
 test(g+' · 30 target draws, stable budget, protected numbers and shape counts',()=>{
  const rows=H[g]
  for(let i=1;i<=30;i++){
   const h=rows.slice(i,i+60),j=jointPlan(h,g),s=make47(g,h.reverse(),j)
   const {keys,shapes}=expand47(j.stages[2],g)
   assert.equal(shapes.length,g==='ssq'?28:21)
   for(let [l,v] of s.fixed.entries()){
    assert.ok(!keys.has(key47(v)));keys.add(key47(v))
    assert.ok(j.review.choices[l].gold.every(n=>v.main.includes(n)))
    assert.ok(v.main.every(n=>j.review.panel[l][1].main.includes(n)))
    assert.deepEqual(v.extra,j.review.panel[l][3].extra)
   }
   assert.equal(keys.size,g==='ssq'?59:66)
   assert.ok(s.trial.pool.every(n=>s.trial.mid.includes(n)))
   assert.ok(s.trial.pool.filter(n=>!j.stages[2].main.includes(n)).length<=1)
   assert.ok(j.gold.every(n=>s.trial.pool.includes(n)))
  }
 })
}
test('shape definitions',()=>assert.deepEqual(types47([4,9,10,14,22,32],'ssq'),['1:5','2:4','72–91','25–29','3:2:1']))

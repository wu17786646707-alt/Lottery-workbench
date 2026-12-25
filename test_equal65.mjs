import fs from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {tracker,design,combos,omit,discountedD} from './design65.js'
import {study65} from './summary65.js'
import {decide56} from './live56.js'
const h=JSON.parse(fs.readFileSync('history.json'))
const ids=g=>h[g].filter(t=>t.issue<=study65.last[g])
const front=t=>({main:t.main,extra:t.extra})
function input(g,desc){
 const r=decide56(desc,g),j=r.joint,[big,pool,comp]=j.stages.map(front)
 const rank=Object.fromEntries(['main','extra'].map(s=>[s,r.plans.analyst[s==='main'?'allMain':'allRear'].map(t=>t.n).filter(n=>pool[s].includes(n))]))
 return {game:g,rank,pool,big,comp,singles:j.review.panel.map(p=>front(p[3]))}
}
function set(p,g,cut){
 const m=g==='ssq'?6:5
 const a=combos(p.comp.main,m).flatMap(t=>combos(p.comp.extra,7-m).map(e=>t+'+'+e)).filter(x=>!cut?.has(x))
 return new Set([...a,...p.singles.map(t=>t.main+'+'+t.extra)])
}
test('65 • 七方案只用已知期，原单不变，去重不移除任一原有组合',()=>{
 for(const g of ['ssq','dlt']){
  const h=ids(g),t=tracker(g,study65.cat)
  assert.equal(h.length,study65.sums[g].all.n+60)
  for(const row of h.toReversed())t.push(row)
  const x=input(g,h),copy=structuredClone(x),z=design(x,t.targets()).plans
  assert.deepEqual(x,copy)
  const old=set(z.V,g),d=set(z.D,g)
  assert.equal(old.size,g==='ssq'?59:64);assert.equal(d.size,g==='ssq'?59:66)
  assert.ok([...old].every(x=>d.has(x)))
  assert.deepEqual(z.D.comp,z.V.comp)
  if(g==='dlt'){
   assert.deepEqual(z.D.singles.map(x=>x.extra),[[4,12],[3,12],[3,6]])
   assert.deepEqual(z.S,z.D)
   for(let j=0;j<3;j++){
    const cut=omit(z.V.comp,j),short=set(discountedD(x,j),g,cut)
    assert.equal(cut.size,7);assert.equal(short.size,59)
    assert.ok([...set(z.V,g,cut)].every(t=>short.has(t)))
   }
  }else{
   assert.deepEqual(z.D,z.V)
   assert.deepEqual(z.S.singles.map(x=>x.extra),[[10],[14],[3]])
  }
 }
})
test('65 • 期数、逐注、同期命中与固定预算对照',()=>{
 for(const [g,a] of Object.entries(study65.sums)){
  assert.deepEqual(['V','D','S'].map(c=>a.all.data[c].win),g==='ssq'?[797,834,1196]:[824,836,889])
  for(const b of Object.values(a)){
   assert.equal(b.data.D.dupLoss,0)
   assert.equal(b.data.D.lost,0)
   assert.equal(b.data.D.pair.win[1],0)
   for(const x of Object.values(b.data)){
    assert.ok(x.joint<=x.rear && x.joint<=x.near && x.joint>=x.top)
    assert.equal(x.win-b.data.V.win,x.pair.win[0]-x.pair.win[1])
   }
  }
 }
})

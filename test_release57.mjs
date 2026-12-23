import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import {run} from './automation_research.mjs'
import {check57,saved57} from './archive57.js'
import {seeds57} from './seeds57.js'
import {stats57} from './stats57.js'
import {simulate57,evaluate57,names57} from './experiment57.js'
import {decide56} from './live56.js'
import {compact52} from './gate52.js'
import {tentativeIssue} from './issue-context.js'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const raw=read('history.json'),records=read('research.json').records
const hist={ssq:raw.ssq.filter(d=>d.issue<='2026147'),dlt:raw.dlt.filter(d=>d.issue<='2026146')}
for(const g of ['ssq','dlt'])test(g+' • 57 比较组固定规格，独立完整计分',()=>{
 const s=stats57[g],h=hist[g]
 assert.equal(s.n,h.length-60)
 for(const id of Object.keys(names57))for(const [i,row] of s.a[id].entries()){
  assert.equal(s.a.V[i][0]+row[1]-row[2],row[0])
  assert.equal(row[0],s.seg.reduce((t,z)=>t+z.a[id][i][0],0))
 }
 for(const i of [0,9,57,299,h.length-61]){
  const past=h.slice(i+1),v=decide56(past,g),q=simulate57(past,g,v),out=evaluate57(g,q,h[i])
  for(const [key,t] of Object.entries(q.plans)){
   assert.deepEqual(t.map(a=>a.extra),q.plans.V.map(a=>a.extra))
   assert.equal(compact52(g,t[2],[t[3],...q.bc]).unique,q.diag.size)
   assert.equal(out[key].hits.length,6)
   assert.equal(out[key].met[0],+out[key].hits.slice(2).some(z=>z[0]+z[1]===7))
  }
  assert.throws(()=>simulate57(h.slice(i),g,v))
 }
})
test('57 • 不能把不同蓝球与红球拼为完整命中',()=>{
 const d=hist.ssq[0],t=seeds57.d09f30f0.data
 const z={...t,bc:[{...d,extra:[1]},{main:[1,2,3,4,5,6],extra:d.extra}]}
 const v=evaluate57('ssq',z,d)
 assert.equal(v.V.met[0],0)
})
test('57 • 两份首期独立档案随原锁结算，后续只随新记录归档，篡改拒收',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'test57-'))
 try{
  const hp=path.join(root,'history.json'),rp=path.join(root,'research.json')
  const past=records.filter(t=>seeds57[t.id]).map(t=>{
   const r={...t,status:'pending'}
   for(const name of ['actual','outcome','jointHits','compoundOutcome','hits54','hits55','hits56','hits57','firstSettledAt','audit','retention51','hits53'])delete r[name]
   return r
  })
  assert.equal(past.length,2)
  fs.writeFileSync(hp,JSON.stringify(hist))
  fs.writeFileSync(rp,JSON.stringify({schema:'lottery-public-research-v1',records:past}))
  run(new Date('2026-12-23T16:00:00+08:00'),root)
  assert.deepEqual(read(rp).records,past)
  const more=structuredClone(hist)
  for(const r of past){
   assert.equal(check57(r,more[r.game]),null)
   const h=more[r.game]
   // Reuse an older row solely as a local test fixture. Never write to site data.
   h.unshift({...h[100],issue:tentativeIssue(r.baseIssue,r.targetDate),date:r.targetDate})
  }
  fs.writeFileSync(hp,JSON.stringify(more))
  const time=new Date('2026-12-24T23:01:00+08:00')
  run(time,root)
  const a=read(rp)
  assert.equal(a.records.length,4)
  for(const r of a.records){
   assert.ok(saved57(r))
   if(seeds57[r.id]){
    assert.deepEqual(r.picks,past.find(t=>t.id===r.id).picks)
    assert.equal(r.study57,undefined)
    assert.ok(r.hits57)
    assert.deepEqual(check57(r,more[r.game]),r.hits57)
    const mutated=structuredClone(r);mutated.hits57.J.met[0]^=1
    assert.throws(()=>check57(mutated,more[r.game]))
   }else{
    assert.equal(r.status,'pending')
    assert.equal(check57(r,more[r.game]),null)
    const bad=structuredClone(r);bad.study57.data.plans.J[3].main.pop()
    assert.throws(()=>check57(bad,more[r.game]))
   }
  }
  run(time,root)
  assert.deepEqual(read(rp),a)
 }finally{fs.rmSync(root,{force:true,recursive:true})}
})

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {decide48,decide49,ensure48,prior48} from './five48.js'
import {RULE49,profile49} from './spread49.js'
import {similar49} from './history49.js'
import {summary49,panels49,report49} from './view49.js'
import {metrics49} from './metrics49.js'
import {verify48,reason48} from './view48.js'
import {combinations47,expand47,score47} from './combo47.js'
const H=JSON.parse(fs.readFileSync('history.json')),log=JSON.parse(fs.readFileSync('research.json')).records
for(const g of ['ssq','dlt']){
 const h=H[g].filter(d=>d.issue<='2026145'),s=g==='ssq'
 test(g+' · same input, same lead, three policies and no common single anchor',()=>{
  for(let i=0;i<=30;i++){
   const rows=h.slice(i),previous=prior48(log,g,rows[0])
   const a=decide48(rows,g,{previous}).joint,j=decide49(rows,g,{previous}).joint
   assert.equal(j.rule,RULE49)
   assert.deepEqual(j.stages.slice(0,3),a.stages.slice(0,3))
   assert.deepEqual(j.five.spread.before,a.review.panel.map(c=>c[3]))
   assert.equal(ensure48(j,g),s?59:66)
   const c=j.review.panel,main=j.stages[2],singles=c.map(x=>x[3]),pr=profile49(main,singles,g)
   assert.equal(pr.pairs,s?5:6)
   assert.equal(pr.shared.length+pr.commonRear.length,0)
   assert.equal(Object.values(pr.rear).reduce((q,x)=>q+x,0),pr.tickets)
   assert.equal(Object.values(pr.main).reduce((q,x)=>q+x,0),pr.tickets*(s?6:5))
   assert.deepEqual(pr.gaps.map(k=>k.zero.length),pr.gaps.map(k=>k.miss.length+k.filled.length))
   const all=combinations47(main.extra,s?1:2).concat(singles.map(t=>t.extra))
   assert.equal(new Set(all.map(String)).size,s?5:6)
   assert.equal(expand47(main,g).keys.size,s?56:63)
   for(const v of j.five.spread.roles[2].reserve)assert.ok(c[2][1].main.includes(v))
   assert.deepEqual(c[0][0].main,j.five.spread.arms.pure)
   assert.equal(singles[0].main.filter(x=>singles[1].main.includes(x)).length<=3,true)
  }
 })
 test(g+' · versioned evidence, reason trace, cutoff and tamper check',()=>{
  const rows=h.slice(1),run=decide49(rows,g),j=run.joint
  const rec={game:g,joint:j,baseIssue:rows[0].issue}
  assert.ok(verify48(rec,h))
  const legacy=decide48(rows,g)
  assert.ok(verify48({...rec,joint:legacy.joint},h))
  const summary=summary49(j,g,h[0])+panels49(j,g,rows,h[0])+report49(metrics49[g],g)
  for(const term of ['低频补位','三注各补一种','三注单式共同选择','形态缺口','三数组合','发布前全历史回测'])assert.ok(summary.includes(term))
  assert.doesNotMatch(summary,/NaN|undefined|Infinity/)
  for(let i=0;i<3;i++)for(const p of ['main','extra'])for(let n=1;n<=(p==='main'?(s?33:35):(s?16:12));n++){
   assert.doesNotMatch(reason48(j,i,p,n,run),/NaN|undefined|未能完整核对/)
  }
  const bad=structuredClone(rec)
  bad.joint.five.spread.extra[2].extra=[]
  assert.equal(verify48(bad,h),null)
  const x=structuredClone(j)
  x.review.panel[1][3].extra=j.stages[2].extra.slice(0,s?1:2)
  assert.throws(()=>ensure48(x,g))
 })
 test(g+' · similarity excludes future drawings and merges duplicate antecedents',()=>{
  const rows=h.slice(0,96),z=similar49(rows,g)
  const total={n:0,hit:0,matches:0,balls:0,kept:0,again:0}
  for(const [i,v] of rows.slice(0,-6).entries()){
   total.n++
   const shared=new Set()
   for(const prev of rows.slice(i+1,i+7)){
    const a=prev.main.filter(n=>v.main.includes(n))
    if(a.length>=3)for(const n of a)shared.add(n)
   }
   if(!shared.size)continue
   total.hit++
   if(!i)continue
   total.matches++;total.balls+=shared.size
   const n=rows[i-1].main.filter(x=>shared.has(x)).length
   total.kept+=n;total.again+=+(n>=3)
  }
  assert.deepEqual(z.all,total)
  assert.deepEqual(z.triples.map(t=>t.count),z.triples.map(t=>rows.slice(1).filter(v=>t.ns.every(n=>v.main.includes(n))).length))
  assert.throws(()=>similar49([rows[0],...rows.slice(2)],g))
 })
}
test('26145 DLT · fixed out-of-sample inputs and release comparison',()=>{
 const h=H.dlt.filter(t=>t.issue<='2026144')
 const draw={main:[13,16,17,25,29],extra:[1,10]}
 const j=decide49(h,'dlt').joint
 const x=j.five.spread
 assert.deepEqual([x.arms.pure,x.arms.band,x.arms.mixed].map(p=>p.filter(n=>draw.main.includes(n)).length),[3,3,4])
 assert.deepEqual(score47(j.stages[2],draw),[2,0])
 assert.equal(similar49(h,'dlt').all.hit,280)
 assert.equal(similar49(h,'dlt').all.n,2956)
 assert.deepEqual(j.stages[2].main,[1,6,17,18,24,25,32])
})

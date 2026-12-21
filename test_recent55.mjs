import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import test from 'node:test'
import assert from 'node:assert/strict'
import {decide54,verify54} from './live54.js'
import {evidence55,cast55,triple55,input55,verify55,keys55,withJoint55,fields55,snapshot55} from './near55.js'
import {stats55} from './stats55.js'
import {compare55,live55,forward55,history55,track55,policy55,replay55} from './report55.js'
import {allowed52,tally52} from './gate52.js'
import {run} from './automation_research.mjs'
const h=JSON.parse(fs.readFileSync('history.json'))
const games=['ssq','dlt'],read=p=>JSON.parse(fs.readFileSync(p))
const filter=(g,last)=>h[g].filter(x=>x.issue<=last)
test('55 strict unit paths • no wrap, no stationary step, both slopes, unique targets',()=>{
 assert.deepEqual(cast55([1],[1],33).pick,[])
 assert.deepEqual(cast55([5],[9],33).pick,[])
 assert.deepEqual(cast55([2],[1],33).pick,[2])
 assert.deepEqual(cast55([33],[31],33).pick,[29,33])
 const t=triple55([{main:[21,25]},{main:[23,24,26]},{main:[25]}],'dlt','main')
 assert.equal(t.success.length,4);assert.deepEqual(t.correct,[25])
})
for(const g of games){
 const ss=g==='ssq',rows=filter(g,ss?'2026146':'2026145')
 test(g+' • 55 prior and recent windows are disjoint, blind counts and no leakage from target',()=>{
  const current=triple55(rows.slice(0,3).reverse(),g,'main')
  assert.deepEqual(current.correct,ss?[13,15,31]:[25])
  assert.equal(current.pick.length,ss?7:6)
  const earlier=triple55(rows.slice(3,6).reverse(),g,'main')
  assert.deepEqual(earlier.correct,[])
  assert.deepEqual(earlier.pick,ss?[20,22,24]:[2,4,8])
  const past=rows.slice(1)
  const db=input55(past,g)
  assert.deepEqual(evidence55(past,g,'main',db).lists.G,current.pick)
  assert.throws(()=>evidence55(rows,g,'main',db))
  assert.throws(()=>input55([rows[0],...rows.slice(2)],g))
 })
 test(g+' • 55 lag denominators and rank window, per-source counts replay using only known successors',()=>{
  const db=input55(rows,g)
  for(const s of fields55){
   const ev=evidence55(rows,g,s,db)
   for(const a of ev.by.slice(1)){
    const field=rows.slice(0,-1).filter(d=>d[s].includes(a.n)).length
    assert.equal(a.baseline,field/(rows.length-1))
    assert.ok(!a.flags.I||a.flags.R&&a.flags.L&&a.flags.C&&a.flags.F)
    for(const [x,hits,n,short,k]of a.trace){
     const prev=rows.slice(1).flatMap((d,i)=>d[s].includes(x)?[i]:[])
     const count=ix=>ix.filter(i=>rows[i][s].includes(a.n)).length
     assert.deepEqual([hits,n,short,k],[count(prev),prev.length,count(prev.filter(i=>i<30)),prev.filter(i=>i<30).length])
    }
   }
  }
 })
 test(g+' • 55 plan constraints, original intact and time guard',()=>{
  const j=decide54(rows,g).joint,backup=structuredClone(j)
  const z=withJoint55(rows,g,j)
  for(const m of keys55){
   assert.ok(allowed52(z.plans[m],g))
   for(const s of fields55)z.plans[m].forEach((t,i)=>{
    assert.ok(!t[s].includes(j.exclusions[s][0].number))
    assert.ok(t[s].filter(n=>!j.stages[i][s].includes(n)).length<=1)
   })
   stats55[g].plans[m].forEach((x,i)=>assert.equal(x.all-stats55[g].plans.A[i].all,x.add-x.loss))
  }
  assert.deepEqual(j,backup)
  assert.equal(z.cover.after,z.cover.before+Number(Boolean(z.cover.via)))
  const empty={records:[]},future=live55(g,rows,empty,null,new Date('2026-12-20T23:00Z'))
  assert.ok(future.includes('跨期频次')&&future.includes(ss?'2026147':'26146'))
  const stale=live55(g,rows,empty,null,new Date('2026-12-22T15:00Z'))
  assert.ok(stale.includes('等待开奖同步')&&!stale.includes('逐号查'))
  assert.doesNotMatch([future,history55(g),policy55(g),compare55(g,rows),forward55(g,rows,empty)].join(''),/undefined|NaN|Infinity/)
 })
}
test('55 • 2022110 compound simulation independently reproduced from records through 2022109',()=>{
 const rows=filter('ssq','2022109'),j=decide54(rows,'ssq').joint,d=h.ssq.find(x=>x.issue==='2022110')
 const z=withJoint55(rows,'ssq',j),scores=tally52(d,z.plans)
 assert.deepEqual(z.changes.G[2].main,[11,13])
 assert.deepEqual(scores.A[2],[5,1]);assert.deepEqual(scores.G[2],[6,1]);assert.deepEqual(scores.G[3],[4,1])
 assert.ok(replay55('ssq',d,j,rows).includes('6+1'))
})
test('55 • preserve earlier locks, verify both games before and after settlement, reject corrupt or duplicate',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'study55-'))
 try{
  const save=day=>fs.writeFileSync(path.join(dir,'history.json'),JSON.stringify(Object.fromEntries(games.map(g=>[g,h[g].filter(d=>d.date<=day)]))))
  const log=()=>read(path.join(dir,'research.json'))
  save('2026-12-16');run(new Date('2026-12-17T01:00Z'),dir)
  const saved=log().records
  assert.equal(saved.length,2)
  const old=structuredClone(saved)
  for(const q of old)delete q.study55
  fs.writeFileSync(path.join(dir,'research.json'),JSON.stringify({...log(),records:old}))
  run(new Date('2026-12-17T02:00Z'),dir)
  assert.deepEqual(log().records,old)
  fs.writeFileSync(path.join(dir,'research.json'),JSON.stringify({...log(),records:saved}))
  save('2026-12-19');run(new Date('2026-12-20T01:00Z'),dir)
  for(const r of saved){
   const g=r.game,settled=log().records.find(s=>s.id===r.id),rows=read(path.join(dir,'history.json'))[g]
   assert.ok(verify55(r,rows.slice(1),false))
   assert.ok(verify55(settled,rows)&&verify54(settled,rows))
   assert.deepEqual(settled.study55,r.study55)
   const time=Date.parse('2026-12-20T01:00Z')
   assert.equal(track55(g,rows,{records:[settled]},time).kept.length,1)
   assert.equal(track55(g,rows,{records:[settled,settled]},time).kept.length,0)
   const changed=structuredClone(settled);changed.study55.plans.C[1].main.reverse()
   assert.ok(!verify55(changed,rows))
   const altered=structuredClone(settled);altered.hits55.G[3]=[9,9];assert.ok(!verify55(altered,rows))
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

for(const g of games)test(g+' • split the union before exclusions and verify rolling raw coverage',()=>{
 const ss=g==='ssq',rows=filter(g,ss?'2026146':'2026145'),past=rows.slice(1),book=input55(past,g)
 for(const s of fields55){
  const l=evidence55(past,g,s,book).lists
  assert.deepEqual(l.O,[...new Set([...l.G,...l.F])].sort((a,b)=>a-b))
  assert.deepEqual(l.C,l.G.filter(n=>l.F.includes(n)))
  assert.equal(l.C.filter(n=>rows[0][s].includes(n)).length,0)
 }
 const page=compare55(g,rows)
 assert.ok(page.includes(ss?'16＋7，开奖覆盖 6＋1':'17＋5，开奖覆盖 2＋1'))
 assert.ok(history55(g).includes(ss?'10.24':'5.51'))
 const u=stats55[g].merged
 assert.equal(u.hit,ss?4:10)
 assert.equal(u.hit,u.split.reduce((n,r)=>n+r[0],0))
 assert.equal(u.hit,u.dates.length)
})

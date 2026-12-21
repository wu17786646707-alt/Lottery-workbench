import test from 'node:test'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import {run} from './automation_research.mjs'
import {proportional54} from './balanced54.js'
import {decide54,verify54,check54,RULE54,reason54} from './live54.js'
import {allowed52,tally52} from './gate52.js'
import {board50,html50} from './board54.js'
import {report54,tracker54} from './report54.js'
import {stats54} from './stats54.js'
const data=JSON.parse(fs.readFileSync('history.json'))
const read=f=>JSON.parse(fs.readFileSync(f))
const inc=(t,d)=>['main','extra'].every(k=>d[k].every(x=>t[k].includes(x)))
test('54 · all cold/hot population sizes and ties allocate exactly the requested seats',()=>{
 for(const n of [11,15,23,32,34])for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){
  const rows=Array.from({length:n},(_,i)=>({n:i+1,score:i%4,band:i<a?0:i<a+b?1:2}))
  for(const k of [4,6,15,23].filter(x=>x<=n)){
   const q=proportional54(rows,k)
   assert.equal(q.pick.length,k)
   q.seats.forEach((x,i)=>assert.ok(x<=q.counts[i]&&Math.abs(x-k*q.counts[i]/n)<1))
   assert.deepEqual(proportional54(rows.slice().reverse(),k),q)
  }
 }
})
for(const g of ['ssq','dlt']){
 const rows=data[g].filter(d=>d.issue<='2026145')
 test(g+' 54 · proposals are nested and same-size controls contain no formal bans',()=>{
  const a=decide54(rows,g),j=a.joint
  assert.equal(j.rule,RULE54)
  assert.ok(check54(j,g))
  assert.deepEqual(j.gold,[])
  assert.deepEqual(j.review.panel.map(t=>t[3]),['G','X','M'].map(k=>j.lab54.sets[k][3]))
  for(const p of Object.values(j.lab54.sets))assert.ok(allowed52(p,g))
  assert.deepEqual(j.lab54.sets.A[0],j.lab54.sets.G[0])
  assert.deepEqual(j.lab54.sets.A[0],j.lab54.sets.M[0])
  assert.deepEqual(j.lab54.sets.X[0],j.lab54.sets.O[0])
  for(let i=0;i<3;i++)for(const [s,max] of [['main',g==='ssq'?33:35],['extra',g==='ssq'?16:12]])for(let n=1;n<=max;n++)assert.doesNotMatch(reason54(j,i,s,n,a),/NaN|undefined|无法/)
  const bad=structuredClone(j);bad.review.panel[0][0].main[2]=0
  assert.throws(()=>check54(bad,g))
  const b=board50(g,rows,{records:[]},null,new Date('2026-12-20T02:00Z'))
  const html=html50(b)
  assert.equal(b.b.version,'V18.54')
  assert.match(html,/冷热分组/)
  assert.equal(html.includes('已保留原选'),new Set(b.b.singles.map(t=>t.extra.join(','))).size===1)
  assert.doesNotMatch(html,/undefined|NaN|Infinity/)
  const paused=board50(g,rows,{records:[]},null,new Date('2026-12-23T02:00Z'))
  assert.ok(paused.pause)
  assert.ok(!html50(paused).includes('data-kind50'))
 })
 test(g+' 54 · paired counts reconcile, replay each recent row independently',()=>{
  const sum=stats54[g]
  for(const m of [sum.stats,sum.late])for(const r of Object.values(m))r.forEach((t,i)=>{
   assert.equal(t.all-m.A[i].all,t.add-t.lost)
   if(i)assert.ok(t.all<=r[i-1].all)
  })
  assert.doesNotMatch(report54(g,[],rows),/undefined|NaN|Infinity/)
  for(const rec of sum.recent){
   const past=rows.filter(x=>x.issue<=rec.base)
   assert.equal(past[0].issue,rec.base)
   const v=decide54(past,g).joint
   for(const k of ['A','G','X','M'])assert.deepEqual(v.lab54.sets[k],rec[k.toLowerCase()])
  }
 })
}
test('54 · recheck exceptional historical pool with only earlier data, no result input',()=>{
 const past=data.ssq.filter(r=>r.issue<='2014070')
 const j=decide54(past,'ssq').joint
 const actual=data.ssq.find(r=>r.issue==='2014071')
 assert.ok(inc(j.lab54.sets.M[2],actual))
 assert.ok(!inc(j.lab54.sets.M[3],actual)&&!inc(j.stages[2],actual))
})
test('54 · real logs only, fail closed on modified, stale or duplicated results',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wb54-'))
 try{
  const save=day=>fs.writeFileSync(path.join(dir,'history.json'),JSON.stringify(Object.fromEntries(['ssq','dlt'].map(g=>[g,data[g].filter(r=>r.date<=day)]))))
  const log=()=>read(path.join(dir,'research.json')).records
  save('2026-12-16')
  run(new Date('2026-12-17T01:00Z'),dir)
  const first=log()
  assert.equal(first.length,2)
  save('2026-12-19')
  run(new Date('2026-12-20T01:00Z'),dir)
  for(const r of first){
   const g=r.game,settled=log().find(t=>t.id===r.id),h=read(path.join(dir,'history.json'))[g]
   assert.deepEqual(settled.joint,r.joint)
   assert.deepEqual(settled.picks,r.picks)
   assert.deepEqual(settled.hits54,tally52(settled.actual,settled.joint.lab54.sets))
   assert.ok(verify54(settled,h))
   const before=Date.parse(r.createdAt),after=Date.parse('2026-12-20T01:00Z')
   assert.equal(tracker54(g,[settled],h,before).valid.length,0)
   assert.equal(tracker54(g,[settled],h,after).valid.length,1)
   assert.equal(tracker54(g,[settled,settled],h,after).valid.length,0)
   const eq=structuredClone(settled);eq.hits54.M[1]=[0,999]
   assert.equal(verify54(eq,h),null)
   const q=structuredClone(r);q.joint.lab54.sets.X[0].main.reverse()
   assert.equal(verify54(q,h),null)
   const b=board50(g,h.slice(1),{records:first},null,new Date('2026-12-17T02:00Z'))
   assert.ok(b.current&&!b.pause)
   assert.deepEqual(b.lock.panel,r.joint.review.panel)
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('54 · a record that fails historical replay cannot block other draws or enter the comparison',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wb54-'))
 try{
  const save=day=>fs.writeFileSync(path.join(dir,'history.json'),JSON.stringify(Object.fromEntries(['ssq','dlt'].map(g=>[g,data[g].filter(r=>r.date<=day)]))))
  const file=path.join(dir,'research.json')
  save('2026-12-16')
  run(new Date('2026-12-17T01:00Z'),dir)
  const before=read(file), r=before.records.find(t=>t.game==='ssq')
  r.joint.lab54.size++
  fs.writeFileSync(file,JSON.stringify(before))
  save('2026-12-19')
  run(new Date('2026-12-20T01:00Z'),dir)
  const after=read(file).records, failed=after.find(t=>t.id===r.id)
  assert.ok(failed.studyError54&&!failed.hits54)
  assert.deepEqual(failed.picks,r.picks)
  assert.ok(after.some(t=>t.game==='dlt'&&t.hits54))
  assert.equal(tracker54('ssq',after,read(path.join(dir,'history.json')).ssq,Date.parse('2026-12-20T01:00Z')).valid.length,0)
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

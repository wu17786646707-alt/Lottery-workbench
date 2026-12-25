import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import {names60,dimensions60,score60,design60,wheel60,order60,scoreZ60,verify60,freeze60} from './method60.js'
import {stats60} from './stats60.js'
import {decide56} from './live56.js'
import {inputs58} from './inputs58.js'
import {run} from './automation_research.mjs'
import {drawDeadline} from './issue-context.js'
import {expand47,score47,key47,combinations47,valid47} from './combo47.js?v=18.48'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const baseline=read('history.json'),games=['ssq','dlt']
const clipped=g=>[stats60[g].endCheck,...baseline[g].filter(t=>t.issue<stats60[g].all.end)]
const kits=(z,k,e)=>combinations47(z.c.main,k).flatMap(main=>combinations47(z.c.extra,e).map(extra=>({main,extra}))).concat(z.slots)
for(const g of games){
 const [k,e,n]=dimensions60(g)
 const rows=clipped(g),s=stats60[g].all
 test('60 • '+g+' 各方案只用截至前一期开奖结果、固定金额、同一注计分',()=>{
  assert.equal(rows.length,s.n+60)
  for(const target of [s.end,g==='ssq'?'2022110':'2017133',s.start]){
   const idx=rows.findIndex(q=>q.issue===target)
   assert.ok(idx>=0)
   const past=rows.slice(idx+1),x=inputs58(past,g,decide56(past,g)),copy=structuredClone(x)
   const data=design60(x,past)
   assert.deepEqual(x,copy)
   assert.deepEqual(data,design60(x,past))
   assert.throws(()=>design60(x,rows.slice(idx)))
   const d=rows[idx],out=score60(data,d)
   for(const c of Object.keys(names60)){
    const z=data.plans[c],tickets=kits(z,k,e)
    assert.equal(tickets.length,n)
    assert.equal(new Set(tickets.map(key47)).size,z.unique)
    if(c!=='V')assert.equal(z.unique,n)
    for(let f=k-2;f<=k;f++){
     assert.equal(tickets.some(t=>{const [a,b]=score47(t,d);return a>=f&&b===e}),out[c].hits.slice(2).some(([a,b])=>a>=f&&b===e))
    }
    if(c==='C')assert.deepEqual(z.slots.map(t=>t.main),data.plans.D.slots.map(t=>t.main))
    if(c==='F')assert.deepEqual(z.slots.map(t=>t.extra),data.plans.D.slots.map(t=>t.extra))
   }
   const control=order60(x),z=wheel60(g,control)
   assert.equal(new Set(z.map(key47)).size,n)
   assert.equal(scoreZ60(g,control,d).count,z.filter(t=>{const [a,b]=score47(t,d);return a>=k-1&&b===e}).length)
   if(target==='2022110'){
    assert.deepEqual(out.V.hits[2],[5,1])
    assert.equal(kits(data.plans.J,k,e).filter(t=>key47(t)===key47(d)).length,1)
   }
  }
  assert.equal(s.D.unique,s.n*n)
  assert.equal(s.J.unique,s.n*n)
  assert.equal(s.J.cov,s.n*(g==='ssq'?3345:3456))
  assert.equal(s.Z.cov,s.n*(g==='ssq'?9617:9966))
 })
 test('60 • '+g+' 结构对照两两替换距离、各副区规模合法性及均衡',()=>{
  for(let m=6;m<=12;m++){
   const pool={main:Array.from({length:23},(_,i)=>i+1),extra:Array.from({length:m},(_,i)=>i+1)}
   const ts=wheel60(g,pool)
   assert.equal(ts.length,n)
   for(const [i,t] of ts.entries()){
    assert.ok(valid47(t,g,k,e))
    for(const a of ts.slice(0,i))assert.ok(t.main.filter(q=>a.main.includes(q)).length<=k-3)
   }
   for(const side of ['main','extra']){
    const v=pool[side].map(number=>ts.filter(p=>p[side].includes(number)).length)
    assert.ok(Math.max(...v)-Math.min(...v)<=1)
   }
  }
 })
}
test('60 • 两彩自动化先留档再结算，拒绝改号、改分和越期补录',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'workbench-60-'))
 try{
  const fn=n=>path.join(dir,n+'.json'),write=(n,a)=>fs.writeFileSync(fn(n),JSON.stringify(a))
  const h=Object.fromEntries(games.map(g=>[g,clipped(g)]))
  write('history',h)
  const t=new Date('2026-12-25T10:00:00+08:00')
  run(t,dir)
  const rs=read(fn('research'))
  assert.equal(rs.records.length,2)
  for(const r of rs.records){
   const a=h[r.game]
   assert.ok(r.study60,r.studyError60)
   assert.equal(verify60(r,a),null)
   const bad=structuredClone(r);bad.study60.data.plans.G.slots[0].main[0]=44
   assert.throws(()=>verify60(bad,a))
   const late=structuredClone(r);late.createdAt=new Date(drawDeadline(r.game,r.targetDate)).toISOString()
   assert.throws(()=>freeze60(late,a,decide56(a,r.game)))
  }
  run(t,dir);assert.deepEqual(read(fn('research')),rs)
  const copy=structuredClone(rs)
  for(const r of copy.records)delete r.study60
  write('research',copy);run(t,dir)
  assert.deepEqual(read(fn('research')),copy)
  write('research',rs)
  for(const r of rs.records){
   const a=h[r.game]
   a.unshift({...a[20],issue:String(+r.baseIssue+1),date:r.targetDate})
  }
  write('history',h)
  run(new Date('2026-12-27T23:45:00+08:00'),dir)
  const settled=read(fn('research')).records
  for(const r of rs.records){
   const q=settled.find(v=>v.id===r.id)
   assert.equal(q.status,'settled')
   assert.deepEqual(q.study60,r.study60)
   assert.deepEqual(q.picks,r.picks)
   assert.deepEqual(q.hits60,verify60(q,h[q.game]))
   const bad=structuredClone(q);bad.hits60.Z.peak=50
   assert.throws(()=>verify60(bad,h[q.game]))
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('60 • 两彩入口、走势、历史复盘及离线资源保留',()=>{
 const index=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8')
 for(const id of ['lab60','lab58','trendCanvas','history','kill','patternPanel','wideTrendPanel'])assert.ok(index.includes('id="'+id+'"'))
 for(const f of ['compare60.html','compare60.css','method60.js','stats60.js','panel60.js','app.js?v=18.60','styles.css?v=18.60'])assert.ok(sw.includes(f)&&fs.existsSync(f.split('?')[0]))
})

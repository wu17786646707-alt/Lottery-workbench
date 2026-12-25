import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import {verify56} from './live56.js'
import {inputs58} from './inputs58.js'
import {run} from './automation_research.mjs'
import {checkFour59,plan59,tally59,freeze59,verify59} from './bridge59.js'
import {results59,now59,stat59} from './view59.js'
import {stats59} from './stats59.js'
import {combinations47,key47,expand47} from './combo47.js?v=18.48'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const raw=read('history.json'),old=raw.ssq.filter(t=>t.issue<='2026147')
const lock=read('research.json').records.find(t=>t.id==='d09f30f0')
const d={issue:'2026148',date:'2026-12-24',main:[4,13,19,22,23,29],extra:[13]}
test('59 • 本期归档和开奖后演示严格分开，已交叉核实的开奖号只用于结算',()=>{
 const r=structuredClone(lock)
 assert.ok(r)
 // This fixture reuses the pre-draw fields of the original lock without saving anything.
 const rows=r.status==='settled'?[d,...old]:old
 const run56=verify56(r,rows)
 assert.ok(run56)
 assert.throws(()=>freeze59(r,old,run56))
 assert.equal(r.study59,undefined)
 const x=inputs58(old,'ssq',run56),before=JSON.stringify(x)
 const p=plan59(x),a=tally59(p,d)
 assert.equal(JSON.stringify(x),before)
 assert.deepEqual(a.comp,[4,0])
 assert.deepEqual(a.V.hits,[[1,0],[0,0],[0,0]])
 assert.deepEqual(p.checks.V.hist,[1,40,29,0,0])
 assert.deepEqual(p.checks.H.hist,[0,0,0,40,30])
 assert.deepEqual(a.H.hits,[[1,0],[3,1],[4,0]])
 assert.equal(a.H.joint[1],0)
 assert.equal(p.checks.H.unique,59)
 assert.deepEqual(p.plans.Y.map(t=>t.main),p.plans.D.map(t=>t.main))
 for(const [k,s] of Object.entries(p.plans)){
  assert.equal(new Set([...expand47(p.c,'ssq').keys,...s.map(key47)]).size,59)
  assert.equal(JSON.stringify(s),JSON.stringify(plan59(x).plans[k]))
 }
 assert.throws(()=>plan59({...x,g:'dlt'}))
 assert.throws(()=>tally59(p,{...d,extra:[0]}))
 assert.ok(now59(r,old).includes('不补录'))
 assert.match(stat59(),/3484/)
 assert.equal(stats59.all.n,old.length-60)
})
test('59 • 穷举主八红的 70 种取四和全部 70 种锚点选择，检验单张而非并集',()=>{
 const main=[1,2,3,4,5,6,7,8]
 for(const a of combinations47(main,4)){
  const slots=[[...a,29,30],main.filter(n=>![a[0],a[3]].includes(n)),main.filter(n=>![a[1],a[2]].includes(n))].map(main=>({main}))
  assert.deepEqual(checkFour59({main},slots),[0,0,0,40,30])
 }
})
test('59 • 临时目录模拟新建、重复执行、修改号码和结算，旧单不回填，大乐透不变',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'audit59-'))
 try{
  const fp=n=>path.join(dir,n+'.json'),write=(n,v)=>fs.writeFileSync(fp(n),JSON.stringify(v))
  const h={ssq:[{...old[0],...d},...old],dlt:raw.dlt.filter(t=>t.issue<='2026147')}
  const t=new Date('2026-12-25T12:00:00+08:00')
  write('history',h);run(t,dir)
  const first=read(fp('research')),r=first.records.find(t=>t.game==='ssq')
  assert.ok(r&&r.study59,r?.studyError59)
  assert.ok(first.records.filter(t=>t.game==='dlt').every(t=>!t.study59))
  assert.equal(verify59(r,h.ssq),null)
  assert.ok(now59(r,h.ssq,t.getTime()).includes('独立留档'))
  run(t,dir);assert.deepEqual(read(fp('research')),first)
  const bare=structuredClone(first);delete bare.records.find(t=>t.game==='ssq').study59
  write('research',bare);run(t,dir)
  assert.equal(read(fp('research')).records.find(t=>t.game==='ssq').study59,undefined)
  write('research',first)
  const bad=structuredClone(r);bad.study59.data.plans.H[1].main[0]=99
  assert.throws(()=>verify59(bad,h.ssq))
  h.ssq.unshift({...old[11],date:r.targetDate,issue:'2026149'})
  write('history',h)
  const t2=new Date('2026-12-27T23:00:00+08:00')
  run(t2,dir)
  const rs=read(fp('research')),q=rs.records.find(z=>z.id===r.id)
  assert.equal(q.status,'settled')
  assert.deepEqual(q.study59,r.study59)
  assert.deepEqual(q.picks,r.picks)
  assert.deepEqual(q.joint,r.joint)
  assert.deepEqual(verify59(q,h.ssq),q.hits59)
  assert.match(results59([{q}],h.ssq),/通过独立核验 1 期/)
  const alt=structuredClone(q);alt.hits59.H.keep=9
  assert.throws(()=>verify59(alt,h.ssq))
  run(t2,dir);assert.deepEqual(read(fp('research')),rs)
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

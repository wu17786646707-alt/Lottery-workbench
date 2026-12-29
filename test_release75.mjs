import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build75} from './source75.js'
import {build69} from './source69.js'
import {makeRecord75,verify75,RULE75} from './records75.js'
import {verify69} from './records69.js'
import {issueContext,drawDeadline} from './issue-context.js'
import {board50} from './board56.js'
import {expand73} from './trial73.mjs'
import {inspect75,detail75,panel75,results75} from './explain75.js'
import {lock62} from './model62.js'
const read=n=>JSON.parse(fs.readFileSync(n+'.json'))
const H=read('history'),L=read('research'),B=read('health')
const at=new Date('2026-12-29T00:55:00Z')
const slice=(g,issue)=>H[g].filter(d=>d.issue<=issue)
const games=['ssq','dlt']
test('75 · 任意历史推荐均不改变两彩的基础分、排序、入选、三单或原档编号',()=>{
 for(const g of games){
  const rows=slice(g,'2026149'),target=g==='ssq'?'2026-12-29':'2026-12-30'
  const seed=build75(rows,g),used=Array.from({length:3},(_,i)=>({issue:rows[i].issue,...seed.plan.comp}))
  assert.deepEqual(seed,build75(rows,g,used))
  assert.deepEqual(seed.plan,build69(rows,g,[]).plan)
  const first=makeRecord75(g,rows,target,at),next=makeRecord75(g,rows,target,at,used)
  assert.deepEqual(first,next);assert.ok(!('memory69' in first));assert.ok(verify75(first,rows,L.records))
  assert.ok(!verify75({...first,memory69:[]},rows))
  assert.equal(expand73(seed.plan,g).length,g==='ssq'?59:66)
  for(const f of [...seed.facts.main,...seed.facts.extra])assert.equal(f.penalty,0)
  assert.ok(seed.plan.comp.main.filter(n=>rows[0].main.includes(n)).length<=2)
  assert.ok(new Set(seed.plan.comp.extra.map(n=>n%2)).size===2)
  assert.ok(seed.plan.comp.main.length>3&&seed.plan.comp.extra.length>1)
 }
})
test('75 · 26149 事后复算及每个号码的决策路径对应真实计算',()=>{
 const r=L.records.find(t=>t.id==='4d48a407')
 assert.ok(verify69(r,H.dlt,L.records))
 const z=inspect75('dlt',H,L,B,r,at)
 assert.equal(z.isNew,false)
 const f=z.run.facts.main.find(t=>t.n===23)
 assert.equal(f.rank,17);assert.equal(f.score,.35)
 assert.ok(z.run.plan.big.main.includes(23)&&!z.run.plan.mid.main.includes(23))
 assert.match(detail75(z,'main',23),/0.120/)
 assert.match(detail75(z,'extra',6),/0.480/)
 assert.ok(z.run.plan.comp.extra.includes(6))
 assert.deepEqual(z.run.plan.comp.main.filter(n=>r.actual.main.includes(n)),[1,18])
 assert.match(panel75(z),/旧期按新版事后重算/)
 for(const steps of Object.values(z.run.trace))for(const s of steps){
  const eligible=s.candidates.filter(t=>!t.reason)
  for(const t of eligible)assert.ok(Math.abs(t.score-t.district-t.parity-t.size-t.cool-t.spread-t.value)<1e-12)
  assert.equal(s.winner,eligible.sort((a,b)=>b.value-a.value)[0].n)
 }
})
test('75 · 本期入口、逐球页、缓存、开奖时限、篡改与旧单拦截',()=>{
 const sw=fs.readFileSync('sw.js','utf8')
 for(const fn of ['source75.js','records75.js','study75.js','explain75.html','explain75.js?v=18.75','rays67.js'])assert.ok(sw.includes(fn))
 for(const g of games){
  const rows=slice(g,'2026149'),target=g==='ssq'?'2026-12-29':'2026-12-30'
  const r=makeRecord75(g,rows,target,at)
  r.shape62=lock62(r,rows)
  const log={records:[r]},meta={games:{[g]:{latestIssue:r.baseIssue,activePlan:{...r,rule:RULE75}}}}
  const b=board50(g,rows,log,meta,at)
  assert.equal(b.ref,r.id);assert.equal(b.lock.version,'V18.75')
  const z=inspect75(g,{[g]:rows},log,meta,r,at)
  assert.match(panel75(z),/新版已核验/)
  assert.match(results75(g),/近 600 期/)
  for(const s of ['main','extra'])for(const f of z.run.facts[s])assert.match(detail75(z,s,f.n),/历史推荐影响/)
  const late=new Date(drawDeadline(g,target))
  assert.throws(()=>inspect75(g,{[g]:rows},log,meta,r,late))
  assert.ok(!issueContext(g,rows,log,late).canRecommend)
  assert.ok(!issueContext(g,rows,{records:[{...r,policy:'old'}]},at).canRecommend)
  assert.ok(!issueContext(g,rows,{records:[r,r]},at).canRecommend)
  r.joint.stages[2].main[0]=99
  assert.ok(!verify75(r,rows));assert.ok(board50(g,rows,log,meta,at).pause)
 }
})
test('75 · 真实迁移结果无双重原单或旧规则回退',()=>{
 for(const g of games){
  const active=B.games[g].activePlan
  if(!active)continue
  assert.equal(active.rule,RULE75)
  const pending=L.records.filter(t=>t.status==='pending'&&t.game===g)
  assert.equal(pending.length,1)
  const r=pending[0]
  assert.equal(r.id,active.id);assert.ok(verify75(r,H[g]))
  const d=new Date(r.createdAt)
  const view=board50(g,H[g],L,B,d)
  assert.equal(view.ref,r.id)
  if(r.replaces)assert.ok(view.former)
  const z=inspect75(g,H,L,B,r,d)
  if(r.replaces?.policy?.includes('18.69'))assert.ok(z.prior)
  assert.deepEqual(z.run.plan,view.engine.plan)
 }
})

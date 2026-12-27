// Replay the upgrade from a fixed draw boundary. All writes, including the
// synthetic 149th draws below, stay inside disposable directories.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {run} from './automation_research.mjs'
import {stats60} from './stats60.js'
import {RULE56,verify56} from './live56.js'
import {RULE69,makeRecord69,verify69} from './records69.js'
import {verify62} from './model62.js'
import {board50} from './board56.js'
import {match62} from './match62.js'
import {render61} from './focus61.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'

const games=['ssq','dlt']
const target={ssq:'2026-12-27',dlt:'2026-12-28'}
const time=new Date('2026-12-27T09:15:00+08:00')
const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const pending=(log,g)=>log.records.filter(r=>r.game===g&&r.status==='pending')
const settled=log=>log.records.filter(r=>r.status==='settled')
function temporary(check){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'upgrade70-'))
 const file=name=>path.join(root,name+'.json')
 const write=(name,x)=>fs.writeFileSync(file(name),JSON.stringify(x))
 const tick=now=>{run(now,root);return load(file('research'))}
 try{return check({write,tick,read:name=>load(file(name))})}
 finally{fs.rmSync(root,{recursive:true,force:true})}
}
// Regenerate both legacy plans before the policy switch. Never depend on
// whether the live log still holds a pending plan or has already settled it.
let seed
function fixture(){
 if(!seed)seed=temporary(({write,tick})=>{
  const data=load('history.json')
  const h=Object.fromEntries(games.map(g=>[g,[stats60[g].endCheck,...data[g].filter(d=>d.issue<stats60[g].endCheck.issue)]]))
  const log=load('research.json')
  write('research',{schema:log.schema,records:settled(log).filter(r=>r.actual.date<='2026-12-24')})
  write('history',h)
  tick(new Date('2026-12-25T17:20:00+08:00'))
  h.dlt.unshift({issue:'2026148',date:'2026-12-26',main:[4,10,23,28,33],extra:[4,9]})
  write('history',h)
  const before=tick(new Date('2026-12-26T23:40:00+08:00'))
  for(const g of games){
   const [old]=pending(before,g)
   assert.equal(old.policy,RULE56)
   assert.equal(old.targetDate,target[g])
   assert.ok(verify56(old,h[g]))
  }
  return {h,before}
 })
 return structuredClone(seed)
}
function addMockDraws(h){
 for(const g of games){
  const {main,extra}=h[g][12]
  h[g].unshift({issue:'2026149',date:target[g],main,extra})
 }
}

test('70 • 双彩在开奖前只换一次，保留完整原档，首页和形态页与新版独立重算一致',()=>temporary(({write,tick,read})=>{
 const {h,before}=fixture()
 write('history',h);write('research',before)
 const active=tick(time)
 assert.deepEqual(settled(active),settled(before))
 assert.equal(active.records.length,before.records.length)
 assert.equal(active.superseded?.length,2)
 const expected={
  ssq:{main:[6,9,10,14,17,19,29,30],extra:[2,13]},
  dlt:{main:[10,11,12,19,24,27,29],extra:[3,4,9]}
 }
 for(const g of games){
  const [old]=pending(before,g)
  assert.deepEqual(active.superseded.filter(x=>x.game===g),[old])
  assert.ok(!active.records.some(x=>x.id===old.id))
  const entries=active.records.filter(x=>x.game===g&&x.targetDate===target[g])
  assert.equal(entries.length,1)
  assert.equal(active.summary[g].pending,1)
  const r=entries[0],fresh=makeRecord69(g,h[g],target[g],time,before.records)
  assert.equal(r.status,'pending')
  assert.equal(r.policy,RULE69)
  assert.equal(r.createdAt,time.toISOString())
  assert.equal(r.id,fresh.id)
  assert.equal(r.replaces?.id,old.id)
  const stamp=read('health').games[g].activePlan
  assert.equal(stamp?.id,r.id)
  assert.equal(stamp.rule,r.policy)
  assert.deepEqual(r.joint,fresh.joint)
  assert.deepEqual(r.joint.stages[2],expected[g])
  assert.notDeepEqual(r.joint.stages[2],old.joint.stages[2])
  assert.deepEqual(r.memory69.map(m=>m.issue),['2026148','2026147','2026146'])
  assert.equal(verify62(r,h[g]),null)
  const {plan}=verify69(r,h[g],active.records)
  const home=board50(g,h[g],active,read('health'),time)
  const detail=match62(g,h[g],active,read('health'),0,time)
  assert.equal(home.ref,r.id)
  assert.equal(detail?.id,r.id)
  for(const k of ['big','mid','comp','singles'])assert.deepEqual(detail[k],plan[k])
  assert.deepEqual(home.lock.comp,plan.comp)
  assert.deepEqual(home.lock.singles,plan.singles)
  const html=render61(home,h[g],r)
  assert.ok(html.includes('data-ref61="'+r.id+'"'))
  const copy=html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)?.[1]||''
  assert.ok(copy.includes(r.id)&&!copy.includes(old.id))
  const format=a=>a.map(n=>String(n).padStart(2,'0')).join(' ')
  for(const p of [plan.comp,...plan.singles])assert.ok(copy.includes(format(p.main)+' + '+format(p.extra)))
  assert.doesNotMatch(render61(home,h[g],old),/data-copy50/)
 }
 assert.deepEqual(tick(new Date(+time+60000)),active)
 for(const g of games)assert.equal(read('health').games[g].activePlan?.id,pending(active,g)[0].id)
 addMockDraws(h);write('history',h)
 const after=new Date('2026-12-28T23:00:00+08:00'),next=tick(after)
 assert.deepEqual(next.superseded,active.superseded)
 for(const g of games){
  const [current]=pending(active,g)
  const closed=next.records.filter(r=>r.game===g&&r.targetDate===target[g])
  assert.equal(closed.length,1)
  assert.equal(closed[0].status,'settled')
  assert.equal(closed[0].id,current.id)
  assert.deepEqual(closed[0].joint,current.joint)
  assert.ok(verify69(closed[0],h[g],next.records))
  assert.equal(next.summary[g].settled,active.summary[g].settled+1)
  assert.equal(pending(next,g).length,1)
  const [future]=pending(next,g)
  assert.equal(future.policy,RULE69)
  assert.equal(future.targetDate,nextRegularDate(g,target[g]))
  assert.deepEqual(future.memory69,[{issue:'2026149',...current.joint.stages[2]},...current.memory69.slice(0,2)])
  assert.ok(verify69(future,h[g],next.records))
  assert.equal(board50(g,h[g],next,read('health'),after).ref,future.id)
  assert.equal(match62(g,h[g],next,null,1,after)?.id,current.id)
 }
 assert.deepEqual(tick(new Date(+after+60000)),next)
}))

test('70 • 旧记录被改动、同期开奖重复或归档格式错误时不覆盖原数据',()=>temporary(({write,tick,read})=>{
 const {h,before}=fixture()
 write('history',h)
 const corrupt=structuredClone(before)
 pending(corrupt,'ssq')[0].joint.stages[2].main.reverse()
 corrupt.records.push(structuredClone(pending(corrupt,'dlt')[0]))
 write('research',corrupt)
 const unchanged=tick(time)
 assert.deepEqual(unchanged,corrupt)
 const report=read('health')
 for(const g of games){
  assert.ok(!report.games[g].activePlan)
  assert.ok(report.alerts.some(text=>text.includes(g)))
 }
 before.superseded={broken:true}
 write('research',before)
 assert.throws(()=>tick(time))
 assert.deepEqual(read('research'),before)
}))

test('70 • 开奖临界时刻或结果迟到时不倒改旧单，同一轮另一彩种仍独立升级',()=>temporary(({write,tick})=>{
 const {h,before}=fixture()
 write('history',h);write('research',before)
 const boundary=new Date(drawDeadline('ssq',target.ssq))
 const mixed=tick(boundary)
 assert.deepEqual(pending(mixed,'ssq'),pending(before,'ssq'))
 assert.deepEqual(mixed.superseded,pending(before,'dlt'))
 assert.equal(pending(mixed,'dlt')[0]?.policy,RULE69)
 assert.equal(match62('ssq',h.ssq,mixed,null,0,boundary),null)
 // Both deadlines passed, but neither result has arrived yet.
 write('research',before)
 const late=new Date('2026-12-28T23:00:00+08:00')
 const waiting=tick(late)
 assert.deepEqual(waiting.records,before.records)
 assert.equal(waiting.superseded?.length??0,0)
 addMockDraws(h);write('history',h)
 const result=tick(late)
 assert.equal(result.superseded?.length??0,0)
 for(const g of games){
  const [old]=pending(before,g)
  const r=result.records.find(x=>x.id===old.id)
  assert.equal(r?.status,'settled')
  assert.equal(r.policy,RULE56)
  assert.deepEqual(r.joint,old.joint)
  assert.ok(verify56(r,h[g]))
  const [newPlan]=pending(result,g)
  assert.equal(newPlan.policy,RULE69)
  assert.deepEqual(newPlan.memory69[0],{issue:'2026149',...old.joint.stages[2]})
 }
}))

test('70 • 规则不一致和混用本机缓存时不提供旧方案，新单包含同额对照并可独立校验',()=>temporary(({write,tick,read})=>{
 const {h,before}=fixture()
 write('history',h);write('research',before)
 const active=tick(time)
 for(const g of games){
  const [r]=pending(active,g)
  const [legacy]=pending(before,g)
  const rows=h[g]
  const current=board50(g,rows,active,read('health'),time)
  const html=render61(current,rows,r)
  assert.match(html,/升级后已重算/)
  assert.match(html,/data-archive70/)
  assert.ok(html.includes(legacy.id))
  assert.ok(board50(g,rows,before,null,time).pause)
  assert.equal(match62(g,rows,before,null,0,time),null)
  assert.ok(board50(g,rows,{records:[]},null,time).pause)
  const mixed=read('health')
  mixed.games[g].activePlan.id=legacy.id
  assert.ok(board50(g,rows,active,mixed,time).pause)
  const rand=r.compoundPicks.filter(p=>p.mode==='random')
  assert.equal(rand.length,1)
  for(const field of ['main','extra'])assert.equal(rand[0][field].length,r.joint.stages[2][field].length)
  assert.equal(rand[0].cost,r.compoundPicks[0].cost)
  const altered=structuredClone(r)
  altered.compoundPicks.at(-1).cost++
  assert.equal(verify69(altered,rows,active.records),null)
  altered.compoundPicks.pop()
  assert.equal(verify69(altered,rows,active.records),null)
 }
}))

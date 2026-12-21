import {RULE54,verify54} from './live54.js';
import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {decide48,ensure48,prior48,RULE48,coverage48} from './five48.js'
import {verify48,analysis48,reason48} from './view48.js'
import {stageFlow} from './stage-flow.js'
import {jointText,jointCard} from './joint-view.js'
import {run} from './automation_research.mjs'
import {distribution48,encode,binLabel,ledger48,total} from './dist48.js'
import {types47,key47,expand47,ticket47} from './combo47.js'
import {counts48} from './theory48.js'
import {researcherPlan} from './selection-engine.js'
import {selectCompound,COMPOUND_TYPES} from './decision-engine.js'
import {issueContext} from './issue-context.js'
const h=JSON.parse(fs.readFileSync('history.json')),log=JSON.parse(fs.readFileSync('research.json'))
for(const [g,base,expected] of [['ssq','2026145',59],['dlt','2026144',66]]){
 const rows=h[g].filter(r=>r.issue<=base)
 test(g+' · exact distribution, history-only Brier and matched transitions',()=>{
  const dist=distribution48(rows,g),state=ledger48(g)
  for(const row of [...rows].reverse()){
   assert.deepEqual(encode(row.main,g).map((u,i)=>binLabel(g,i,u)),types47(row.main,g))
   state.push(row)
  }
  assert.deepEqual(state.read(),dist)
  for(const [i,d] of dist.dims.entries()){
   assert.equal(total(counts48[g][i]),g==='ssq'?1107568:324632)
   assert.ok(Math.abs(total(d.target)-1)<1e-9)
   const matching=rows.slice(1).filter(r=>encode(r.main,g)[i]===d.from)
   assert.equal(matching.length,d.n)
   assert.equal(total(d.counts),d.n)
   if(!d.active)assert.deepEqual(d.target,d.base)
  }
  if(g==='ssq')assert.deepEqual(dist.dims.map(q=>q.n),[243,815,882,1394,336])
  assert.throws(()=>decide48([rows[0],...rows.slice(2)],g))
  assert.throws(()=>decide48(rows.slice(1),g,{book:dist}))
 })
 test(g+' · separation of archived, simulated and newly published decisions',()=>{
  const snapshots=structuredClone(rows)
  const previous=prior48(log.records,g,rows[0])
  const {joint:j}=decide48(rows,g,{previous})
  assert.deepEqual(snapshots,rows)
  assert.equal(ensure48(j,g),expected)
  assert.equal(j.five.result.repeat.previous?.issue,base)
  assert.deepEqual(j,decide48(rows,g,{previous}).joint)
  const rec={game:g,baseIssue:base,targetDate:g==='ssq'?'2026-12-20':'2026-12-19',joint:j,status:'pending'}
  assert.match(analysis48(j,g),/05　组合取舍/)
  assert.ok(jointCard(rec).includes(jointText(rec)))
  assert.ok(stageFlow(rec).includes('精选分支'))
  const proof=verify48(rec,h[g])
  assert.ok(proof)
  for(let i=0;i<3;i++)for(const key of ['main','extra'])for(let n=1;n<=(key==='main'?(g==='ssq'?33:35):(g==='ssq'?16:12));n++){
   const body=reason48(j,i,key,n,proof)
   assert.doesNotMatch(body,/undefined|NaN|未能完整核对/)
   assert.ok(body.includes('正式排除')||body.includes('综合分'))
  }
  const altered=structuredClone(rec)
  altered.joint.five.result.main.pick.pop()
  assert.equal(verify48(altered,rows),null)
  const duplicate=structuredClone(j)
  duplicate.review.panel[0][3].main=j.stages[2].main.slice(0,g==='ssq'?6:5)
  assert.throws(()=>ensure48(duplicate,g))
  const v=decide48(rows,g,{previous:{issue:base,main:decide48(rows,g).joint.stages[2].main}}).joint.five.result.repeat
  assert.notEqual(v.delta,null)
  assert.equal(v.changed,v.delta<=.01)
  assert.equal(issueContext(g,rows,null,new Date((g==='ssq'?'2026-12-20T13:15':'2026-12-19T13:25')+':00Z')).canRecommend,false)
 })
 test(g+' · shape coverage agrees with full expansion and exact dedup',()=>{
  for(let i=1;i<=30;i++){
   const past=rows.slice(i),d=rows[i-1],dist=distribution48(past,g)
   const {joint:j}=decide48(past,g,{book:dist,previous:prior48(log.records,g,past[0])})
   assert.equal(ensure48(j,g),expected)
   const m=coverage48(j.stages[2].main,g,dist.dims),{keys,shapes}=expand47(j.stages[2],g)
   assert.equal(m.count,shapes.length)
   for(const [k,v] of m.hist.entries())for(const [a,x] of v.entries())assert.equal(x,shapes.filter(t=>t[k]===binLabel(g,k,a)).length)
   for(const chain of j.review.panel){assert(!keys.has(key47(chain[3])));keys.add(key47(chain[3]))}
   assert.equal(keys.size,expected)
   assert.doesNotMatch(analysis48(j,g,d),/NaN|undefined/)
  }
 })
}
test('V18.47 pending locks are byte-stable, new lock is deterministic and settles with same four tickets',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lock48-'))
 try{
  const history=Object.fromEntries(['ssq','dlt'].map((g,i)=>[g,h[g].filter(q=>q.issue<=(i?'2026144':'2026145'))]))
  const out=dir+'/research.json',draw=dir+'/history.json',now=new Date('2026-12-19T02:00:00Z')
  const records=log.records.filter(r=>r.game==='ssq'?r.baseIssue<'2026146':r.baseIssue<'2026145').map(r=>{
   const t=structuredClone(r)
   if(t.baseIssue===history[t.game][0].issue){t.status='pending';delete t.actual}
   return t
  })
  fs.writeFileSync(draw,JSON.stringify(history))
  fs.writeFileSync(out,JSON.stringify({...log,records}))
  const raw=fs.readFileSync(out,'utf8')
  run(now,dir);assert.equal(fs.readFileSync(out,'utf8'),raw)
  fs.writeFileSync(out,JSON.stringify({...log,records:records.filter(r=>r.status!=='pending')}))
  run(now,dir)
  const after=fs.readFileSync(out,'utf8'),fresh=JSON.parse(after).records.filter(r=>r.status==='pending')
  assert.equal(fresh.length,2)
  run(now,dir);assert.equal(fs.readFileSync(out,'utf8'),after)
  for(const rec of fresh){
   const g=rec.game
   assert.equal(rec.policy,RULE54)
   assert.ok(verify54(rec,history[g]))
   assert.deepEqual(rec.shadow51,rec.joint.retention.shadow)
   for(const [i,mode] of ['analyst','veteran','trend'].entries()){
    const x=researcherPlan(history[g],g,mode,rec)
    assert.equal(ticket47(x.single),ticket47(rec.joint.review.panel[i][3]))
    assert.equal(ticket47(x.compound),ticket47(rec.joint.review.panel[i][2]))
    for(const type of COMPOUND_TYPES[g])assert.ok(selectCompound(history[g],g,x.compound,type))
   }
  }
  // Replay a known draw without exposing the target while constructing the earlier lock.
  const filtered=Object.fromEntries(['ssq','dlt'].map(g=>[g,history[g].slice(1)]))
  fs.writeFileSync(draw,JSON.stringify(filtered));fs.unlinkSync(out)
  run(new Date('2026-12-16T02:00:00Z'),dir)
  const prior=JSON.parse(fs.readFileSync(out)).records
  fs.writeFileSync(draw,JSON.stringify(history));run(now,dir)
  const settled=JSON.parse(fs.readFileSync(out)).records
  assert.equal(prior.length,2)
  for(const r of prior){
   const t=settled.find(v=>v.id===r.id)
   assert.deepEqual(t.joint,r.joint);assert.equal(t.status,'settled')
   assert.deepEqual(t.picks,r.picks);assert.equal(t.jointHits.length,4)
   assert.ok(verify54(t,history[r.game]))
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

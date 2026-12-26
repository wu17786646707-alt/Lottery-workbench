import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {decide56,RULE56,verify56,sets56} from './live56.js'
import {allowed52,tally52} from './gate52.js'
import {expand47,key47} from './combo47.js?v=18.48'
import {board50,html50} from './board56.js'
import {stageFlow} from './stage-flow.js'
import {run} from './automation_research.mjs'
import {audit56,overview56,compare56} from './review56.js'
import {stats56} from './stats56.js'
import {live55} from './report55.js'
import {lossModel} from './dlt-loss551.js'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const raw=read('history.json')
const actual={issue:'2026146',date:'2026-12-21',main:[2,11,15,21,25],extra:[2,12]}
const z={dlt:[actual,...raw.dlt.filter(x=>x.issue<'2026146')],ssq:raw.ssq.filter(x=>x.issue<='2026146')}
const now=new Date('2026-12-22T00:45:00+08:00'),finish=new Date('2026-12-23T23:25:00+08:00')
const games=['dlt','ssq']
const bundle=(j,g)=>{
 const {keys}=expand47(j.stages[2],g)
 for(const p of j.review.panel)keys.add(key47(p[3]))
 return keys
}
for(const g of games)test(g+' 56 • independent prior-only decisions, same legal budget and no lost combinations',()=>{
 const rows=z[g]
 for(const i of [0,1,4,17,29,103,rows.length-61]){
  const past=rows.slice(i+1),draw=rows[i],r=decide56(past,g),j=r.joint,b=r.baseline
  assert.ok(allowed52(j.lab56.path,g)&&allowed52(b.stages,g))
  assert.deepEqual(j.stages.slice(0,3),b.stages.slice(0,3))
  assert.deepEqual(j.review.panel.slice(1),b.review.panel.slice(1))
  assert.deepEqual(j.stages[3],j.lab56.meta.replace?j.lab56.path[3]:b.stages[3])
  for(const s of ['main','extra']){
   const q=r.z.detail[s]
   for(const t of [q.o,q.m]){
    assert.equal(t.uncovered.length,Math.max(0,t.priority.length-t.out.length))
    assert.ok(!t.out.includes(j.exclusions[s][0].number))
   }
   assert.deepEqual(q.by.slice(1).map(x=>x.freq),q.by.slice(1).map(x=>[10,20,30].map(k=>past.slice(0,k).filter(d=>d[s].includes(x.n)).length)))
  }
  const was=bundle(b,g),next=bundle(j,g)
  assert.ok([...was].every(x=>next.has(x)))
  assert.equal(next.size,was.size+Number(j.lab56.meta.replace))
  assert.equal(j.lab56.meta.after,next.size)
  const proof=compare56(g,draw,r.old,past)
  assert.doesNotMatch(proof,/undefined|NaN|Infinity/)
 }
 const s=stats56[g]
 for(const key of ['A','X'])for(let i=0;i<4;i++)assert.equal(s[key][i].both,s.segments.reduce((a,q)=>a+q[key][i].both,0))
 assert.equal(s.distinct[1]-s.distinct[0],s.net)
 assert.equal(s.n,g==='dlt'?2903:3483)
 assert.doesNotMatch(overview56(g),/undefined|NaN|Infinity/)
})
test('56 • DLT diagnosis, no cross-pool credit and no result in the training array',()=>{
 const past=z.dlt.slice(1),v=decide56(past,'dlt'),hits=tally52(actual,sets56(v.joint))
 assert.deepEqual(hits.branch,[[5,2],[5,1],[2,0],[1,0]])
 assert.deepEqual(hits.actual,[[3,1],[1,1],[1,1],[1,0]])
 assert.ok(!v.z.path[1].extra.includes(12))
 assert.equal(v.joint.lab54.base,'2026145')
})
test('56 • double install, pre-existing SSQ lock and settled 26146 retain original tickets',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'locks56-'))
 try{
  const f=path.join(root,'research.json'),records=read('research.json').records
  const before=records.filter(t=>t.id==='dc42e0ae'||t.id==='4dbd2456')
  assert.equal(before.length,2)
  // Reconstruct the pending test fixture if running this test after settlement.
  for(const t of before){
   t.status='pending'
   for(const k of ['actual','outcome','compoundOutcome','jointHits','audit','firstSettledAt'])delete t[k]
  }
  const prior=records.find(r=>r.game==='ssq'&&r.actual?.issue==='2026146')
  assert.ok(prior)
  fs.writeFileSync(f,JSON.stringify({schema:'lottery-public-research-v1',records:[prior,...before]}))
  fs.writeFileSync(path.join(root,'history.json'),JSON.stringify(z))
  run(now,root)
  const snap=read(f)
  for(const t of before){
   const r=snap.records.find(v=>v.id===t.id)
   assert.deepEqual(r.picks,t.picks);assert.deepEqual(r.joint,t.joint)
   assert.deepEqual(r.compoundPicks,t.compoundPicks)
   assert.equal(r.status,t.game==='dlt'?'settled':'pending')
  }
  assert.equal(snap.records.filter(r=>r.game==='dlt'&&r.status==='pending').length,1)
  const b=board50('ssq',z.ssq,snap,null,now)
  assert.equal(b.current,false);assert.equal(b.ref,'dc42e0ae')
  assert.ok(html50(b).includes('V18.56 试算'))
  run(now,root)
  assert.deepEqual(read(f),snap)
 }finally{fs.rmSync(root,{force:true,recursive:true})}
})
test('56 • both games lock once, survive settlement and reject altered archives or subsequent lookahead',()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'research56-'))
 try{
  const h=path.join(folder,'history.json'),log=()=>read(path.join(folder,'research.json'))
  fs.writeFileSync(h,JSON.stringify(z));run(now,folder)
  const before=log(),later={}
  for(const g of games){
   const r=before.records.find(t=>t.game===g)
   assert.equal(r.policy,RULE56)
   assert.ok(verify56(r,z[g]))
   assert.ok(!r.studyError55)
   const b=board50(g,z[g],before,null,now)
   if(g==='dlt'){
    assert.deepEqual(b.publication68.flags,['parity'])
    assert.match(html50(b),/后区.*全偶/)
    assert.doesNotMatch(html50(b),/data-copy50/)
   }else{
    assert.ok(b.current&&!b.pause)
    assert.ok(html50(b).includes('补位精选'))
   }
   assert.ok(stageFlow(r,{rows:z[g]}).includes('补位单式'))
   assert.doesNotMatch(live55(g,z[g],before,null,now),/NaN|undefined/)
   for(const change of [t=>t.joint.lab56.path[1].main.reverse(),t=>t.picks[0].main[0]=99,t=>t.study55.sources[0][0].push(999),t=>t.createdAt=finish.toISOString(),t=>t.compoundPicks[0].bets++,t=>t.policy='unknown']){
    const altered=structuredClone(r);change(altered);assert.equal(verify56(altered,z[g]),null)
   }
   // Synthetic future row exists only in this test directory. It never enters the site's data.
   later[g]=[{issue:'2026147',date:r.targetDate,main:z[g][10].main,extra:z[g][10].extra},...z[g]]
  }
  fs.writeFileSync(h,JSON.stringify(later))
  run(finish,folder)
  const after=log()
  for(const q of before.records){
   const r=after.records.find(t=>t.id===q.id),g=r.game
   assert.equal(r.status,'settled')
   assert.deepEqual(r.joint,q.joint);assert.deepEqual(r.picks,q.picks)
   assert.ok(verify56(r,later[g]))
   assert.ok(audit56(g,later[g],after,+finish).includes('通过复核 1 期'))
   assert.ok(audit56(g,later[g],{records:[r,r]},+finish).includes('通过复核 0 期'))
   if(g==='dlt')assert.ok(lossModel(later[g],after,+finish).tagged)
   const bad=structuredClone(r);bad.hits56.actual[0][0]++
   assert.equal(verify56(bad,later[g]),null)
  }
 }finally{fs.rmSync(folder,{force:true,recursive:true})}
})

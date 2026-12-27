// Fixed historical cutoffs. Nothing in these tests writes to the real site log.
// The two future draws used for settlement below exist only in a temporary copy.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {rank69,build69,spread69} from './source69.js'
import {makeRecord69,verify69,memory69,RULE69,release69} from './records69.js'
import {board50} from './board56.js'
import {render61} from './focus61.js'
import {match62} from './match62.js'
import {run} from './automation_research.mjs'
import {officialExclusions} from './engine.js'
import {verify56,RULE56} from './live56.js'
import {expand47,key47,valid47} from './combo47.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {verify62} from './model62.js'
import {stats60} from './stats60.js'

const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const games=['ssq','dlt'],sides=['main','extra'],modes=['analyst','veteran','trend']
const schedule={ssq:'2026-12-27',dlt:'2026-12-28'}
const stamp=new Date('2026-12-27T09:15:00+08:00')
const data=read('history.json'),original=read('research.json')
const history=Object.fromEntries(games.map(g=>[g,[stats60[g].endCheck,...data[g].filter(d=>d.issue<stats60[g].endCheck.issue)]]))
const dlt148={issue:'2026148',date:'2026-12-26',main:[4,10,23,28,33],extra:[4,9]}
const baseline={ssq:history.ssq,dlt:[dlt148,...history.dlt]}
const shared=(a,b)=>a.filter(n=>b.includes(n)).length
const subset=(a,b)=>a.every(n=>b.includes(n))
const occurrence=(rows,side,n)=>rows.filter(q=>q[side].includes(n)).length
function temp(check){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dual-research-69-'))
 const file=n=>path.join(dir,n+'.json')
 const save=(n,x)=>fs.writeFileSync(file(n),JSON.stringify(x))
 const load=n=>read(file(n))
 try{return check({dir,save,load})}finally{fs.rmSync(dir,{recursive:true,force:true})}
}
function assertPlan(g,rows,memory,run69){
 const {plan,facts,exclusions}=run69
 const {big,mid,comp,singles}=plan
 const a=g==='ssq'?6:5,b=7-a,paid=g==='ssq'?59:66
 assert.deepEqual(exclusions,officialExclusions(rows,g))
 assert.equal(singles.length,3)
 for(const [t,m,n] of [[big,23,6],[mid,15,4],[comp,a+2,b+1],...singles.map(p=>[p,a,b])]){
  assert.ok(valid47(t,g,m,n))
  for(const s of sides)assert.equal(shared(t[s],exclusions[s].map(f=>f.number)),0)
 }
 for(const s of sides){
  assert.ok(subset(mid[s],big[s])&&subset(comp[s],mid[s]))
  assert.ok(shared(comp[s],memory[0]?.[s]||[])<=(s==='main'?3:1))
 }
 assert.equal(big.extra.filter(v=>v%2).length,3)
 assert.equal(mid.extra.filter(v=>v%2).length,2)
 assert.equal(new Set(comp.extra.map(n=>n%2)).size,2)
 assert.ok(shared(comp.main,rows[0].main)<=2)
 assert.ok(facts.main.every(t=>t.streak<3||!comp.main.includes(t.n)))
 for(const p of singles){
  assert.ok(subset(p.main,mid.main)&&subset(p.extra,big.extra))
  assert.equal(shared(p.extra,comp.extra),0)
 }
 const bills=expand47(comp,g).keys
 assert.equal(bills.size,paid-3)
 for(const p of singles)bills.add(key47(p))
 assert.equal(bills.size,paid)
 assert.equal(2*bills.size,g==='ssq'?118:132)
 assert.equal(new Set(singles.map(t=>t.extra.join(','))).size,3)
 assert.equal(new Set([comp,...singles].flatMap(t=>t.extra)).size,g==='ssq'?5:6)
}
for(const g of games){
 test(g+' 69 • 评分按三个独立窗口计数，连续使用与隔期使用分开，排除号码不参与排序',()=>{
  const rows=baseline[g]
  const seq=[]
  for(let i=4;i>0;i--)seq.unshift({issue:rows[i-1].issue,...build69(rows.slice(i),g,seq).plan.comp})
  const result=rank69(rows,g,seq)
  assert.deepEqual(result,rank69(rows,g,seq.slice(0,3)))
  for(const s of sides){
   let rank=0
   for(const f of result[s]){
    const n=f.n
    const h=[0,10,20].map(i=>occurrence(rows.slice(i,i+10),s,n))
    assert.deepEqual([f.ten,f.twenty-f.ten,f.thirty-f.twenty],h)
    const used=occurrence(seq.slice(0,3),s,n)
    let streak=0
    while(streak<3&&seq[streak][s].includes(n))streak++
    assert.deepEqual([f.used,f.streak],[used,streak])
    const raw=h.reduce((v,x,i)=>v+x/(x+2)*[.4,.35,.25][i],0)
    const ray=[-1,1].some(d=>rows[0][s].includes(n-d)&&rows[1][s].includes(n-2*d))
    const cost=.12*used+.06*Math.max(streak-1,0)
    assert.ok(Math.abs(f.score-(raw+(ray?.04:0)-cost))<1e-8)
    assert.equal(f.rank,f.ban?null:++rank)
   }
  }
  assert.throws(()=>build69(rows.slice(0,59),g))
 })
 test(g+' 69 • 逐期缩水、三期轮换、副区补位和每期等额核对',()=>{
  const hist=baseline[g],memory=[]
  for(let i=60;i>=0;i--){
   const rows=hist.slice(i)
   const x=build69(rows,g,memory)
   assertPlan(g,rows,memory,x)
   if(memory.length===3){
    const locked=memory[0].main.filter(n=>memory.every(t=>t.main.includes(n)))
    assert.equal(shared(locked,x.plan.comp.main),0)
   }
   if(i){
    memory.unshift({issue:hist[i-1].issue,...x.plan.comp})
    memory.length=Math.min(memory.length,3)
   }else{
    assert.deepEqual(x,build69(rows,g,memory))
    const spread=spread69(g,x.plan,x.facts)
    assert.deepEqual(spread.comp,x.plan.comp)
    assert.deepEqual(spread.singles.map(t=>t.main),x.plan.singles.map(t=>t.main))
   }
  }
 })
}
test('69 • 旧版原始锁档在切换时保留，按真实 26148 开奖结算，下一份采用新规则',()=>temp(({dir,save,load})=>{
 // Pull genuine pre-release records by id even after the deployed site has settled them.
 const old=structuredClone(original)
 old.records.push(...(old.superseded||[]))
 delete old.superseded
 old.records=old.records.filter(t=>Date.parse(t.createdAt)<=Date.parse('2026-12-25T12:00:00+08:00'))
 const pending={}
 for(const [g,id] of [['dlt','7d730e17'],['ssq','98d179df']]){
  const p=old.records.find(r=>r.id===id)
  assert.ok(p&&p.game===g&&p.policy===RULE56)
  p.status='pending'
  for(const k of ['actual','outcome','compoundOutcome','firstSettledAt','jointHits','retention51','audit','grade62',...Object.keys(p).filter(k=>/^hits\d+$/.test(k))])delete p[k]
  assert.ok(verify56(p,history[g]))
  pending[g]=p
  const when=new Date('2026-12-25T18:00:00+08:00')
  const view=board50(g,history[g],old,null,when)
  const html=render61(view,history[g],p)
  if(g==='dlt'){
   assert.match(html,/data-hold68/)
   assert.doesNotMatch(html,/data-copy50/)
   assert.equal(match62(g,history[g],old,null,0,when),null)
  }else{
   assert.match(html,/data-ready50="locked"/)
   assert.equal(match62(g,history[g],old,null,0,when)?.id,p.id)
  }
 }
 save('history',baseline);save('research',old)
 run(stamp,dir)
 const log=load('research'),legacy=log.records.find(r=>r.id===pending.dlt.id)
 assert.equal(legacy.status,'settled')
 assert.deepEqual(legacy.joint,pending.dlt.joint)
 assert.ok(verify56(legacy,baseline.dlt))
 assert.equal(match62('dlt',baseline.dlt,log,null,1,stamp)?.id,legacy.id)
 assert.deepEqual(log.superseded,[pending.ssq])
 assert.equal(log.records.some(r=>r.id===pending.ssq.id),false)
 const upgraded=log.records.find(r=>r.game==='ssq'&&r.status==='pending')
 assert.equal(upgraded.replaces.id,pending.ssq.id)
 assert.ok(verify69(upgraded,baseline.ssq,log.records))
 const d=log.records.find(r=>r.game==='dlt'&&r.status==='pending')
 assert.equal(d?.policy,RULE69)
 assert.deepEqual(d.memory69.map(x=>x.issue),['2026148','2026147','2026146'])
 assert.deepEqual(d.memory69[0].main,legacy.joint.stages[2].main)
 assert.ok(verify69(d,baseline.dlt,log.records))
 assert.equal(match62('dlt',baseline.dlt,log,null,0,stamp)?.id,d.id)
 run(stamp,dir)
 assert.deepEqual(load('research'),log)
}))
test('69 • 双彩首次生成、跨期复用、首页和形态页使用同一原档，拒绝篡改和错期，结算可复现',()=>temp(({dir,save,load})=>{
 const h=structuredClone(baseline)
 save('history',h)
 run(stamp,dir)
 const log=load('research')
 assert.equal(log.records.length,2)
 run(new Date(+stamp+5000),dir)
 assert.deepEqual(load('research'),log)
 for(const g of games){
  const rows=h[g],r=log.records.find(t=>t.game===g)
  assert.equal(r?.policy,RULE69)
  assert.equal(r.targetDate,schedule[g])
  assert.equal(r.targetDate,nextRegularDate(g,rows[0].date))
  assert.equal(verify62(r,rows),null)
  assert.deepEqual(r.memory69,[])
  const fresh=makeRecord69(g,rows,schedule[g],stamp,[])
  assert.deepEqual(r.joint,fresh.joint)
  assert.equal(r.id,fresh.id)
  const check=verify69(r,rows,log.records)
  assert.ok(check)
  assertPlan(g,rows,r.memory69,check)
  assert.throws(()=>makeRecord69(g,rows,r.targetDate,new Date(release69-1)))
  assert.throws(()=>makeRecord69(g,rows,r.targetDate,new Date(drawDeadline(g,r.targetDate))))
  assert.throws(()=>makeRecord69(g,rows.slice(1),r.targetDate,stamp))
  const d=board50(g,rows,log,null,stamp),view=render61(d,rows,r)
  assert.equal(d.ref,r.id)
  assert.equal(d.lock.unique,d.lock.tickets)
  assert.equal(d.lock.tickets,g==='ssq'?59:66)
  assert.match(view,/data-ready50="locked"/)
  assert.equal(view.match(/data-copy50/g)?.length,1)
  assert.equal(view.match(/class="reason61 /g)?.length,g==='ssq'?49:47)
  assert.match(view,/V18\.69/)
  assert.doesNotMatch(view,/undefined|NaN|Infinity/)
  const match=match62(g,rows,log,null,0,stamp)
  assert.equal(match?.id,r.id)
  for(const k of ['big','mid','comp','singles'])assert.deepEqual(match[k],check.plan[k])
  for(const change of [x=>x.joint.stages[2].main.reverse(),x=>x.compoundPicks[0].bets++,x=>x.picks[1].explanations[0].score++,x=>x.picks[2].extra[0]=99,x=>x.memory69=[{issue:'9999999'}],x=>x.createdAt=new Date(drawDeadline(g,r.targetDate)).toISOString()]){
   const bad=structuredClone(r);change(bad)
   const broken={records:[bad]}
   assert.equal(verify69(bad,rows,broken.records),null)
   assert.equal(match62(g,rows,broken,null,0,stamp),null)
   assert.doesNotMatch(render61(board50(g,rows,broken,null,stamp),rows,bad),/data-copy50/)
  }
  assert.equal(match62(g,rows,{records:[r,r]},null,0,stamp),null)
  assert.equal(match62(g,rows,log,null,0,new Date(+stamp-1)),null)
  assert.equal(match62(g,rows,log,null,0,new Date(drawDeadline(g,r.targetDate))),null)
 }
 // Synthetic draws are scoped to this temporary verification run.
 for(const g of games){
  h[g].unshift({issue:'2026149',date:schedule[g],main:h[g][12].main,extra:h[g][12].extra})
 }
 const after=new Date('2026-12-28T23:00:00+08:00')
 save('history',h)
 const broken=structuredClone(log)
 for(const t of broken.records)t.picks[0].main[0]=99
 save('research',broken);run(after,dir)
 assert.ok(load('research').records.every(r=>r.status==='pending'))
 save('research',log);run(after,dir)
 const final=load('research')
 for(const g of games){
  const rows=h[g],r=log.records.find(x=>x.game===g),settled=final.records.find(x=>x.id===r.id)
  assert.equal(settled.status,'settled')
  for(const k of ['createdAt','joint','compoundPicks','picks','memory69','revisionKey'])assert.deepEqual(settled[k],r[k])
  assert.ok(verify69(settled,rows,final.records))
  assert.equal(match62(g,rows,final,null,1,after)?.id,r.id)
  assert.ok(verify62(settled,rows))
  const draw=rows[0]
  for(const m of modes){
   const p=r.picks.find(t=>t.mode===m),c=r.joint.stages[2]
   assert.deepEqual(settled.outcome[m],{main:shared(p.main,draw.main),extra:shared(p.extra,draw.extra)})
   assert.equal(settled.compoundOutcome[m].total,g==='ssq'?56:63)
   assert.deepEqual([settled.compoundOutcome[m].mainHits,settled.compoundOutcome[m].extraHits],sides.map(s=>shared(c[s],draw[s])))
  }
  const bad=structuredClone(settled);bad.outcome.analyst.main++
  assert.equal(verify69(bad,rows,final.records),null)
  const badCombo69=structuredClone(settled);badCombo69.compoundOutcome.analyst.total++
  const badLayer69=structuredClone(settled);badLayer69.jointHits[0].main.push(99)
  for(const fake of [badCombo69,badLayer69])assert.equal(verify69(fake,rows,final.records),null)
  const next=final.records.find(x=>x.game===g&&x.status==='pending')
  assert.equal(next?.policy,RULE69)
  assert.ok(verify69(next,rows,final.records))
  assert.deepEqual(next.memory69,[{issue:draw.issue,...r.joint.stages[2]}])
  assert.deepEqual(memory69(final.records,g,draw,+after),next.memory69)
  assert.equal(verify69(next,rows,[]),null)
  assert.throws(()=>memory69([...final.records,settled],g,draw,+after))
  assert.equal(match62(g,rows,final,null,0,after)?.id,next.id)
 }
 run(after,dir)
 assert.deepEqual(load('research'),final)
}))

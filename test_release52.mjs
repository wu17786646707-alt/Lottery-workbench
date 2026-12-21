import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {decide52,verify52,check52,RULE52} from './live52.js'
import {prior52,compact52,empty52,add52,tally52,gate52,fair52} from './gate52.js'
import {panel52,reason52} from './report52.js'
import {board50,html50,copy50} from './board52.js'
import {decide51} from './retain51.js'
import {expand47,key47} from './combo47.js?v=18.48'
import {metrics52} from './metrics52.js'
import {jointCard} from './joint-view.js'
const h=JSON.parse(fs.readFileSync('history.json'))
const day=new Date('2026-12-20T00:00:00Z')
for(const g of ['ssq','dlt']){
 const rows=h[g].filter(r=>r.issue<='2026145'),s=g==='ssq'
 const w=decide52(rows,g),j=w.joint,v=j.lab52,x=v.plans
 const z=decide51(rows,g)
 const stamp={status:'pending',game:g,baseIssue:rows[0].issue,targetDate:s?'2026-12-20':'2026-12-21',createdAt:day.toISOString(),id:'case52',joint:j}
 test(g+' frozen baseline and isolated interventions, reproducible nested candidates',()=>{
  assert.equal(j.rule,RULE52)
  assert.equal(v.which,'A')
  assert.deepEqual(x.A,z.joint.stages)
  assert.deepEqual(x.O[0],z.joint.retention.shadow)
  assert.deepEqual(x.O[0],x.F[0]);assert.deepEqual(x.S[0],x.A[0])
  assert.deepEqual(x.H.slice(2),x.A.slice(2))
  assert.deepEqual(j.review.panel,[x.A,x.B,x.C])
  assert.ok(check52(j,g))
  assert.ok(verify52(stamp,rows))
  const bad=structuredClone(stamp)
  bad.joint.lab52.plans.F[0].main[0]=0
  assert.equal(verify52(bad,rows),null)
  assert.throws(()=>check52(bad.joint,g))
  for(const l of j.lab52.info[2].tail)assert.equal(l.tail.length,2)
  for(const [i,n] of [[0,1],[1,1],[2,1]])for(const part of ['main','extra']){
   const lim=part==='main'?(s?33:35):(s?16:12)
   for(let t=n;t<=lim;t++)assert.doesNotMatch(reason52(j,i,part,t,w),/undefined|NaN|未能复现/)
  }
  assert.ok(jointCard(stamp).includes('V18.52'))
 })
 test(g+' early locks cannot score themselves, missing, late and corrupted records fail closed',()=>{
  const next={issue:'2026146',date:stamp.targetDate,main:[...x.F[3].main],extra:[...x.F[3].extra]}
  const full=[next,...rows],after=add52(empty52(),x,next)
  const r={...stamp,status:'settled',actual:next,after52:after,outcomes52:tally52(next,x)}
  assert.deepEqual(prior52(g,rows,[r]),empty52())
  assert.deepEqual(prior52(g,full,[r]),after)
  assert.ok(!gate52(g,after).pass)
  for(const ref of [[r,r],[{...r,createdAt:next.date+'T23:59:00+08:00'}],[{...r,after52:empty52()}],[{...r,baseIssue:'2026143'}]])assert.throws(()=>prior52(g,full,ref))
  assert.deepEqual(decide52(full,g,{records:[r]}).joint.lab52.before,after)
  assert.ok(verify52(r,full))
 })
 test(g+' mathematical reference and strict multi-stage switch',()=>{
  const den=s?17721088:21425712
  assert.ok(Math.abs(fair52(g,2)-(s?56:63)/den)<1e-12)
  const fake={n:100,last:'2026144',levels:[[0,45,45,0],[0,22,22,0],[0,0,0,0],[0,0,0,0]]}
  assert.ok(gate52(g,fake).pass)
  const switched=decide52(rows,g,{frozen:fake})
  assert.deepEqual(switched.joint.stages,x.F)
  assert.deepEqual(switched.plans.analyst.stages,x.F)
  assert.ok(verify52({...stamp,joint:switched.joint},rows))
  for(let i=0;i<4;i++){
   const cur=structuredClone(fake)
   cur.levels[i]=[1,0,0,1]
   assert.equal(gate52(g,cur).pass,false)
  }
 })
 test(g+' exact full-ticket dedup rather than number replacement',async()=>{
  const comp=j.stages[2],singles=j.review.panel.map(q=>q[3])
  const C=compact52(g,comp,singles)
  const union=list=>[...new Set([...expand47(comp,g).keys,...list.map(key47)])].sort()
  assert.deepEqual(union(singles),union(C.kept.map(i=>singles[i])))
  assert.ok(C.inside[0]);assert.ok(C.skip.includes(0))
  const r=board50(g,rows,{records:[stamp]},null,day)
  assert.equal(r.pause,undefined);assert.equal(r.current,true)
  const html=html50(r)
  assert.ok(html.includes('复制去重版')&&html.includes('B、C'))
  const orig={value:'full'},slim={value:'unique'}
  for(const mode of [false,true]){
   let out=''
   await copy50({hasAttribute:()=>mode,closest:()=>({querySelector:()=>mode?slim:orig})},{writeText:value=>out=value})
   assert.equal(out,mode?'unique':'full')
  }
 })
 test(g+' metrics preserve the paired identities and include every 15+4 success',()=>{
  const a=metrics52[g]
  for(const part of ['all','last','first','third','recent']){
   const r=a[part].r
   for(const name of ['O','F','H','S'])for(const [i,row]of r[name].entries()){
    for(const [k,[w,l]]of row.pairs.entries())assert.equal(row.wins[k]-r.A[i].wins[k],w-l)
   }
  }
  const r=a.all.r
  assert.equal(a.ex.length,r.A[1].wins[2]+r.F[1].pairs[2][0])
  const html=panel52(g,empty52())
  assert.match(html,/换号救回/)
  assert.doesNotMatch(html,/undefined|NaN|Infinity/)
 })
}

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import {decide56} from './live56.js'
import {inputs58} from './inputs58.js'
import {design58,validate58,evaluate58,scoreD58,variants58} from './retain58.js'
import {check58,saved58,prepare58,freeze58} from './archive58.js'
import {stats58} from './stats58.js'
import {expand47,key47,combinations47,score47} from './combo47.js?v=18.48'
import {run} from './automation_research.mjs'
import {now58,study58,case58} from './view58.js'
import {board50,html50} from './board56.js'
import {tentativeIssue,drawDeadline} from './issue-context.js'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const raw=read('history.json')
const cropped=g=>raw[g].filter(d=>d.issue<='2026147')
const seq=['dlt','ssq']
const records=read('research.json').records
function compute(g,h){
 const v=decide56(h,g)
 return inputs58(h,g,v)
}
for(const g of seq){
 const h=cropped(g),k=g==='ssq'?6:5,e=7-k,cap=g==='ssq'?59:66
 test(g+' • 58 同期对照逐张计分、补位分区和不损失原有整注',()=>{
  const check=stats58[g].all
  assert.equal(check.n,h.length-60)
  assert.equal(check.repair.after-check.distinct,check.repair.added)
  assert.equal(check.repair.after,cap*check.n)
  assert.equal(check.repair.met[0],0)
  assert.ok(study58(g).includes('历史回算'))
  for(const [id,result] of Object.entries(check.variants)){
   result.pair.forEach(([n,w,l,up,down],i)=>{
    if(i<12)assert.equal(w-l,up-down)
    assert.equal(n,check.variants.V.pair[i][0]+up-down)
    assert.equal(n,stats58[g].periods.reduce((s,v)=>s+v.variants[id].pair[i][0],0))
   })
   for(const [b,c,j,d] of result.loss)assert.ok(b>=c&&c===j+d)
  }
  for(const idx of [0,4,29,104,h.length-61]){
   const past=h.slice(idx+1),d=h[idx],x=compute(g,past),snapshot=JSON.stringify(x),u=design58(x)
   assert.equal(JSON.stringify(x),snapshot)
   assert.deepEqual(u,design58(x))
   const ratings=evaluate58(g,u,d)
   const main=u.plans.V.plan
   const old=expand47(main[2],g).keys,after=new Set(old)
   for(const t of [main[3],...u.bc])old.add(key47(t))
   for(const t of u.repair.slots)after.add(key47(t))
   assert.ok([...old].every(t=>after.has(t)))
   assert.equal(old.size,u.count)
   assert.equal(after.size,u.repair.after)
   for(const [name,a] of Object.entries(u.plans)){
    const c=validate58(g,a,u.bc)
    assert.equal(c.unique,u.count)
    assert.equal(c.total,cap)
    const t=a.plan[2]
    const notes=combinations47(t.main,k).flatMap(main=>combinations47(t.extra,e).map(extra=>({main,extra}))).concat(a.plan[3],...u.bc)
    const hits=notes.map(p=>score47(p,d))
    assert.deepEqual(ratings[name].met,[0,1,2].map(t=>+hits.some(([i,j])=>i>=k-t&&j===e)))
    for(const z of ratings[name].loss){
     assert.equal(z.missed.length,z.outside.length+z.cut.length)
     assert.equal(z.caught.length,z.kept.length+z.lost.length)
    }
   }
   const D=scoreD58(g,u,d)
   assert.ok(D.met.every((v,i)=>v>=ratings.V.met[i]))
   assert.match(case58(g,d,u,{...ratings,D},'历史模拟'),/模拟/)
  }
 })
 test(g+' • 58 主副区跨注、不同副区不能拼为整注',()=>{
  const q=design58(compute(g,h)),plan=q.plans.V.plan
  const d={main:plan[2].main.slice(0,k),extra:Array.from({length:16},(_,i)=>i+1).filter(x=>!plan[2].extra.includes(x)).slice(0,e)}
  const other=Array.from({length:k},(_,i)=>i+1)
  if(String(other)===String(d.main))other[0]=k+3
  q.bc=[{main:d.main,extra:plan[2].extra.slice(0,e)},{main:other,extra:d.extra}]
  plan[3]=q.bc[0]
  assert.equal(evaluate58(g,q,d).V.met[0],0)
  q.bc[0]=d
  assert.equal(evaluate58(g,q,d).V.met[0],1)
  assert.throws(()=>evaluate58(g,q,{...d,main:d.main.slice(1)}))
 })
}
test('58 • 26147 只用前期资料重放，05 参与并列复选，强制 02 换位只作对照',()=>{
 const h=cropped('dlt'),x=compute('dlt',h.slice(1)),b=design58(x)
 assert.deepEqual(b.tied,[5,11])
 assert.equal(b.old,5)
 assert.equal(b.moves.R[0].take,false)
 assert.equal(b.plans.V.plan[2].main.includes(2),true)
 assert.equal(b.plans.T.plan[2].main.includes(2),false)
 assert.equal(b.plans.J.plan[2].main.includes(2),true)
 assert.throws(()=>inputs58(h,'dlt',decide56(h.slice(1),'dlt')))
 assert.deepEqual(evaluate58('dlt',b,h[0]).V.loss[0].cut,[23,32])
 const next=design58(compute('dlt',h))
 assert.equal(next.repair.before,64)
 assert.equal(next.repair.after,66)
 assert.deepEqual(next.repair.skipped,[1,2])
 assert.notEqual(key47(next.repair.slots[1]),key47(next.repair.slots[2]))
})
test('58 • 只在开奖前留档，独立结算与重复执行，破坏性改号或改分被拒绝',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'release58-'))
 try{
  const fn=s=>path.join(dir,s+'.json'),write=(f,v)=>fs.writeFileSync(fn(f),JSON.stringify(v))
  const h=Object.fromEntries(seq.map(g=>[g,cropped(g)])),t=new Date('2026-12-24T12:00:00+08:00')
  write('history',h);run(t,dir)
  const first=read(fn('research')),health=read(fn('health'))
  assert.equal(first.records.length,2)
  for(const r of first.records){
   const rows=h[r.game]
   assert.ok(saved58(r))
   assert.equal(check58(r,rows),null)
   assert.ok(now58(r.game,r,saved58(r),'cross-checked').includes('独立试算'))
   const html=html50(board50(r.game,rows,first,health,t))
   if(r.game==='dlt'){
    assert.match(html,/data-ready50="paused"/)
    assert.doesNotMatch(html,/data-copy50/)
    assert.ok(health.games.dlt.publication68.hold)
   }else assert.ok(html.includes('data-ready50="locked"'))
   if(r.study58){
    const fake=structuredClone(r)
    fake.study58.data.repair.slots[0].main.pop()
    assert.throws(()=>check58(fake,rows))
   }
   const late=new Date(drawDeadline(r.game,r.targetDate))
   assert.throws(()=>freeze58(r,rows,decide56(rows,r.game),late.toISOString()))
  }
  const prior=structuredClone(first.records)
  for(const q of prior)delete q.study58
  const saved=JSON.stringify(prior)
  const boot=prepare58(h,prior,health,t)
  assert.equal(Object.keys(boot).length,2)
  assert.deepEqual(prepare58(h,prior,health,new Date('2026-12-27T13:00:00+08:00')),{})
  assert.deepEqual(prepare58(h,[...prior,...prior],health,t),{})
  assert.equal(JSON.stringify(prior),saved)
  run(t,dir);assert.deepEqual(read(fn('research')),first)
  // Local fixtures only. Never update stored site draws during a test.
  for(const r of first.records){
   const rows=h[r.game],src=rows[40]
   rows.unshift({...src,issue:tentativeIssue(r.baseIssue,r.targetDate),date:r.targetDate})
  }
  write('history',h)
  const then=new Date('2026-12-26T23:12:00+08:00')
  run(then,dir)
  const log=read(fn('research'))
  for(const r of first.records){
   const q=log.records.find(x=>x.id===r.id)
   assert.equal(q.status,'settled')
   assert.deepEqual(q.study58,r.study58)
   assert.deepEqual(q.joint,r.joint)
   assert.deepEqual(q.picks,r.picks)
   assert.deepEqual(q.hits58,check58(q,h[q.game]))
   const fake=structuredClone(q);fake.hits58.D.met[0]^=1
   assert.throws(()=>check58(fake,h[q.game]))
  }
  run(then,dir)
  assert.deepEqual(read(fn('research')),log)
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('58 • 现有原单和已有功能保留',()=>{
 const index=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8')
 for(const id of ['lab58','lab57','lab55','trendCanvas','history','kill','data','patternPanel','wideTrendPanel','lab53','lab54'])assert.ok(index.includes('id="'+id+'"'))
 for(const file of ['audit58.html','page58.js','view58.js','inputs58.js','retain58.js','archive58.js','stats58.js','seeds58.js','audit58.css'])assert.ok(sw.includes(file)&&fs.existsSync(file))
 for(const r of records.filter(x=>saved58(x)&&x.status==='pending'&&x.baseIssue===raw[x.game][0].issue))assert.equal(check58(r,raw[r.game]),null)
})

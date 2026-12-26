import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {forecast62,grade62,query62,peak62,hit62,verify62,lock62,table62} from './model62.js'
import {baseline62,measure62,bins62,singleHits62,scorePlan62} from './shape62.js'
import {match62} from './match62.js'
import {report62} from './widget62.js'
import {run} from './automation_research.mjs'
import {stats60} from './stats60.js'
import {drawDeadline} from './issue-context.js'
const read=x=>JSON.parse(fs.readFileSync(x,'utf8'))
const raw=read('history.json')
const games=['ssq','dlt']
const history=g=>[stats60[g].endCheck,...raw[g].filter(t=>t.issue<stats60[g].endCheck.issue)]
const now=new Date('2026-12-25T17:00:00+08:00')
test('62 • 截至 144 的相邻转移，不含开奖本身。冷门、并列、空样本均可辨识',()=>{
 const rows=history('ssq')
 const f=forecast62('ssq',rows.slice(4)),m=f.main.single
 assert.equal(f.base,'2026144')
 for(const [name,from,to,total,hit] of [['odd','3:3','3:3',1252,446],['big','4:2','3:3',898,311],['sum','132–151','92–111',249,95],['span','20–24','25–29',1037,394],['zone','1:1:4','1:3:2',116,19]]){
  const c=m[name]
  assert.deepEqual([c.from,peak62(c)[0],c.n,c.counts[to]],[from,to,total,hit])
  assert.equal(table62('ssq','main',name,c)[0].raw,hit/total)
  assert.ok(c.last.every(([id])=>id<=f.base))
 }
 assert.equal(m.big.counts['2:4'],219)
 assert.equal(m.zone.counts['2:2:2'],16)
 const grade=grade62(f,rows[3])
 assert.deepEqual(grade.main.hits,{odd:false,big:false,sum:false,span:true,zone:false,prime:false,road:false})
 assert.deepEqual(measure62('ssq','main',rows[3].main),{odd:'1:5',big:'2:4',sum:91,span:28,zone:'3:2:1',prime:'0:6:0',road:'1:3:2'})
 const saved=structuredClone(f)
 rows[3]={...rows[3],main:[1,2,3,4,5,6]}
 assert.deepEqual(saved,forecast62('ssq',rows.slice(4)))
 assert.throws(()=>forecast62('ssq',[rows[0],...rows.slice(2)]))
 assert.equal(hit62({n:0,counts:{}},'3:3'),null)
 assert.equal(hit62({n:2,counts:{a:1,b:1}},'b'),null)
 const q=query62('ssq','main',rows.slice(4),'5:1','2:4')
 assert.ok(q.both.n<=75)
})
test('62 • 上期大小与奇偶的联合条件单独计数',()=>{
 const m=query62('ssq','main',history('ssq'),'5:1','2:4')
 assert.equal(m.both.n,75)
 assert.deepEqual(peak62(m.both),['2:4 / 3:3'])
 assert.equal(m.both.counts['2:4 / 3:3'],9)
 assert.equal(m.both.counts['3:3 / 3:3'],8)
 assert.deepEqual([m.big.counts['3:3'],m.odd.counts['3:3']],[23,29])
})
test('62 • 两彩两区分布守恒。单蓝无跨度、01 单列、两区不拼注',()=>{
 for(const g of games){
  const f=forecast62(g,history(g))
  for(const s of ['main','extra']){
   for(const [k,probs] of Object.entries(baseline62(g,s))){
    assert.ok(Math.abs(1-Object.values(probs).reduce((a,b)=>a+b,0))<1e-9)
    const c=f[s].single[k]
    assert.equal(table62(g,s,k,c).reduce((n,r)=>n+r.count,0),c.n)
   }
  }
 }
 assert.equal(measure62('ssq','extra',[1]).prime,'0:0:1')
 assert.equal(measure62('ssq','extra',[13]).span,null)
 assert.equal(bins62('dlt','extra',[11,12]).sum,'21–23')
 const actual={main:[1,2,3,4,5,6],extra:[10]},p={main:actual.main,extra:[1]},b={main:[7,8,9,10,11,12],extra:[10]}
 const q=scorePlan62('ssq',{main:[1,2,3,4,5,6,7,8],extra:[1,2]},[p,b,b],actual)
 assert.equal(q.n,56);assert.equal(q.unique,57)
 assert.deepEqual(q.best,['6+0'])
 assert.equal(q.abc.filter(a=>a.main.numbers===6&&a.extra.numbers===1).length,0)
 assert.equal(singleHits62('ssq',b,actual).extra.numbers,1)
 assert.equal(scorePlan62('dlt',{main:[1,2,3,4,5,6,7],extra:[1,2,3]},[],history('dlt')[0]).n,63)
})
test('62 • 没有原单不能生成历史号码，过期不显示当期',()=>{
 const a=history('ssq')
 const v=report62('ssq',a,null,null,4,{now})
 assert.match(v,/按当时历史补算/);assert.match(v,/无可复核/)
 assert.doesNotMatch(v,/原单逐注核对|NaN|undefined/)
 assert.match(report62('ssq',a,null,null,0,{now}),/data-paused62/)
})
test('62 • 两彩新档与原单同时锁定，旧档不补写，改号改分都拒绝',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'workbench62-'))
 try{
  const fn=n=>path.join(dir,n+'.json'),write=(n,x)=>fs.writeFileSync(fn(n),JSON.stringify(x))
  const h=Object.fromEntries(games.map(g=>[g,history(g)]))
  write('history',h);run(now,dir)
  const r=read(fn('research'))
  assert.equal(r.records.length,2)
  for(const p of r.records){
   const g=p.game,a=h[g]
   assert.ok(p.shape62,p.shapeError62)
   assert.equal(verify62(p,a),null)
   if(g==='dlt'){
    assert.equal(match62(g,a,r,null,0,now),null)
    assert.match(report62(g,a,r,null,0,{now}),/已暂停本期自动方案/)
   }else{
    assert.equal(match62(g,a,r,null,0,now).id,p.id)
    assert.match(report62(g,a,r,null,0,{now}),/开奖前形态档已核对/)
   }
   assert.match(report62(g,a,r,null,0,{now:new Date('2026-12-29')}),/data-paused62/)
   const bad=structuredClone(p);bad.shape62.main.single.odd[1]++
   assert.throws(()=>verify62(bad,a))
   delete bad.shape62;bad.createdAt=new Date(drawDeadline(g,p.targetDate)).toISOString()
   assert.throws(()=>lock62(bad,a))
  }
  const old=structuredClone(r)
  for(const p of old.records)delete p.shape62
  write('research',old);run(now,dir)
  assert.deepEqual(read(fn('research')),old)
  write('research',r)
  for(const p of r.records){
   const a=h[p.game]
   a.unshift({...a[20],issue:String(+p.baseIssue+1),date:p.targetDate})
  }
  write('history',h)
  const later=new Date('2026-12-27T23:45:00+08:00')
  run(later,dir)
  const settled=read(fn('research'))
  for(const original of r.records){
   const p=settled.records.find(q=>q.id===original.id),g=p.game,a=h[g]
   assert.equal(p.status,'settled')
   assert.deepEqual(p.shape62,original.shape62)
   assert.deepEqual(p.picks,original.picks)
   assert.deepEqual(verify62(p,a),p.grade62)
   const v=report62(g,a,settled,null,1,{now:later,review:true})
   for(const word of ['原单逐注核对','开奖前形态档已核对','质合','012 路','实开','复式命中',g==='ssq'?'蓝球':'后区'])assert.ok(v.includes(word),word)
   assert.doesNotMatch(v,/undefined|NaN|Infinity/)
   const bad=structuredClone(p)
   bad.grade62.main.hits.big='changed'
   assert.throws(()=>verify62(bad,a))
   bad.grade62=p.grade62;bad.joint.stages[2].main[0]=99
   assert.throws(()=>verify62(bad,a))
   assert.equal(match62(g,a,{records:[p,p]},null,1,later),null)
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('62 • 原入口与离线组件完整',()=>{
 const text=p=>fs.readFileSync(p,'utf8')
 const html=text('index.html'),sw=text('sw.js')
 for(const name of ['trend62','review62','trendCanvas','patternPanel','focus61','v17Record','wideTrendPanel'])assert.ok(html.includes('id="'+name+'"'))
 for(const p of ['shape62.js','match62.js','model62.js','widget62.js','stats62.js','trend62.js','trend62.css','shape62.css','app.js?v=18.62','five-page.js?v=18.62'])assert.ok(sw.includes(p)&&fs.existsSync(p.split('?')[0]))
 assert.ok(sw.includes("endsWith('/five.html')?'./five.html'"))
})

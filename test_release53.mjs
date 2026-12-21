import {test} from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import fs from 'node:fs'
import path from 'node:path'
import {lab53,rank53,fixed53,names53,checkArchive53,snapshot53,kinds53} from './lab53.js'
import {html53,prepare53,prospective53,recent53} from './report53.js'
import {metrics53} from './metrics53.js'
import {decide52} from './live52.js'
import {allowed52,fair52} from './gate52.js'
import {run} from './automation_research.mjs'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const all=read('history.json'),now=new Date('2026-12-20T08:05:00Z')
for(const g of ['ssq','dlt']){
 const rows=all[g].filter(x=>x.issue<='2026145'),ss=g==='ssq',k=ss?6:5
 const res=lab53(rows,g,{types:true}),{plans,geo}=res
 test(g+' anchor matches unchanged A; no trial expense or stage size changes',()=>{
  const w=decide52(rows,g)
  assert.deepEqual(w.joint.lab52.plans.A,plans.A)
  assert.deepEqual(plans.P[0],plans.A[0])
  assert.deepEqual(plans.L[0],plans.N[0])
  assert.deepEqual(plans.T[0],plans.A[0])
  assert.equal(Object.keys(res.individual).length,10)
  for(const name of Object.keys(names53)){
   const p=plans[name]
   assert.ok(allowed52(p,g))
   if(!['K','J'].includes(name))for(const s of ['main','extra'])assert.ok(!p[0][s].includes(geo[s].all.find(x=>x.ban).n))
  }
  for(const m of ['P','J']){
   const order=rank53(geo.main.all,m)
   assert.ok(order.slice(0,k+2).every(f=>plans[m][1].main.includes(f.n)))
   assert.ok(order.slice(0,3).every(f=>plans[m][2].main.includes(f.n)))
  }
  if(ss)assert.deepEqual(plans.P[2],plans.A[2])
  else{
   assert.deepEqual(plans.P[2].main,[1,6,13,23,24,28,31])
   assert.ok(geo.extra.all.find(x=>x.n===5).recover)
   assert.ok(!plans.K[0].extra.includes(5)&&plans.J[1].extra.includes(5))
   assert.ok(!plans.J[2].extra.includes(5))
  }
 })
 test(g+' window counts and all observed graph coordinates come from the past',()=>{
  for(const side of ['main','extra'])for(const f of geo[side].all){
   const rate=d=>rows.slice(0,d).filter(h=>h[side].includes(f.n)).length
   assert.equal(rate(10),f.ten);assert.equal(rate(20),f.twenty);assert.equal(rate(30),f.thirty)
   assert.equal(f.change,2*rate(10)-rate(20))
   for(const x of f.patterns.concat(f.cross))for(const [n,t]of x.points){
    assert.ok(t<=0&&t>=-60)
    if(t)assert.ok(rows[-1-t][side].includes(n))
   }
  }
  assert.throws(()=>lab53(rows.slice(0,59),g))
  assert.throws(()=>lab53([rows[0],...rows.slice(2)],g))
  assert.throws(()=>snapshot53(rows,g,plans.N))
 })
 test(g+' paired metrics match identities, recent issue replay uses strict prior dates',()=>{
  const m=metrics53[g],v=m.all.rules
  assert.equal(m.all.n,rows.length-60)
  assert.deepEqual([v.A[0].both,v.A[1].both,v.P[1].both,v.W[0].both],ss?[131,6,3,127]:[78,2,5,74])
  assert.deepEqual(v.P[0],v.A[0])
  for(const k of Object.keys(names53)){
   for(let j=0;j<4;j++){
    assert.equal(v[k][j].both-v.A[j].both,v[k][j].won-v[k][j].lost)
    assert.equal(v[k][j].both,m.first.rules[k][j].both+m.second.rules[k][j].both)
   }
   assert.equal(m.loss[k].reduce((a,b)=>a+b,0),v[k][0].both-v[k][1].both)
  }
  assert.equal(kinds53.length,10)
  for(const k of kinds53){
   assert.equal(m.patterns[k].both-v.N[0].both,m.patterns[k].wins-m.patterns[k].losses)
   assert.ok(m.patterns[k].holm>=.05)
  }
  assert.ok(fair52(g,1)<fair52(g,0))
  const recent=recent53(g,rows)
  assert.equal(recent.length,30)
  for(const i of [0,14,29]){
   assert.equal(recent[i].base,rows[i+1].issue)
   assert.deepEqual(recent[i].plans,lab53(rows.slice(i+1),g,{modes:fixed53}).plans)
  }
  const changed=structuredClone(rows)
  changed[0].main=rows[1].main
  const refresh=recent53(g,changed)
  assert.deepEqual(refresh[0].plans,recent[0].plans)
  assert.deepEqual(refresh[0].d.main,rows[1].main)
 })
 test(g+' live and expired pages show data, hide stale picks, reject damaged histories',()=>{
  const t=prepare53(g,rows,{records:[]},null,now)
  assert.ok(t.matched&&!t.board.pause)
  const ui=html53(t,recent53(g,rows))
  assert.equal((ui.match(/data-ball53=/g)||[]).length,ss?49:47)
  assert.equal((ui.match(/class="curve"/g)||[]).length,ss?49:47)
  assert.doesNotMatch(ui,/undefined|NaN|Infinity/)
  const waiting=prepare53(g,rows,{records:[]},null,new Date('2026-12-23T00:00Z'))
  assert.ok(waiting.board.pause)
  const expired=html53(waiting,[])
  assert.ok(!expired.includes('优先保留试验 · P 方案')&&expired.includes('本期试算暂停'))
  assert.throws(()=>prepare53(g,[...rows,rows.at(-1)],{records:[]},null,now))
 })
}
test('only newly created automated locks get a trial, then settle once with unchanged picks',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lab53-'))
 try{
  const file=f=>path.join(dir,f+'.json')
  const save=day=>fs.writeFileSync(file('history'),JSON.stringify(Object.fromEntries(['ssq','dlt'].map(g=>[g,all[g].filter(r=>r.date<=day)]))))
  save('2026-12-16');run(new Date('2026-12-17T00:15Z'),dir)
  const first=read(file('research')).records
  assert.equal(first.length,2)
  for(const r of first){
   assert.ok(r.study53)
   assert.deepEqual(r.study53.plans.A,r.joint.lab52.plans.A)
   assert.ok(checkArchive53(r,read(file('history'))[r.game],r.game,false))
   assert.equal(r.hits53,undefined)
  }
  run(new Date('2026-12-17T01:00Z'),dir)
  assert.deepEqual(read(file('research')).records,first)
  save('2026-12-19');run(now,dir)
  const after=read(file('research')).records
  for(const r of first){
   const rows=read(file('history'))[r.game],t=after.find(x=>x.id===r.id)
   assert.deepEqual(t.study53,r.study53)
   assert.deepEqual(t.joint,r.joint)
   assert.ok(checkArchive53(t,rows,r.game))
   const verify=x=>prospective53(r.game,rows,x,now).items.length
   assert.equal(verify(after),1)
   assert.equal(verify([t,t]),0)
   assert.equal(verify([{...t,createdAt:t.targetDate+'T23:00:00+08:00'}]),0)
   assert.equal(verify([{...t,hits53:{}}]),0)
   const bad=structuredClone(t)
   bad.study53.plans.P[2].main[0]=0
   assert.equal(verify([bad]),0)
  }
  const prev=read(file('research'))
  for(const r of prev.records)if(r.status==='pending')delete r.study53
  fs.writeFileSync(file('research'),JSON.stringify(prev))
  run(new Date('2026-12-20T08:20:00Z'),dir)
  assert.deepEqual(read(file('research')).records,prev.records)
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('V18.53 mobile entry, service worker and existing navigation',()=>{
 const get=f=>fs.readFileSync(f,'utf8'),index=get('index.html')
 for(const id of ['lab53','wideTrendPanel','history','kill','menu50','loss51','plots51','data','trendCanvas','patternPanel'])assert.ok(index.includes('id="'+id+'"'))
 for(const file of ['study53.html','entry53.css','lab53.js','ui53.js','report53.js','metrics53.js','study53.css'])assert.ok(get('sw.js').includes(file)&&fs.existsSync(file))
 assert.ok(get('app.js').includes("el('lab53').href='./study53.html?game='+g"))
})

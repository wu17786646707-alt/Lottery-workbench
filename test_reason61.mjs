import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {reasons61} from './reason61.js'
import {RULE56,decide56} from './live56.js'
import {stats60} from './stats60.js'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const history=read('history.json')
const records=read('research.json').records
const fields=['big','mid','comp']
const gameList=['ssq','dlt']
const ids=items=>items.map(t=>t.n)
const inspect=(rows,g,input)=>{
 const copy=JSON.stringify(input)
 const a=reasons61(rows,g,input)
 assert.equal(JSON.stringify(input),copy)
 assert.equal(a.ok,true,a.error)
 assert.equal(a.base,rows[0].issue)
 const j=input.joint
 for(const s of ['main','extra']){
  const balls=a[s]
  const primary=s==='main',size=g==='ssq'?(primary?33:16):(primary?35:12)
  assert.deepEqual(ids(balls),Array.from({length:size},(_,i)=>i+1))
  for(const [i,field] of fields.entries()){
   assert.deepEqual(ids(balls.filter(t=>t[field])),j.stages[i][s])
  }
  for(const [i,who] of [...'ABC'].entries()){
   assert.deepEqual(ids(balls.filter(t=>t.slots.includes(who))),j.review.panel[i][3][s])
  }
  const killed=balls.slice().sort((a,b)=>a.thirty-b.thirty||a.n-b.n)[0]
  assert.deepEqual(ids(balls.filter(t=>t.ban)),[killed.n])
  assert.equal(killed.rank,null)
  const sorted=balls.filter(t=>!t.ban).sort((a,b)=>b.score-a.score||a.n-b.n)
  assert.deepEqual(sorted.map(t=>t.rank),sorted.map((_,i)=>i+1))
  assert.equal(sorted.length,size-1)
  for(const t of balls){
   for(const [k,length] of [['ten',10],['twenty',20],['thirty',30]]){
    assert.equal(t[k],rows.slice(0,length).filter(r=>r[s].includes(t.n)).length)
   }
   const index=rows.findIndex(r=>r[s].includes(t.n))
   assert.equal(t.miss,index<0?rows.length:index)
   for(const key of ['scoreWhy','bigWhy','midWhy','compWhy','slotWhy']){
    assert.ok(t[key].length>3)
    assert.doesNotMatch(t[key],/NaN|undefined|Infinity|<|>/)
   }
   assert.ok(Number.isFinite(t.score))
   if(!t.big)assert.match(t.midWhy,/未进主大底/)
   if(!t.mid)assert.match(t.compWhy,/未进主精选/)
   if(t.ban)assert.equal(t.slots,'')
  }
 }
 for(const [changes,label] of [['midChanges','midWhy'],['compoundChanges','compWhy']]){
  for(const [out,into] of j.lab54.info[0][changes]){
   assert.match(a.main[out-1][label],new RegExp('被 '+String(into).padStart(2,'0')+' 换下'))
   assert.match(a.main[into-1][label],new RegExp('换下 '+String(out).padStart(2,'0')))
  }
 }
 return a
}
for(const g of gameList){
 const final=stats60[g].endCheck
 const rows=[final,...history[g].filter(x=>x.issue<final.issue)]
 test('61 • '+g+' 同一主方案逐号复核名次、层级、频次、替换和 A/B/C，输入保持不变',()=>{
  const local=decide56(rows,g)
  inspect(rows,g,local)
  const recent=records.filter(r=>r.game===g&&r.policy===RULE56&&r.baseIssue<=history[g][0].issue)
   .sort((a,b)=>b.baseIssue.localeCompare(a.baseIssue))[0]
  // Do not require a public lock on a private installation with no records.
  if(recent){
   const past=history[g].filter(d=>d.issue<=recent.baseIssue)
   inspect(past,g,recent)
   const changed=structuredClone(recent)
   changed.compoundPicks[0].bets++
   assert.equal(reasons61(past,g,changed).ok,false)
  }
 })
 test('61 • '+g+' 拒绝错误彩种、错期、缺期、篡改、模型缺失',()=>{
  const local=decide56(rows,g)
  const damaged=structuredClone(local)
  damaged.joint.stages[1].main.reverse()
  for(const result of [
   reasons61(rows,g,damaged),
   reasons61(rows,g==='ssq'?'dlt':'ssq',local),
   reasons61(rows.slice(1),g,local),
   reasons61(rows.slice(0,3).concat(rows.slice(4)),g,local),
   reasons61(rows,g,{}),reasons61([],g,local)
  ]){
   assert.equal(result.ok,false)
   assert.ok(result.error)
   assert.deepEqual(result.main,[])
   assert.deepEqual(result.extra,[])
  }
 })
}

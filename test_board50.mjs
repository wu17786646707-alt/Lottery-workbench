import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {board50,html50,copy50,moves50} from './board50.js'
import {key47} from './combo47.js'
import {drawDeadline} from './issue-context.js'
const h=JSON.parse(fs.readFileSync('history.json'))
const records=JSON.parse(fs.readFileSync('research.json')).records
const now=new Date('2026-12-19T16:51:00Z')
const ticket=t=>t.main.join(' ')+' + '+t.extra.join(' ')
const testCases={
 ssq:[['2 11 15 22 27 30 + 10','4 7 21 22 27 30 + 3','2 7 18 22 23 27 + 14'],['2 11 15 22 27 30 + 3','2 7 14 21 22 27 + 14','7 15 18 21 30 32 + 5']],
 dlt:[['1 13 24 25 28 + 8 12','6 13 17 28 31 + 6 8','8 13 23 26 28 + 1 8'],['1 13 24 25 28 + 1 8','1 17 24 28 29 + 1 12','6 8 13 23 32 + 8 10']]
}
for(const g of ['ssq','dlt']){
 const s=g==='ssq',rows=h[g].filter(r=>r.issue<='2026145')
 const prior=records.find(r=>r.id===(s?'c4bdbc53':'a5100021'))
 const lock=records.find(r=>r.id===(s?'5445fd62':'4dbd2456'))
 const log={records:[{...prior,status:'settled',actual:rows[0]},...(lock?[{...lock,status:'pending',actual:null}]:[])]}
 test(g+' same draw comparison keeps the lead pools, changes three singles and preserves records',()=>{
  const before=JSON.stringify(log),b=board50(g,rows,log,null,now)
  assert.equal(b.pause,undefined);assert.equal(b.id,s?'2026146':'26146')
  assert.equal(b.date,s?'2026-12-20':'2026-12-21')
  assert.deepEqual(b.a.panel[0].slice(0,3).map(key47),b.b.panel[0].slice(0,3).map(key47))
  assert.deepEqual(b.a.singles.map(ticket),testCases[g][0])
  assert.deepEqual(b.b.singles.map(ticket),testCases[g][1])
  assert.deepEqual(b.a.shared,s?[22,27]:[13,28]);assert.deepEqual(b.b.shared,[])
  assert.equal(b.a.pairs,4);assert.equal(b.b.pairs,s?5:6)
  assert.equal(b.a.unique,s?59:66);assert.equal(b.a.unique,b.b.unique)
  const html=html50(b)
  assert.ok(html.includes('逐注看换入、换出')&&html.includes('三注单式都调整'))
  if(lock){
   assert.equal(b.current,!s);assert.ok(html.includes('data-ready50="locked"'))
   assert.equal(b.lock.unique,s?58:66)
   assert.equal(moves50(b.lock.comp,b.b.comp,g),s?'红球 21 → 09':'不变')
   assert.equal(html.includes('class="rad50 new50"'),s)
   assert.ok(html.includes(s?'A 单式已包含在主复式里':'4dbd2456'))
   assert.ok(html.includes(s?'02 07 15 21 22 27 30 32 + 08 10':'01 06 13 18 24 25 32 + 06 08 12'))
  }
  assert.equal(JSON.stringify(log),before)
 })
 test(g+' protected cutoff, stale data, partial history and invalid lock',()=>{
  const end=new Date(drawDeadline(g,s?'2026-12-20':'2026-12-21'))
  for(const b of [board50(g,rows,log,null,end),board50(g,rows,log,{games:{[g]:{latestIssue:'2026146'}}},now),board50(g,rows.slice(0,30),log,null,now),board50(g,rows,null,null,now),board50(g,[rows[0],...rows.slice(2)],log,null,now)]){
   assert.ok(b.pause);assert.ok(!html50(b).includes('data-copy50'))
  }
  if(lock){
   const bad=structuredClone(log)
   bad.records.at(-1).joint.stages[2].main[0]=99
   assert.ok(board50(g,rows,bad,null,now).pause)
   assert.ok(board50(g,rows,{records:[...log.records,log.records.at(-1)]},null,now).pause)
  }
  const trial=board50(g,rows,{records:log.records.slice(0,1)},null,now)
  assert.equal(trial.lock,undefined);assert.ok(!trial.pause);assert.ok(html50(trial).includes('data-ready50="trial"'))
 })
}
test('screen-local clipboard errors allow manual selection',async()=>{
 let selected=false,focused=false
 const area={hidden:true,value:'X',select(){selected=true},focus(){focused=true}}
 const button={closest(){return {querySelector(){return area}}}}
 await copy50(button,null);assert.ok(selected&&focused&&!area.hidden)
 let copied=''
 await copy50(button,{writeText(t){copied=t}});assert.equal(copied,'X')
})
test('existing tools, new controls and service worker',()=>{
 const read=f=>fs.readFileSync(f,'utf8'),s=read('index.html'),sw=read('sw.js')
 const ids=Array.from(s.matchAll(/\sid="([^"]+)"/g),x=>x[1])
 assert.equal(ids.length,new Set(ids).size)
 for(const page of ['home','decision','trend','pick','compound','insights','shape','coverage','kill','research','review','history','data']){
  assert.ok(ids.includes(page));assert.ok(s.includes('data-page="'+page+'"'))
 }
 for(const f of ['app.js','board50.js','home50.css','five-page.js'])assert.ok(sw.includes(f+'?v=18.50'))
 assert.ok(ids.includes('today50')&&ids.includes('menu50')&&ids.includes('homeCandidateList'))
})

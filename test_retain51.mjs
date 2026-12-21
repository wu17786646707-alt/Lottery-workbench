import {RULE54,verify54} from './live54.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {board50,html50} from './board51.js'
import {RULE51,decide51,verify51,check51,diagnose51,distinct51} from './retain51.js'
import {real51,personals51,report51,reason51,shapes51} from './audit51.js'
import {decide49} from './five48.js'
import {stageFlow} from './stage-flow.js'
import {jointCard} from './joint-view.js'
import {run} from './automation_research.mjs'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const h=read('history.json'),log=read('research.json')
const now=new Date('2026-12-20T00:00Z')
for(const g of ['ssq','dlt']){
 const rows=h[g].filter(d=>d.issue<='2026145'),s=g==='ssq'
 const w=decide51(rows,g),j=w.joint
 test(g+' same 23+6 and 15+4 pools, nested personal tickets, no forced switch',()=>{
  const legacy=decide49(rows,g,{previous:{issue:rows[0].issue,main:j.stages[2].main,source:'replay'}}).joint
  assert.deepEqual(j.stages.slice(0,2),legacy.stages.slice(0,2))
  assert.deepEqual(j.stages[2].main,legacy.five.result.repeat.before)
  assert.deepEqual(check51(j,g),j.retention.distinct)
  assert.equal(j.retention.distinct.inside[0],true)
  const t=j.stages[3]
  assert.equal(distinct51(j.stages[2],[t,t,t],g).unique,s?56:63)
  for(const group of j.review.panel)for(const [level,t]of group.entries()){
   for(const part of ['main','extra']){
    assert.ok(t[part].every(n=>!level||group[level-1][part].includes(n)))
    assert.ok(t[part].every(n=>!j.exclusions[part].some(x=>x.number===n)))
   }
  }
  assert.equal(j.retention.shadow.main.length,23);assert.equal(j.retention.shadow.extra.length,6)
  assert.deepEqual(j.retention.shadow[s?'extra':'main'],j.stages[0][s?'extra':'main'])
 })
 test(g+' reasons, evidence integrity and overlap presentation',()=>{
  const rec={game:g,baseIssue:rows[0].issue,joint:j,targetDate:s?'2026-12-20':'2026-12-21',createdAt:now.toISOString(),status:'pending',id:'test51'}
  assert.ok(verify51(rec,rows))
  const damage=JSON.parse(JSON.stringify(rec));damage.joint.retention.n=17
  assert.equal(verify51(damage,rows),null)
  for(const i of [0,1,2])for(const [k,count]of Object.entries(s?{main:33,extra:16}:{main:35,extra:12}))for(let n=1;n<=count;n++){
   const explanation=reason51(j,i,k,n,w)
   assert.doesNotMatch(explanation,/undefined|NaN|没有对应|未能复现/)
  }
  assert.ok(stageFlow(rec,{rows}).includes('data-flow-mode'))
  assert.match(jointCard(rec),/V18.51/)
  assert.match(shapes51(g,j),/奇偶比.*大小比.*和值.*跨度.*三区/)
  const roll=board50(g,rows,{records:[rec]},null,now)
  assert.equal(roll.pause,undefined);assert.equal(roll.current,true)
  assert.equal(roll.b.unique,j.retention.distinct.unique)
  assert.match(html50(roll),/单式已包含在主复式里/)
  assert.ok(board50(g,rows,{records:[damage]},null,now).pause)
 })
 test(g+' count public results only for the correct pre-draw records',()=>{
  const records=log.records.filter(r=>r.game===g&&r.targetDate<=rows[0].date)
  let actual=real51(g,rows,{records})
  assert.ok(actual.length>=8)
  const saved=records.find(x=>x.id===actual[0].id)
  const fake={...saved,createdAt:saved.targetDate+'T23:59:00+08:00'}
  const partial={...saved,joint:null}
  assert.equal(real51(g,rows,{records:[fake,partial]}).length,0)
  assert.equal(real51(g,rows,{records:[saved,saved]}).length,1)
  const q=decide51(rows.slice(1),g).joint
  let trial=[{d:rows[0],base:rows[1].issue,j:q}]
  const separate=personals51(g,rows,{records})
  assert.ok(separate.every(group=>group.length>=actual.length))
  const html=report51(g,actual,trial,rows[0].issue,separate)
  assert.match(html,/三位研究员各自的大底命中/)
  assert.ok(html.includes('随机基准')&&html.includes('V18.51 历史模拟'))
  assert.doesNotMatch(html,/undefined|NaN|Infinity/)
  assert.deepEqual(diagnose51(q.stages,rows[0]).flatMap(x=>x.lost.main).sort(),rows[0].main.filter(v=>!q.stages[3].main.includes(v)).sort())
  const b=board50(g,rows,{records},null,now)
  assert.equal(b.pause,undefined);assert.equal(b.current,false)
  assert.ok(html50(b).includes('V18.51'))
 })
}
test('settlement attaches early losses to each lock and preserves all saved numbers',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'retention-'))
 try{
  const write=(name,x)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(x))
  const readLog=()=>read(path.join(dir,'research.json')).records
  const save=date=>write('history',Object.fromEntries(['ssq','dlt'].map(g=>[g,h[g].filter(d=>d.date<=date)])))
  save('2026-12-16')
  run(new Date('2026-12-17T00:15Z'),dir)
  const originals=readLog()
  assert.equal(originals.length,2)
  for(const t of originals)assert.equal(t.joint.rule,RULE54)
  save('2026-12-19')
  run(now,dir)
  for(const orig of originals){
   const t=readLog().find(x=>x.id===orig.id)
   assert.equal(t.status,'settled')
   assert.ok(verify54(t,h[t.game]))
   assert.deepEqual(t.joint,orig.joint)
   assert.deepEqual(t.retention51.stages,diagnose51(orig.joint.stages,t.actual,t.joint.exclusions))
   assert.deepEqual(t.retention51.shadow,diagnose51([t.joint.retention.shadow],t.actual)[0])
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('legacy branches report re-entry explicitly and never count it as continuous retention',()=>{
 const d={main:[1,2,3],extra:[8]}
 const t=diagnose51([{main:[1,2],extra:[8]},{main:[2],extra:[]},{main:[2,3],extra:[8]}],d,{main:[{number:3}]})
 assert.deepEqual(t[0].killed.main,[3])
 assert.deepEqual(t[1].lost,{main:[1],extra:[8]})
 assert.deepEqual(t[2].returned,{main:[3],extra:[8]})
 assert.deepEqual(t[2].lost,{main:[],extra:[]})
})
test('charts, review, history, data and preexisting tools are reachable',()=>{
 const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8')
 for(const id of ['patternPanel','wideTrendPanel','trendMain51','patternStats','plots51','matrix51']){
  assert.ok(html.includes('href="#'+id+'"')&&html.includes('id="'+id+'"'))
 }
 for(const id of ['trendCanvas','charts','omissionMatrix','loss51','menu50','archive50','widePlot','history','kill','data'])assert.ok(html.includes('id="'+id+'"'))
 for(const f of ['board51.js','app.js','five-page.js','retention-ui.js','retention51.css'])assert.ok(sw.includes(f+'?v=18.51'))
})

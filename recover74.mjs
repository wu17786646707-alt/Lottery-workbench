// One documented repair of a missing draw. No guess, no replacement of prior facts.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {consecutive47} from './combo47.js'
const read=()=>JSON.parse(fs.readFileSync('history.json','utf8'))
const record={issue:'2026149',date:'2026-12-28',main:[1,15,18,23,33],extra:[6,7]}
const sources=['上海体彩 26149 期开奖公告 https://www.shsportslottery.com/dlt/kjgg.html','甘肃体彩 26149 期开奖公告 https://www.gstc.org.cn/newsDetail/070100/81188']
export function recover74(H){
 const rows=H.dlt
 assert.ok(consecutive47(rows.toReversed(),'dlt'),'History must be continuous before repair')
 assert.ok(!(H.quarantine||[]).some(q=>q.game==='dlt'&&q.issue===record.issue),'Draw under review, aborting')
 const r=rows.find(x=>x.issue===record.issue)
 if(r){
  for(const k of Object.keys(record))assert.deepEqual(r[k],record[k],'Conflicting 26149 draw, aborting')
  if(r.verification==='cross-checked')return false
  r.verification='cross-checked'
  r.sources=[...new Set([...(r.sources||[]),...sources])]
 }else{
  assert.equal(rows[0].issue,'2026148')
  assert.equal(rows[0].date,'2026-12-26')
  assert.ok(!rows.some(t=>t.date>=record.date))
  rows.unshift({...structuredClone(record),verification:'cross-checked',sources})
 }
 assert.ok(consecutive47(rows.toReversed(),'dlt'))
 const p=(H.provenance??={}).dlt??={}
 Object.assign(p,{latestIssue:rows[0].issue,rows:rows.length,checked:rows.filter(t=>t.verification==='cross-checked').length,status:'26149 已按两地体彩公告核对补录，接口状态单列',manual26149:sources})
 H.generatedAt=new Date().toISOString()
 return true
}
if(process.argv.includes('--repair')){
 const H=read()
 if(recover74(H))fs.writeFileSync('history.json',JSON.stringify(H,null,2)+'\n')
}

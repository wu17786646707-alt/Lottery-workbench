// Installation-only reconciliation. Normal future draws use the same run() as this installer.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {run} from './automation_research.mjs'
import {verify56,RULE56} from './live56.js'
import {consecutive47} from './combo47.js?v=18.48'
import {drawDeadline} from './issue-context.js'
const read=f=>JSON.parse(fs.readFileSync(f+'.json','utf8'))
const h=read('history'),before=read('research').records
for(const g of ['ssq','dlt'])assert.ok(consecutive47(h[g].slice().reverse(),g),'Incomplete history '+g)
const now=new Date()
const result=run(now)
const log=read('research')
for(const r of before){
 const t=log.records.find(x=>x.id===r.id)
 assert.ok(t,'Original record missing')
 if(t.status===r.status)assert.deepEqual(t,r)
 else{
  assert.equal(r.status,'pending');assert.equal(t.status,'settled')
  for(const k of Object.keys(r))if(k!=='status')assert.deepEqual(t[k],r[k],k+' was changed during settlement')
 }
}
const draw=h.dlt.find(x=>x.issue==='2026146')
assert.ok(draw&&draw.date==='2026-12-21')
const match=log.records.filter(x=>x.game==='dlt'&&x.targetDate===draw.date)
assert.equal(match.length,1)
assert.equal(match[0].status,'settled')
assert.equal(match[0].actual.issue,draw.issue)
for(const part of ['main','extra'])assert.deepEqual(match[0].actual[part],draw[part])
for(const r of log.records.filter(r=>!before.some(x=>x.id===r.id))){
 assert.equal(r.policy,RULE56)
 assert.equal(r.status,'pending')
 assert.ok(verify56(r,h[r.game]))
 assert.ok(Date.now()<drawDeadline(r.game,r.targetDate))
 assert.equal(log.records.filter(x=>x.game===r.game&&x.targetDate===r.targetDate).length,1)
}
console.log(JSON.stringify(result.diagnostics))

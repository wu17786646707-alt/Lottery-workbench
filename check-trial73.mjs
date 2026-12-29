import fs from 'node:fs'
import assert from 'node:assert/strict'
import {track73,serialize73,branch73,measure73,expand73} from './trial73.mjs'
import {drawDeadline} from './issue-context.js'
import {RULE69,verify69} from './records69.js'
import {RULE75,verify75} from './records75.js'
import {verify62} from './model62.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const history=read('history.json'),log=read('research.json'),health=read('health.json')
const snapshot=JSON.stringify(log),at=new Date()
const inspect=(trial,when=at)=>track73(trial,history,log.records,health.games,when,log.superseded||[])
const state=inspect(log.trial73)
assert.deepEqual(state.errors,{})
assert.equal(JSON.stringify(log),snapshot)
const comparisons=[]
for(const g of ['ssq','dlt']){
 const a=health.games[g].activePlan
 if(!a||Date.parse(a.createdAt)>+at||+at>=drawDeadline(g,a.targetDate)||health.games[g].publication68?.hold||health.games[g].statusCode!=='on-schedule')continue
 if(a.rule===RULE75){
  const original=log.records.filter(r=>r.game===g&&r.status==='pending')
  assert.equal(original.length,1)
  const r=original[0]
  assert.equal(r.id,a.id)
  assert.equal(r.createdAt,a.createdAt)
  assert.equal(r.baseIssue,a.baseIssue)
  assert.equal(r.targetDate,a.targetDate)
  const run=verify75(r,history[g],log.records)
  assert.ok(run)
  verify62(r,history[g])
  assert.equal(expand73(run.plan,g).length,g==='ssq'?59:66)
  assert.ok(!state.state[g].some(z=>z.frozen.reference===r.id))
  comparisons.push([g,a.id,'新版独立核验'])
  continue
 }
 assert.equal(a.rule,RULE69)
 const t=state.state[g].find(z=>z.frozen.reference===a.id)
 assert.ok(t&&!t.outcome)
 const x=t.frozen
 assert.equal(x.original.yuan,g==='ssq'?118:132)
 assert.equal(x.candidate.yuan,x.original.yuan)
 assert.equal(x.original.memory.length,3)
 assert.deepEqual(verify69(log.records.find(q=>q.id===a.id),history[g],log.records).plan,x.original.plan)
 for(const ticket of [x.original,x.candidate]){
  const all=expand73(ticket.plan,g)
  assert.equal(all.length,ticket.lines)
  assert.equal(measure73(ticket.plan,g,all[0]).compound.jackpot,1)
  assert.equal(measure73(ticket.plan,g,all.at(-1)).compound.jackpot,0)
  assert.equal(measure73(ticket.plan,g,all.at(-1)).whole.jackpot,1)
 }
 assert.ok(!inspect(undefined,new Date(drawDeadline(g,a.targetDate))).state[g].length)
 const bad=structuredClone(state.state)
 bad[g].at(-1).frozen.candidate.plan.comp.main[0]=0
 assert.ok(inspect(bad).errors[g])
 comparisons.push([g,x.reference,x.targetIssue,x.original.yuan])
}
assert.deepEqual(inspect(state.state).state,state.state)
if(state.changed){
 const after={...log,trial73:state.state}
 const bytes=serialize73(after)+'\n'
 const z=JSON.parse(bytes)
 assert.deepEqual(z,after)
 delete z.trial73
 const {trial73,...previous}=log
 assert.deepEqual(z,previous)
 if(process.argv.includes('--register'))fs.writeFileSync('research.json',bytes)
}
console.log('V18.73 checked',comparisons,'no original record modified')

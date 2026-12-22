import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import {lossModel,lossHTML} from './dlt-loss551.js'
import {snapshot55} from './near55.js'
import {decide54} from './live54.js'
import {tally52} from './gate52.js'
const read=p=>JSON.parse(fs.readFileSync(p+'.json','utf8'))
const h=read('history').dlt.filter(d=>d.issue<='2026145')
const d={issue:'2026146',main:[2,11,15,21,25],extra:[2,12],date:'2026-12-21'}
const data=[d,...h],r=read('research').records.find(x=>x.id==='4dbd2456')
const at=Date.parse('2026-12-21T14:00:00Z')
const only=(...records)=>({records})
test('Loss review uses authenticated historic record, no changes when settled, disjoint recaps',()=>{
 const log=only(r),before=JSON.stringify(log)
 const q=lossModel(data,log,at)
 assert.deepEqual(q.stats,{n:0,s:0,unique:66})
 assert.equal(q.tagged,false)
 assert.equal(q.union.main.length,17);assert.equal(q.union.extra.length,5)
 const hits=tally52(d,{record:q.lock.chain,trial:q.plans.O,challenge:q.h})
 assert.deepEqual(hits.record,[[3,1],[1,1],[1,1],[1,0]])
 assert.deepEqual(hits.trial,[[4,1],[2,1],[2,1],[2,1]])
 assert.deepEqual(hits.challenge,[[5,2],[5,1],[1,1],[1,1]])
 assert.deepEqual(q.rowsOut[5],['后 02','频次','未进大底','未进大底'])
 assert.ok(lossHTML(q).includes('61880'))
 assert.equal(JSON.stringify(log),before)
 assert.doesNotMatch(lossHTML(q),/undefined|NaN|Infinity/)
})
test('Loss review hides conflicting locks and guards dates',()=>{
 assert.equal(lossModel(data,only(r),at-3600000),null)
 assert.equal(lossModel(data,only(r,r),at).lock,null)
 const bad=structuredClone(r);bad.joint.stages[2].main.reverse()
 assert.equal(lossModel(data,only(bad),at).lock,null)
 assert.equal(lossModel(data,only({...r,createdAt:'2026-12-21T13:30:00Z'}),at).lock,null)
 assert.equal(lossModel(data,only({...r,status:'settled',actual:{...d,extra:[3,12]}}),at).lock,null)
 assert.equal(lossModel(data.slice(1),only(r),at).delayed,true)
 assert.equal(lossModel([d,...h.slice(1)],only(r),at),null)
})
test('Loss review never certifies an altered study',()=>{
 const j=decide54(h,'dlt').joint
 const modes=['analyst','veteran','trend'],panel=j.review.panel
 const lock={game:'dlt',baseIssue:h[0].issue,targetDate:d.date,createdAt:r.createdAt,window:h.length,joint:j,status:'settled',actual:d,
  picks:modes.map((mode,i)=>({mode,...panel[i][3]})),compoundPicks:modes.map((mode,i)=>({mode,...panel[i][2]})),
  columnSourceByMode:Object.fromEntries(modes.map((m,i)=>[m,panel[i][0]])),goldByMode:Object.fromEntries(modes.map(m=>[m,[]])),
  stagesByMode:Object.fromEntries(modes.map((m,i)=>[m,panel[i].slice(1)])),hits54:tally52(d,j.lab54.sets),study55:snapshot55(h,'dlt',j)}
 lock.hits55=tally52(d,lock.study55.plans)
 assert.ok(lossModel(data,only(lock),at).tagged)
 lock.hits55.O[0][0]=5
 assert.equal(lossModel(data,only(lock),at).tagged,false)
})

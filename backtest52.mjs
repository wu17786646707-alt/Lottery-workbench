import {compare52} from './compare52.js'
import {ledger48} from './dist48.js'
import {consecutive47,valid47} from './combo47.js?v=18.48'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const g=process.argv[2],k=g==='ssq'?6:5
const rows=JSON.parse(fs.readFileSync(new URL('history.json',import.meta.url)))[g].slice().reverse()
assert.ok(['ssq','dlt'].includes(g)&&consecutive47(rows,g))
const ledger=ledger48(g)
for(let i=0;i<rows.length;i++){
 if(i>=60){
  const past=rows.slice(0,i).reverse()
  const {run,O,S,F,H,B,C}=compare52(past,g,{book:ledger.read()})
  const [A,B0,C0]=run.joint.review.panel
  const plans={A,O:O.stages,S:S.stages,F:F.stages,H:H.stages,B0,B:B.stages,C0,C:C.stages}
  for(const [tag,stages]of Object.entries(plans)){
   assert.equal(stages.length,4)
   for(const [l,t]of stages.entries()){
    assert.ok(valid47(t,g,[23,15,k+2,k][l],[6,4,8-k,7-k][l]))
    for(const part of ['main','extra']){
     assert.ok(t[part].every(x=>!l||stages[l-1][part].includes(x)))
     assert.ok(run.joint.exclusions[part].every(f=>!t[part].includes(f.number)))
    }
   }
  }
  assert.deepEqual(F.stages[0],O.stages[0])
  assert.deepEqual(S.stages[0],A[0])
  assert.deepEqual(H.stages.slice(2),A.slice(2))
  const {issue,date,main,extra}=rows[i]
  process.stdout.write(JSON.stringify({base:past[0].issue,d:{issue,date,main,extra},plans})+'\n')
 }
 ledger.push(rows[i])
}

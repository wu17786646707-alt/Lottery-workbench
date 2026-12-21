// Run with node backtest51.mjs ssq (or dlt). One JSON record per unseen target.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ledger48} from './dist48.js'
import {decide49} from './five48.js'
import {decide51,diagnose51,parts51} from './retain51.js'
import {outer49} from './spread49.js'
import {combinations47,consecutive47} from './combo47.js?v=18.48'
const g=process.argv[2],s=g==='ssq',k=s?6:5,max=s?33:35,n=s?16:12
const rows=JSON.parse(fs.readFileSync(new URL('history.json',import.meta.url)))[g].slice().reverse()
assert.ok(['ssq','dlt'].includes(g)&&consecutive47(rows,g))
const state=ledger48(g),sorted=x=>x.slice().sort((a,b)=>a-b)
const pick=(p,k)=>sorted(p.slice(0,k).map(x=>x.n))
const freq=(p,k,key)=>pick([...p].sort((a,b)=>b[key]-a[key]||a.n-b.n),k)
const univ=Array.from({length:n},(_,i)=>i+1)
const opp=s?[]:combinations47(univ,6)
const pairCount=Array.from({length:n+1},()=>Array(n+1).fill(0))
function pairPlus30(plan) {
 const allowed=new Set(plan.rear.map(x=>x.n)),rank=Object.fromEntries(plan.rear.map((f,i)=>[f.n,1-i/n]))
 let best=-1,choice
 for(const a of opp){
  if(!a.every(x=>allowed.has(x)))continue
  let merit=0
  for(let i=0;i<6;i++){
   merit+=rank[a[i]]
   for(let j=0;j<i;j++)merit+=pairCount[a[j]][a[i]]/15
  }
  if(merit>best){best=merit;choice=a}
 }
 return choice
}
function add(d,f){
 if(!s){const [a,b]=sorted(d.extra);pairCount[a][b]+=f}
}
let previous=null
for(let i=0;i<rows.length;i++){
 if(i>=60){
  const past=rows.slice(0,i).reverse(),book=state.read()
  const old=decide49(past,g,{book,previous}),fresh=decide51(past,g,{book,contrast:true})
  const x=old.joint,y=fresh.joint,p=fresh.plans.analyst,a=p.ranked,e=p.rear
  assert.deepEqual(x.stages.slice(0,2),y.stages.slice(0,2))
  assert.deepEqual(x.five.result.repeat.before,y.stages[2].main)
  assert.deepEqual(x.stages[2].extra,y.stages[2].extra)
  const v=outer49(a,g)
  const main={rank:pick(a,23),noKill:pick(p.allMain,23),zones:v.band,mixed:v.mixed,hot:freq(a,23,'thirty'),recent:freq(a,23,'ten'),gap:freq(a,23,'miss')}
  const extra={rank:pick(e,6),noKill:pick(p.allRear,6),hot:freq(e,6,'thirty'),recent:freq(e,6,'ten'),gap:freq(e,6,'miss'),...(s?{}:{pair:pairPlus30(p)})}
  const naive=[[23,6],[15,4],[k+2,8-k],[k,7-k]].map(([m,q])=>({main:pick(a,m),extra:pick(e,q)}))
  const p49=x.review.panel.map(z=>z[3]),p51=y.review.panel.map(z=>z[3])
  const oldSingles=x.five.spread.before
  const kill=Object.fromEntries(parts51.map(k=>[k,y.exclusions[k].map(x=>x.number)]))
  const d=rows[i]
  const trace=diagnose51(y.stages,d,y.exclusions)
  assert(!trace.some(r=>r.returned.main.length||r.returned.extra.length))
  const out={g,base:past[0].issue,d:{issue:d.issue,date:d.date,main:d.main,extra:d.extra},kill,main,extra,old:x.stages,fresh:y.stages,free:fresh.free,without:fresh.alt,naive,oldSingles,p49,p51,
    distinct:y.retention.distinct,signal:y.retention.signal.groups.length,active:y.retention.dims.map(q=>+q.active),
    rejected:x.five.notes.map(t=>t.rejected??0),ranks:{main:a.map(f=>f.n),extra:e.map(f=>f.n)},personal:y.review.panel.slice(1),replaced:x.five.result.repeat.changed}
  process.stdout.write(JSON.stringify(out)+'\n')
  previous={issue:d.issue,main:x.stages[2].main,source:'replay'}
 }
 state.push(rows[i]);add(rows[i],1);if(i>=30)add(rows[i-30],-1)
}

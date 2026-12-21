// Single, fixed comparison (combined rule F vs A). E-values use only prospectively archived draws.
// The neutral hypothesis is uniform independent draws. Equal-sized, predeclared pools have
// equiprobable discordant wins, regardless of overlap or their dependence on past draws.
import {drawDeadline} from './issue-context.js'
import {choose} from './dist48.js'
import {valid47,key47,expand47} from './combo47.js?v=18.48'
export const RULE52='research-v18.52-paired'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const sides=['main','extra']
export function allowed52(t,g){
 const k=g==='ssq'?6:5
 return Array.isArray(t)&&t.length===4&&t.every((p,i)=>valid47(p,g,[23,15,k+2,k][i],[6,4,8-k,7-k][i])&&(!i||sides.every(s=>p[s].every(n=>t[i-1][s].includes(n)))))
}
export function fair52(g,i){
 const k=g==='ssq'?6:5
 return choose([23,15,k+2,k][i],k)*choose([6,4,8-k,7-k][i],7-k)/(choose(k===6?33:35,k)*choose(k===6?16:12,7-k))
}
const full=(x,y)=>sides.every(k=>y[k].every(n=>x[k].includes(n)))
export function tally52(draw,plans){
 return Object.fromEntries(Object.entries(plans).map(([key,q])=>[key,q.map(t=>sides.map(k=>t[k].filter(n=>draw[k].includes(n)).length))]))
}
export function empty52(){
 return {n:0,last:'',levels:[0,1,2,3].map(()=>[0,0,0,0])}
}
export function add52(before,plans,d){
 const A=plans.A,F=plans.F
 if(d.issue<=before.last)throw Error('重复或倒序结算')
 return {n:before.n+1,last:d.issue,levels:before.levels.map(([o,n,w,l],i)=>{
  const x=full(A[i],d),y=full(F[i],d)
  return [o+Number(x),n+Number(y),w+Number(!x&&y),l+Number(x&&!y)]
 })}
}
function mixture(w,l,p,qs){
 return qs.reduce((s,q)=>s+Math.exp(Math.min(600,w*Math.log(q/p)+l*Math.log((1-q)/(1-p)))),0)/qs.length
}
export function gate52(g,state){
 const tests=state.levels.slice(0,2).map(([a,f,w,l],i)=>{
  const p=fair52(g,i)
  const random=mixture(f,state.n-f,p,[1.25,2,4].map(x=>p*x))
  const prior=mixture(w,l,.5,[.6,.75,.9])
  return {random,prior,pass:f>a&&random>=40&&prior>=40}
 })
 return {tests,pass:tests.every(t=>t.pass)&&state.levels.slice(2).every(([a,f])=>f>=a)}
}
export function prior52(g,rows,records=[]){
 const ix=new Map(rows.map((d,i)=>[d.issue,i])),seen=new Set()
 const sorted=records.filter(r=>r.game===g&&r.joint?.rule===RULE52&&r.status==='settled'&&r.actual?.issue>'2026145'&&ix.has(r.actual.issue)).sort((a,b)=>a.actual.issue.localeCompare(b.actual.issue))
 let state=empty52()
 for(const rec of sorted){
  const d=rec.actual,i=ix.get(d.issue),l=rec.joint.lab52,stamp=Date.parse(rec.createdAt)
  if(!l||!l.plans||!l.before||seen.has(d.issue)||rows[i+1]?.issue!==rec.baseIssue||d.date!==rows[i].date||d.date!==rec.targetDate||
    !(drawDeadline(g,rows[i+1].date)<stamp&&stamp<drawDeadline(g,d.date))||key47(rows[i])!==key47(d)||!allowed52(l.plans.A,g)||!allowed52(l.plans.F,g)||
    l.which!==(gate52(g,state).pass?'F':'A')||!same(rec.joint.stages,l.plans[l.which])||!same(state,l.before))throw Error('前瞻对照记录断裂或期次不符')
  state=add52(state,l.plans,d)
  if(!same(rec.after52,state)||!same(rec.outcomes52,tally52(d,l.plans)))throw Error('复盘结果与原记录不符')
  seen.add(d.issue)
 }
 return state
}
// Do not invent a substitute when two published research tickets coincide.
export function compact52(g,comp,singles){
 const {keys}=expand47(comp,g),base=keys.size,kept=[],skip=[],inside=singles.map(x=>keys.has(key47(x)))
 singles.forEach((t,i)=>{
  const k=key47(t)
  if(keys.has(k))skip.push(i)
  else {kept.push(i);keys.add(k)}
 })
 return {base,inside,repeated:skip.filter(i=>!inside[i]),kept,skip,total:base+singles.length,unique:keys.size}
}

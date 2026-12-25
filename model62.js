// Only COMPLETED transitions ending at or before the basis are counted.
// This descriptive distribution is deliberately separate from V18.56 ticket scoring.
import {dims62,bins62,measure62,baseline62,sizes62} from './shape62.js'
import {consecutive47,key47} from './combo47.js?v=18.48'
import {drawDeadline,tentativeIssue} from './issue-context.js'
const sides=['main','extra']
const ok=(v,message='形态样本校验失败')=>{if(!v)throw Error(message)}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const pairKey62=q=>q.big+' / '+q.odd
const inc=(row,k)=>{row[k]=(row[k]||0)+1}
const labelSort=(a,b)=>{
 const x=(a.match(/\d+/g)||[]).map(Number),y=(b.match(/\d+/g)||[]).map(Number)
 for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i]
 return 0
}
export function order62(map){
 return Object.keys(map).sort((a,b)=>map[b]-map[a]||labelSort(a,b))
}
function cell(from){return {from,n:0,counts:{},recent:{},last:[]}}
function append(c,next,i,to){
 c.n++;inc(c.counts,next)
 if(i<=30)inc(c.recent,next)
 if(c.last.length<6)c.last.push([to,next])
}
function build(g,past,s){
 const fields=dims62(g,s),a=past.map(row=>bins62(g,s,row[s])),first=a[0]
 const single=Object.fromEntries(fields.map(f=>[f,cell(first[f])]))
 const together=pairKey62(first),cross={both:cell(together),big:cell(together),odd:cell(together)}
 for(let i=1;i<a.length;i++){
  const prev=a[i],next=a[i-1],to=past[i-1].issue
  for(const f of fields)if(prev[f]===first[f])append(single[f],next[f],i,to)
  if(prev.big===first.big&&prev.odd===first.odd){
   for(const f of ['both','big','odd'])append(cross[f],f==='both'?pairKey62(next):next[f],i,to)
  }
 }
 return {prev:measure62(g,s,past[0][s]),single,cross}
}
export function forecast62(g,past){
 ok(sizes62[g]&&past.length>=2&&consecutive47(past.slice().reverse(),g),'历史有缺期、乱序或号码异常，暂停形态估计。')
 return {g,base:past[0].issue,start:past.at(-1).issue,size:past.length,main:build(g,past,'main'),extra:build(g,past,'extra')}
}
// Exploratory query. It never replaces the forecast or the score.
export function query62(g,s,past,big,odd){
 ok(past.length>=2&&consecutive47(past.slice().reverse(),g))
 const q={big,odd},values=past.map(r=>bins62(g,s,r[s]))
 const c=Object.fromEntries(['both','big','odd'].map(f=>[f,cell(pairKey62(q))]))
 for(let i=1;i<values.length;i++){
  if(values[i].big!==big||values[i].odd!==odd)continue
  for(const f of Object.keys(c))append(c[f],f==='both'?pairKey62(values[i-1]):values[i-1][f],i,past[i-1].issue)
 }
 return c
}
// All tied leaders are shown. An exact tie has no unique first and is not counted as a correct forecast.
export function peak62(c){
 if(!c.n)return []
 const keys=order62(c.counts)
 return keys.filter(v=>c.counts[v]===c.counts[keys[0]])
}
export function hit62(c,observed){
 const a=peak62(c)
 return a.length!==1||observed==null?null:a[0]===observed
}
export function table62(g,s,f,c){
 const theory=baseline62(g,s)[f]
 const labels=Object.keys(theory).sort((a,b)=>(c.counts[b]||0)-(c.counts[a]||0)||labelSort(a,b))
 return labels.map(label=>{
  const count=c.counts[label]||0,p=theory[label]
  return {label,count,raw:c.n?count/c.n:null,fair:p,smooth:(count+100*p)/(c.n+100),recent:c.recent[label]||0}
 })
}
export function grade62(forecast,actual){
 const {g,base}=forecast
 ok(actual.issue>base)
 const out={}
 for(const s of sides){
  const q=bins62(g,s,actual[s]),t=forecast[s]
  out[s]={actual:q,hits:Object.fromEntries(dims62(g,s).map(f=>[f,hit62(t.single[f],q[f])])),joint:hit62(t.cross.both,pairKey62(q))}
 }
 return out
}
function snapshot(g,rec,rows){
 const f=forecast62(g,rows)
 const pack=c=>[c.from,c.n,c.counts]
 const side=s=>({single:Object.fromEntries(dims62(g,s).map(d=>[d,pack(f[s].single[d])])),joint:pack(f[s].cross.both)})
 return {rule:'adjacent-62.1',g,base:f.base,start:f.start,size:f.size,date:rec.targetDate,id:rec.id,stamp:rec.createdAt,
  original:[rec.joint.stages[2],...rec.joint.review.panel.map(p=>p[3])].map(key47),
  main:side('main'),extra:side('extra')}
}
function checkBase(r,rows){
 const stamp=Date.parse(r.createdAt),g=r.game
 ok(r.id&&rows.length>=60&&r.baseIssue===rows[0]?.issue&&r.window===rows.length&&
     stamp>=drawDeadline(g,rows[0].date)&&stamp<drawDeadline(g,r.targetDate)&&r.targetDate>rows[0].date)
}
export function lock62(r,rows){
 ok(r.status==='pending'&&!r.actual&&!r.shape62&&!r.grade62)
 checkBase(r,rows)
 return snapshot(r.game,r,rows)
}
export function verify62(r,rows,write=false){
 const i=rows.findIndex(x=>x.issue===r.baseIssue),g=r.game
 ok(i>=0&&r.shape62?.rule==='adjacent-62.1')
 const past=rows.slice(i,i+r.shape62.size)
 checkBase(r,past)
 if(!same(r.shape62,snapshot(g,r,past)))throw Error('原形态档与基期重算不一致')
 if(r.status==='pending'){
  ok(i===0&&!r.actual&&!r.grade62&&!write)
  return null
 }
 const actual=rows[i-1]
 ok(r.status==='settled'&&actual&&r.actual?.date===r.targetDate&&r.targetDate===actual.date&&r.actual.issue===actual.issue&&key47(r.actual)===key47(actual)&&consecutive47([past[0],actual],g))
 const result=grade62(forecast62(g,past),actual)
 if(!write||r.grade62)ok(same(result,r.grade62),'原形态计分与重算不一致')
 return result
}

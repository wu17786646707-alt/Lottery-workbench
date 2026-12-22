// Pure functions. No target number, draw id, date or future row is passed into a decision.
import {combinations47,key47,valid47} from './combo47.js?v=18.48'
import {encode,fair48} from './dist48.js'
import {allowed52,compact52} from './gate52.js'
export const fields56=['main','extra']
const asc=(a,b)=>a-b
const order=(a,b)=>b.score-a.score||a.n-b.n
const sorted=a=>a.slice().sort(asc)
const check=(x,m)=>{if(!x)throw Error(m)}
const subset=(a,b)=>a.every(n=>b.includes(n))
const inside=(t,c)=>fields56.every(s=>subset(t[s],c[s]))
const avg=(a,f)=>a.reduce((s,n)=>s+f(n),0)/a.length
const cached=new Map()
const combinations=(a,k)=>{
 const key=a.length*100+k
 if(!cached.has(key))cached.set(key,combinations47(a.map((_,i)=>i),k))
 return cached.get(key).map(row=>row.map(i=>a[i]))
}
export const labels56=['无','图形','跨期','两项']
export function features56(g,s,facts,lists){
 const size=(g==='ssq'?[33,16]:[35,12])[+(s==='extra')]
 check(facts.length===size&&facts.filter(x=>x[6]).length===1,'缺少排除依据')
 const f=facts.map(([base,short,delta,long,_shape,_len,ban],i)=>{
  const n=i+1,tag=+lists.G.includes(n)+2*lists.F.includes(n)
  return {n,tag,ban:!!ban,base,freq:[short,2*short-delta,long],band:!short?0:short>=(g==='ssq'&&s==='extra'?2:3)?2:1}
 })
 for(const x of f){
  const weights=x.freq.map((v,i)=>f.filter(y=>y.freq[i]>v).length)
  x.score=.5*(1-avg(weights,v=>v)/(size-1))+.5*x.base
  check(Number.isFinite(x.score),'频次数据不完整')
 }
 return [null,...f]
}
// Allocate contested seats by least represented source. Use the old pool only to break ties with no evidence.
function admit(by,input,seed,size,previous){
 const keep=seed.slice(),trace=[]
 check(subset(seed,input)&&size<=input.length&&size>=seed.length,'保护号码缺失')
 const group=[1,2,3].map(tag=>{
  const sorted=input.map(n=>by[n]).filter(x=>x.tag===tag).sort(order)
  return {tag,n:sorted.length,held:sorted.filter(q=>seed.includes(q.n)).length,rest:sorted.filter(q=>!seed.includes(q.n))}
 })
 const other=input.filter(n=>!by[n].tag&&!seed.includes(n)).sort((a,b)=>+previous.includes(b)-Number(previous.includes(a))||order(by[a],by[b]))
 while(keep.length<size){
  const q=group.filter(c=>c.rest.length).sort((a,b)=>a.held*b.n-b.held*a.n||order(a.rest[0],b.rest[0]))[0]
  const n=q?q.rest.shift().n:other.shift()
  if(q)q.held++
  keep.push(n);trace.push(n)
 }
 const out=sorted(keep)
 const excluded=input.filter(n=>by[n].tag&&!keep.includes(n))
 const requested=input.filter(n=>by[n].tag||seed.includes(n))
 check(excluded.length===Math.max(requested.length-size,0),'有可用名额但信号未保留')
 return {out,trace,excluded,need:requested.length}
}
function supplement(by,input,reference){
 const missing=input.filter(n=>by[n].tag&&!reference.includes(n))
 const first=admit(by,missing,[],Math.min(missing.length,reference.length),[])
 const result=admit(by,input,first.out,reference.length,reference)
 result.trace=[...first.trace,...result.trace]
 result.priority=missing
 result.uncovered=missing.filter(n=>!result.out.includes(n))
 check(result.uncovered.length===Math.max(0,missing.length-reference.length),'补位遗漏可用线索')
 return result
}
const mass={ssq:fair48('ssq'),dlt:fair48('dlt')}
export function footprint56(g,p){
 const seen=mass[g].map(()=>new Set())
 const k=g==='ssq'?6:5
 for(const row of combinations(p,k))encode(row,g).forEach((n,i)=>seen[i].add(n))
 return seen.map(z=>[...z].sort(asc))
}
function merit(by,nums,proportions){
 const hist=[0,0,0]
 let support=0,rank=0
 for(const n of nums){
  const x=by[n]
  hist[x.band]++
  rank+=x.score
  if(x.tag)support++
 }
 const balance=1-avg([0,1,2],i=>Math.abs(hist[i]/nums.length-proportions[i]))*1.5
 return (.4*rank+.4*support)/nums.length+.2*balance
}
function branch(g,s,by,pool,anchor){
 const main=s==='main',k=(g==='ssq'?6:5),take=main?k:7-k
 const proportions=[0,1,2].map(i=>pool.filter(n=>by[n].band===i).length/pool.length)
 const footprints=main?footprint56(g,anchor):null
 const gaps=main?mass[g].map((r,i)=>r.map((p,v)=>footprints[i].includes(v)?0:p)):null
 let best=null
 for(const nums of combinations(pool,take)){
  const q=merit(by,nums,proportions)
  let gain=0,absent=[]
  if(main){
   const a=encode(nums,g)
   for(let i=0;i<5;i++)if(gaps[i][a[i]]>0){gain+=gaps[i][a[i]];absent.push(i)}
  }else gain=+!subset(nums,anchor)
  const score=q+(main?.25:.15)*gain
  if(!best||score>best.score+1e-10)best={nums,score,gain,absent}
 }
 // A fully nested comparison compound for the separate single. It is never an additional wager.
 const left=pool.filter(n=>!best.nums.includes(n))
 let plus=null
 for(const rest of combinations(left,anchor.length-take)){
  const candidate=sorted([...best.nums,...rest])
  let fit=0
  if(main)footprint56(g,candidate).forEach((a,i)=>{for(const n of a)fit+=mass[g][i][n]/5})
  const v=merit(by,candidate,proportions)+.25*fit
  if(!plus||v>plus.v+1e-10)plus={candidate,v}
 }
 return {single:best.nums,alt:plus.candidate,missing:best.absent,gain:best.gain}
}
export function make56(g,A,singles,facts,lists){
 check(allowed52(A,g)&&singles.length===3&&key47(singles[0])===key47(A[3]),'基准层级不完整')
 const outer={},middle={},alt={},trial={},detail={}
 const comp=A[2],oldSing=A[3]
 const root=[],mid=[]
 for(const s of fields56){
  const by=features56(g,s,facts[s],lists[s])
  const numbers=by.slice(1).filter(x=>!x.ban).map(x=>x.n)
  const o=supplement(by,numbers,A[0][s])
  const m=supplement(by,o.out,A[1][s])
  const b=branch(g,s,by,m.out,comp[s])
  outer[s]=o.out;middle[s]=m.out;alt[s]=b.alt;trial[s]=b.single
  root.push(o.need);mid.push(m.need)
  detail[s]={by,o,m,b}
 }
 const pool=A
 const path=[outer,middle,alt,trial]
 check(allowed52(pool,g)&&allowed52(path,g),'分支越界')
 const missingRear=!subset(trial.extra,comp.extra)
 const supported=fields56.some(s=>trial[s].some(n=>!comp[s].includes(n)&&detail[s].by[n].tag))
 const gap=missingRear||detail.main.b.missing.length>0
 const replace=gap&&supported&&!inside(trial,comp)&&!singles.some(p=>key47(p)===key47(trial))
 const chosen=[replace?trial:oldSing,...singles.slice(1)]
 const before=compact52(g,comp,singles),after=compact52(g,comp,chosen)
 check(before.inside[0]&&after.unique===before.unique+Number(replace),'整注覆盖校验异常')
 const main=[A[0],A[1],comp,chosen[0]]
 const meta={root,mid,replace,missingRear,supported,gap,missing:detail.main.b.missing,before:before.unique,after:after.unique}
 return {main,pool,path,meta,detail,chosen}
}

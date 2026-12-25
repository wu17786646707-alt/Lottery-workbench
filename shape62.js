// Exact descriptions for any pool. Forecast bins are only for draw-sized sets.
import {choose,binLabel,fair48} from './dist48.js'
import {combinations47,valid47} from './combo47.js?v=18.48'
export const fields62=['odd','big','sum','span','zone','prime','road']
export const captions62={odd:'奇偶比',big:'大小比',sum:'和值',span:'跨度',zone:'三区',prime:'质合比',road:'012 路'}
export const titles62={ssq:{main:'红球',extra:'蓝球'},dlt:{main:'前区',extra:'后区'}}
export const sizes62={ssq:{main:6,extra:1},dlt:{main:5,extra:2}}
export const limits62={ssq:{main:33,extra:16},dlt:{main:35,extra:12}}
export const dims62=(g,s)=>g==='ssq'&&s==='extra'?fields62.filter(x=>x!=='span'):fields62
const primes=new Set([2,3,5,7,11,13,17,19,23,29,31])
export function measure62(g,s,nums){
 const n=nums.length,max=limits62[g]?.[s]
 if(!max||!n||new Set(nums).size!==n||nums.some(x=>!Number.isInteger(x)||x<1||x>max))throw Error('号码或分区有误')
 const ss=g==='ssq',main=s==='main'
 const t=main?(ss?17:18):(ss?9:7)
 const [a,b]=main?(ss?[11,22]:[12,24]):(ss?[6,11]:[4,8])
 const prime=[0,0,0],zone=[0,0,0],road=[0,0,0]
 let odd=0,big=0,sum=0,lo=max,hi=0
 for(const x of nums){
  odd+=x%2;big+=+(x>=t);sum+=x
  lo=Math.min(x,lo);hi=Math.max(x,hi)
  zone[x<=a?0:x<=b?1:2]++;prime[x===1?2:primes.has(x)?0:1]++;road[x%3]++
 }
 return {odd:odd+':'+(n-odd),big:big+':'+(n-big),sum,span:n===1?null:hi-lo,zone:zone.join(':'),prime:prime.join(':'),road:road.join(':')}
}
export function bucket62(g,s,q){
 const k={...q}
 if(s==='main'){
  const a=g==='ssq'?92:80
  k.sum=binLabel(g,2,Math.floor((q.sum-a)/20)+4)
  k.span=binLabel(g,3,Math.floor(q.span/5))
 }else if(g==='dlt'){
  const part=(x,w,end)=>{const m=Math.floor((x-1)/w)*w+1;return m+'–'+Math.min(end,m+w-1)}
  k.sum=part(q.sum,4,23);k.span=part(q.span,3,11)
 }else k.sum=String(q.sum).padStart(2,'0')
 return k
}
export function bins62(g,s,nums){return bucket62(g,s,measure62(g,s,nums))}
const memo=new Map()
export function baseline62(g,s){
 if(memo.has(g+s))return memo.get(g+s)
 const N=limits62[g][s],k=sizes62[g][s],den=choose(N,k)
 const table=Object.fromEntries(dims62(g,s).map(f=>[f,{}]))
 if(s==='main'){
  fair48(g).forEach((arr,d)=>arr.forEach((p,i)=>{if(p)table[fields62[d]][binLabel(g,d,i)]=p}))
  for(const [f,[a,b,c]] of [['prime',[11,N-12,1]],['road',[Math.floor(N/3),Math.ceil(N/3),Math.floor((N+1)/3)]]]){
   for(let i=0;i<=k;i++)for(let j=0;i+j<=k;j++){
    const h=k-i-j,n=choose(a,i)*choose(b,j)*choose(c,h)
    if(n)table[f][[i,j,h].join(':')]=n/den
   }
  }
 }else{
  for(const t of combinations47(Array.from({length:N},(_,i)=>i+1),k)){
   const tag=bins62(g,s,t)
   for(const f of dims62(g,s))table[f][tag[f]]=(table[f][tag[f]]||0)+1
  }
  for(const m of Object.values(table))for(const key of Object.keys(m))m[key]/=den
 }
 for(const row of Object.values(table)){
  if(Math.abs(Object.values(row).reduce((a,b)=>a+b,0)-1)>1e-9)throw Error('理论分布异常')
  Object.freeze(row)
 }
 memo.set(g+s,Object.freeze(table));return table
}
export function singleHits62(g,t,a){
 if(!valid47(t,g,sizes62[g].main,sizes62[g].extra)||!valid47(a,g,sizes62[g].main,sizes62[g].extra))throw Error('单注格式错误')
 const result={}
 for(const s of ['main','extra']){
  const picked=measure62(g,s,t[s]),actual=measure62(g,s,a[s]),p=bucket62(g,s,picked),q=bucket62(g,s,actual)
  const exact={},match={}
  for(const f of dims62(g,s)){exact[f]=picked[f]===actual[f];match[f]=p[f]===q[f]}
  result[s]={picked,actual,match,exact,numbers:t[s].filter(x=>a[s].includes(x)).length}
 }
 return result
}
// Each entry represents one complete ticket, including its own extra area.
export function scorePlan62(g,comp,singles,actual){
 const m=sizes62[g].main,b=sizes62[g].extra
 let list=[]
 if(comp){
  if(!valid47(comp,g,comp.main.length,comp.extra.length)||comp.main.length<m||comp.extra.length<b||choose(comp.main.length,m)*choose(comp.extra.length,b)>5000)throw Error('复式格式或规模有误')
  list=combinations47(comp.main,m).flatMap(main=>combinations47(comp.extra,b).map(extra=>({main,extra})))
 }
 const tally=t=>({ticket:t,...singleHits62(g,t,actual)})
 const items=list.map(tally),abc=singles.map(tally)
 const key=t=>t.main.slice().sort((x,y)=>x-y).join(',')+'+'+t.extra.slice().sort((x,y)=>x-y).join(',')
 const dist=Object.fromEntries(['main','extra'].map(s=>[s,Object.fromEntries(dims62(g,s).map(f=>[f,{
  hits:items.filter(t=>t[s].match[f]).length,exact:items.filter(t=>t[s].exact[f]).length
 }]))]))
 const top=items.filter(x=>!items.some(y=>y.main.numbers>=x.main.numbers&&y.extra.numbers>=x.extra.numbers&&(y.main.numbers>x.main.numbers||y.extra.numbers>x.extra.numbers)))
 const best=[...new Set(top.map(t=>t.main.numbers+'+'+t.extra.numbers))]
 const joint=items.filter(t=>['main','extra'].every(s=>Object.values(t[s].match).every(Boolean))).length
 return {items,dist,abc,joint,best,n:items.length,unique:new Set([...list,...singles].map(key)).size}
}

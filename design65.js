// Deterministic design. Inputs are the pre-draw tickets and history ending on the base issue.
// No realized outcomes are used for substitutions. No clock, randomness, external state or network.
const byNum=(a,b)=>a-b
const sorted=a=>[...a].sort(byNum)
const subset=(a,b)=>a.every(v=>b.includes(v))
const same=(a,b)=>String(a)===String(b)
const key=t=>t.main.join(',')+'+'+t.extra.join(',')
export const fs65=['big','odd','zone','prime','road','sum','span']
const primes=new Set([2,3,5,7,11,13,17,19,23,29,31])
export function combos(a,k){
 if(k===1)return a.map(x=>[x])
 const r=[]
 function add(i,b){
  if(b.length===k){r.push(b);return}
  for(let j=i;j<=a.length-k+b.length;j++)add(j+1,b.concat(a[j]))
 }
 add(0,[]);return r
}
function compare(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0}
function features(g,main){
 let odd=0,big=0,f=0,m=0,p=0,o=0,l=0,r=0,sum=0
 const ss=g==='ssq',u=ss?11:12,w=ss?17:18
 for(let x of main){
  big+=+(x>=w);odd+=x%2;sum+=x
  if(x<=u)f++;else if(x<=2*u)m++
  if(x%3===0)l++;else if(x%3===1)r++
  if(x===1)o++;else if(primes.has(x))p++
 }
 const k=main.length,a=ss?92:80,b=a+Math.floor((sum-a)/20)*20,d=Math.floor((main.at(-1)-main[0])/5)*5
 return [big+':'+(k-big),odd+':'+(k-odd),[f,m,k-f-m].join(':'),[p,k-p-o,o].join(':'),[l,r,k-l-r].join(':'),b+'–'+(b+19),d+'–'+Math.min(d+4,ss?32:34)]
}
// Update suffix counters only when the next observation has become known.
export function tracker(g,catalog){
 const fields=fs65.map(f=>{
  const c=catalog[g].main[f],den=Object.values(c).reduce((a,b)=>a+b,0)
  return {f,prior:Object.fromEntries(Object.entries(c).map(([k,n])=>[k,30*n/den])),cur:null,L:0,counts:new Map()}
 })
 function push(draw){
  const y=features(g,draw.main)
  fields.forEach((t,j)=>{
   const z=y[j]
   if(!(z in t.prior))throw Error('invalid bin')
   for(let L=1;L<=t.L;L++){
    const k=t.cur+'|'+L
    if(!t.counts.has(k))t.counts.set(k,{n:0,by:{}})
    const b=t.counts.get(k);b.n++;b.by[z]=(b.by[z]||0)+1
   }
   t.L=t.cur===z?t.L+1:1;t.cur=z
  })
 }
 function targets(){
  return fields.map(t=>{
   const r=t.counts.get(t.cur+'|'+t.L)||{n:0,by:{}}
   const value=z=>t.prior[z]+(r.by[z]||0)
   const top=Object.keys(t.prior).sort((a,b)=>value(b)-value(a)||(a<b?-1:a>b?1:0)).slice(0,2)
   return {f:t.f,cur:t.cur,L:t.L,n:r.n,top}
  })
 }
 return {push,targets}
}
function mainAdjust(x,targets){
 const g=x.game,k=g==='ssq'?6:5,m=x.comp.main
 const acceptable=targets.map(t=>new Set(t.top)),cache=new Map()
 function qualify(a){
  const id=a.join(',')
  if(!cache.has(id)){
   const v=features(g,a)
   let score=0;for(let j=0;j<v.length;j++)score+=+acceptable[j].has(v[j])
   cache.set(id,score)
  }
  return cache.get(id)
 }
 function value(pool){return combos(pool,k).reduce((n,t)=>n+ +(qualify(t)>=5),0)}
 const before=value(m)
 let result=m,after=before
 // Keep the originally higher-ranked numbers in a tie. Only act on strict improvement.
 for(let add of x.rank.main)if(!m.includes(add))for(let drop of [...x.rank.main].reverse())if(m.includes(drop)){
  const a=sorted([...m.filter(z=>z!==drop),add]),v=value(a)
  if(v>after){after=v;result=a}
 }
 return {main:result,before,after}
}
function sides(g,t){
 const b=g==='ssq'?9:7
 return +(new Set(t.map(x=>x%2)).size===2) + +(new Set(t.map(x=>x>=b)).size===2)
}
function rearAdjust(x){
 const c=x.comp.extra,g=x.game
 let best=sides(g,c),choice=c
 // One substitution if it adds a mixed parity and/or high–low dimension.
 for(let add of x.rank.extra)if(!c.includes(add))for(let drop of [...x.rank.extra].reverse())if(c.includes(drop)){
  const a=sorted(c.map(z=>z===drop?add:z)),v=sides(g,a)
  if(v>best){choice=a;best=v}
 }
 return choice
}
export function fixSlots(x,c,onlyDuplicates,allowMain=()=>true){
 const g=x.game,b=g==='ssq'?1:2
 const tails=combos(c.extra,b),used=new Set(tails.map(String)),seen=new Set()
 const slots=x.singles.slice(),todo=[]
 slots.forEach((t,i)=>{
  const dup=seen.has(key(t))||(subset(t.main,c.main)&&subset(t.extra,c.extra)&&allowMain(t))
  if(onlyDuplicates?dup:used.has(String(t.extra)))todo.push(i)
  else {seen.add(key(t));used.add(String(t.extra))}
 })
 // Do not take away a later protected single. Prefer the inner shortlist, a minimum change,
 // a balanced pair, then the original model ranking. Ties use ascending number order.
 const rank=x.rank.extra.concat(x.big.extra.filter(n=>!x.rank.extra.includes(n)))
 for(const i of todo){
  const a=slots[i],ranked=combos(x.big.extra,b).filter(t=>!used.has(String(t))).map(t=>{
   const cost=[t.filter(v=>!x.pool.extra.includes(v)).length,t.filter(v=>!a.extra.includes(v)).length,-sides(g,t),t.reduce((s,v)=>s+rank.indexOf(v),0),...t]
   return {t,cost}
  }).sort((a,b)=>compare(a.cost,b.cost))
  if(!ranked[0])throw Error('No valid alternative')
  const extra=ranked[0].t
  used.add(String(extra));slots[i]={main:a.main,extra}
 }
 return {comp:c,singles:slots}
}
export function design(x,targets){
 const {comp,singles}=x,m=mainAdjust(x,targets),e=rearAdjust(x)
 const r={main:comp.main,extra:e},joint={main:m.main,extra:e}
 const plans={
   V:{comp,singles},
   D:fixSlots(x,comp,true),
   S:fixSlots(x,comp,false),
   R:{comp:r,singles},
   M:{comp:{main:m.main,extra:comp.extra},singles},
   P:fixSlots(x,r,false),
   J:fixSlots(x,joint,false)
 }
 return {plans,fit:[m.before,m.after]}
}
// Equal-budget sensitivity check. Keep 56 of 63 DLT compound lines using only positions.
// Drop each cyclic adjacent pair of front positions in turn and one rotating rear pair.
export function omit(comp,period){
 let omitted=new Set()
 for(let i=0;i<7;i++){
  const main=comp.main.filter((n,j)=>j!==i&&j!==(i+1)%7)
  const extra=combos(comp.extra,2)[(period+i)%3]
  omitted.add(key({main,extra}))
 }
 return omitted
}
export function discountedD(x,period){
 const set=omit(x.comp,period)
 return fixSlots(x,x.comp,true,t=>!set.has(key(t)))
}

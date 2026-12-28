// Pure policy. No target issue, winning draw, cost or environment clock is an input.
// rows are newest first. memory holds this arm's own preceding compounds.
import {officialExclusions} from './engine.js'
export const RULE69='research-v18.69-rotation'
export const release69=Date.parse('2026-12-27T00:00:00+08:00')
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const by=(a,b)=>b.score-a.score||a.tie-b.tie||a.n-b.n
const sorted=v=>[...v].sort((a,b)=>a-b)
const ids=a=>sorted(a.map(f=>f.n))
const cfg=g=>g==='ssq'?[33,16,6,1,11]:[35,12,5,2,12]
const common=(a,b)=>a.filter(n=>b.includes(n)).length
const group=(a,b)=>({main:ids(a),extra:ids(b)})
function mix(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
export function rank69(rows,g,memory=[],ban=officialExclusions(rows,g)){
 const [M,B]=cfg(g),out={}
 for(const side of ['main','extra']){
  const max=side==='main'?M:B
  const last=rows[0][side],prior=rows[1][side],mem=memory.slice(0,3)
  const excluded=ban[side].map(t=>t.number)
  const seed=last.reduce((s,n)=>mix(s*31+n),side==='main'?13:17)
  const facts=Array.from({length:max},(_,i)=>{
   const n=i+1,h=[0,0,0]
   for(let j=0;j<30;j++)if(rows[j][side].includes(n))h[Math.floor(j/10)]++
   const miss=rows.findIndex(t=>t[side].includes(n))
   const prev=mem.map(t=>t[side].includes(n))
   const used=prev.filter(Boolean).length,streak=prev.indexOf(false)<0?prev.length:prev.indexOf(false)
   const ray=[1,-1].some(d=>last.includes(n-d)&&prior.includes(n-d-d))
   const base=h.reduce((s,n,i)=>s+[.40,.35,.25][i]*n/(n+2),0)
   const penalty=.12*used+.06*Math.max(0,streak-1)
   return {n,ten:h[0],twenty:h[0]+h[1],thirty:h[0]+h[1]+h[2],miss:miss<0?rows.length:miss,
    used,streak,ray,base,penalty,score:+(base+(ray?.04:0)-penalty).toFixed(9),tie:mix(seed+n),ban:excluded.includes(n)}
  }).sort(by)
  let rank=0
  for(const f of facts)f.rank=f.ban?null:++rank
  out[side]=facts
 }
 return out
}
// Distribute a child over zones, parity, size and the parent's recent cold group.
// Reserve enough neutral candidates in every main pool to satisfy final caps.
function choose(list,count,g,last,prev,mode,seen=null){
 const [M,,, ,width]=cfg(g),isComp=mode==='comp',single=!!seen
 const zone=n=>Math.floor((n-1)/width),low=n=>n<=Math.floor(M/2)
 const used=n=>prev.includes(n),repeat=n=>last.includes(n),neutral=n=>!used(n)&&!repeat(n)
 const cold=list.filter(x=>!x.ten).length/list.length
 const out=[],z=[0,0,0]
 let odd=0,small=0,chill=0,reuse=0,rep=0,free=0
 const reserve=mode==='pool'?(g==='ssq'?8:7):0
 for(let i=1;i<=count;i++){
  let best=null,price=-Infinity
  for(const f of list){
   if(out.includes(f))continue
   const n=f.n
   if(isComp&&(f.streak>=3||reuse+Number(used(n))>3||rep+Number(repeat(n))>2))continue
   if(reserve&&free+Number(neutral(n))+count-i<reserve)continue
   const district=zone(n)
   const value=f.score-.115*z[district]-.09*Math.abs(odd+(n%2)-i*.5)
     -.08*Math.abs(small+Number(low(n))-i*.5)-.105*Math.abs(chill+Number(!f.ten)-i*cold)
     -(single?.36*(seen[n]||0):0)
   if(value>price){best=f;price=value}
  }
  if(!best)break
  const n=best.n
  out.push(best);z[zone(n)]++;odd+=n%2;small+=Number(low(n));chill+=Number(!best.ten)
  reuse+=Number(used(n));rep+=Number(repeat(n));free+=Number(neutral(n))
 }
 return out.sort(by)
}
function extras(list,k,prev,kind,strict){
 if(kind==='pool'){
  const part=p=>{
   const available=list.filter(f=>f.n%2===p)
   const take=[]
   for(const f of available){
    if(take.length===k/2)break
    if(strict&&prev.includes(f.n)&&take.some(x=>prev.includes(x.n)))continue
    take.push(f)
   }
   return take
  }
  const a=[...part(0),...part(1)]
  if(a.length<k&&!strict)a.push(...list.filter(f=>!a.includes(f)).slice(0,k-a.length))
  return a.sort(by)
 }
 const x=list.slice(0,1)
 const append=want=>{
  const f=list.find(t=>!x.includes(t)&&(!want||t.n%2!==x[0].n%2)&&
    (!strict||!prev.includes(t.n)||!x.some(p=>prev.includes(p.n))))
  if(f)x.push(f)
 }
 append(true)
 for(let i=0;i<k&&x.length<k;i++)append(false)
 return x.sort(by)
}
function supplements(g,comp,big){
 const more=big.filter(f=>!comp.extra.includes(f.n)).map(f=>f.n)
 check(more.length>=3,'副区补位不足')
 if(g==='ssq')return more.slice(0,3).map(n=>[n])
 const [a,b,c]=more
 return [[a,b],[a,c],[b,c]].map(sorted)
}
export function spread69(g,v,rank){
 const extra=supplements(g,v.comp,rank.extra.filter(f=>v.big.extra.includes(f.n)))
 return {...v,singles:v.singles.map((p,i)=>({main:p.main,extra:extra[i]}))}
}
// Actual decision: nested 23+6, 15+4, compound. The three independent main
// supplements use the 15-pool. Their extra numbers use the 6-pool.
export function build69(rows,g,memory=[],options={}){
 check(['ssq','dlt'].includes(g)&&rows.length>=60,'历史不足')
 const [, ,k,b]=cfg(g),last=rows[0].main,prev=memory[0]?.main||[],pe=memory[0]?.extra||[]
 const exclusions=options.exclusions||officialExclusions(rows,g)
 const facts=options.facts||rank69(rows,g,memory,exclusions)
 const all=s=>facts[s].filter(f=>!f.ban),subset=(a,x)=>a.filter(f=>x.includes(f.n))
 const old=options.fixed,strict=!old
 const outer=old?subset(all('main'),old.big.main):choose(all('main'),23,g,last,prev,'pool')
 const side=old?subset(all('extra'),old.big.extra):extras(all('extra'),6,pe,'pool',strict)
 const mid=old?.mid?subset(outer,old.mid.main):choose(outer,15,g,last,prev,strict?'pool':'soft')
 const rear=old?.mid?subset(side,old.mid.extra):extras(side,4,pe,'pool',strict)
 const main=choose(mid,k+2,g,last,prev,'comp')
 // This relaxation is used only for ablation on frozen legacy pools.
 if(!strict&&main.length<k+2)main.push(...mid.filter(f=>!main.includes(f)).slice(0,k+2-main.length))
 const small=extras(rear,b+1,pe,'comp',strict)
 check([outer,side,mid,rear,main,small].map(x=>x.length).join()=== [23,6,15,4,k+2,b+1].join(),'组合席位异常')
 const comp=group(main,small),coverage=supplements(g,comp,side)
 const seen=Object.fromEntries(comp.main.map(n=>[n,1]))
 const singles=coverage.map(extra=>{
  const a=ids(choose(mid,k,g,last,[],'single',seen))
  for(const n of a)seen[n]=(seen[n]||0)+1
  return {main:a,extra}
 })
 if(strict){
  check(common(prev,comp.main)<=3&&common(last,comp.main)<=2&&common(pe,comp.extra)<=1,'超出复用上限')
  check(new Set(comp.extra.map(x=>x%2)).size===2&&!main.some(t=>t.streak>=3),'覆盖或轮换校验失败')
 }
 return {plan:{big:group(outer,side),mid:group(mid,rear),comp,singles},facts,exclusions}
}

export {choose,extras,supplements,by,group,ids}

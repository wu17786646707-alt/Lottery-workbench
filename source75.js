// This module only reads published draws. No list of prior tickets is accepted as evidence.
import {officialExclusions} from './engine.js'
export const RULE75='research-v18.75-draw'
export const release75=Date.parse('2026-12-29T00:00:00+08:00')
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const by=(a,b)=>b.score-a.score||a.tie-b.tie||a.n-b.n
const sorted=v=>[...v].sort((a,b)=>a-b)
const ids=a=>sorted(a.map(f=>f.n))
const cfg=g=>g==='ssq'?[33,16,6,1,11]:[35,12,5,2,12]
const group=(a,b)=>({main:ids(a),extra:ids(b)})
function mix(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
export function rank75(rows,g,_ignoredMemory){
 check(['ssq','dlt'].includes(g)&&rows.length>=60,'开奖历史不足')
 const ban=officialExclusions(rows,g)
 const [M,B]=cfg(g),out={}
 for(const side of ['main','extra']){
  const max=side==='main'?M:B
  const last=rows[0][side],prior=rows[1][side]
  const excluded=ban[side].map(t=>t.number)
  const seed=last.reduce((s,n)=>mix(s*31+n),side==='main'?13:17)
  const facts=Array.from({length:max},(_,i)=>{
   const n=i+1,h=[0,0,0]
   for(let j=0;j<30;j++)if(rows[j][side].includes(n))h[Math.floor(j/10)]++
   const miss=rows.findIndex(t=>t[side].includes(n))
   const ray=[1,-1].some(d=>last.includes(n-d)&&prior.includes(n-d-d))
   const base=h.reduce((s,n,i)=>s+[.40,.35,.25][i]*n/(n+2),0)
   return {n,ten:h[0],twenty:h[0]+h[1],thirty:h[0]+h[1]+h[2],miss:miss<0?rows.length:miss,
    used:0,streak:0,ray,base,penalty:0,score:+(base+(ray?.04:0)).toFixed(9),tie:mix(seed+n),ban:excluded.includes(n)}
  }).sort(by)
  let rank=0
  for(const f of facts)f.rank=f.ban?null:++rank
  out[side]=facts
 }
 return out
}
// trace is a passive output from the same selection pass used for the record.
function choose(list,count,g,last,mode,seen,trace){
 const [M,,,,width]=cfg(g)
 const cold=list.filter(x=>!x.ten).length/list.length
 const out=[],z=[0,0,0]
 let odd=0,small=0,chill=0,rep=0
 for(let i=1;i<=count;i++){
  let best=null,price=-Infinity
  const step=trace?{i,candidates:[]}:null
  for(const f of list){
   if(out.includes(f))continue
   const n=f.n
   if(mode==='comp'&&rep>=2&&last.includes(n)){
    if(step)step.candidates.push({n,reason:'已选满两个上期开奖号'})
    continue
   }
   const zone=Math.floor((n-1)/width)
   const district=.115*z[zone],parity=.09*Math.abs(odd+(n%2)-i*.5)
   const size=.08*Math.abs(small+Number(n<=Math.floor(M/2))-i*.5)
   const cool=.105*Math.abs(chill+Number(!f.ten)-i*cold)
   const spread=seen?.[n]? .36*seen[n]:0
   const value=f.score-district-parity-size-cool-spread
   if(step)step.candidates.push({n,score:f.score,district,parity,size,cool,spread,value})
   if(value>price){best=f;price=value}
  }
  check(best,'可选号码不足')
  const n=best.n
  if(step){step.winner=n;trace.push(step)}
  out.push(best);z[Math.floor((n-1)/width)]++;odd+=n%2;small+=Number(n<=Math.floor(M/2))
  chill+=Number(!best.ten);rep+=Number(last.includes(n))
 }
 return out.sort(by)
}
const pool=(list,k)=>[0,1].flatMap(p=>list.filter(f=>f.n%2===p).slice(0,k/2)).sort(by)
function extras(list,k){
 const out=[list[0],list.find(t=>t.n%2!==list[0].n%2)]
 if(k===3)out.push(list.find(t=>!out.includes(t)))
 return out
}
export function build75(rows,g,_ignoredMemory,options={}){
 const facts=rank75(rows,g),exclusions=officialExclusions(rows,g)
 const [, ,k,b]=cfg(g),last=rows[0].main
 const trace=options.trace?{}:null
 const select=(a,n,id,seen)=>choose(a,n,g,last,id,seen,trace?(trace[id]=[]):null)
 const outer=select(facts.main.filter(f=>!f.ban),23,'big')
 const mid=select(outer,15,'mid'),main=select(mid,k+2,'comp')
 const side=pool(facts.extra.filter(f=>!f.ban),6),rear=pool(side,4)
 const small=extras(rear,b+1)
 const comp=group(main,small)
 const more=side.filter(f=>!small.includes(f)).map(f=>f.n)
 const [x,y,z]=more
 const coverage=g==='ssq'?more.slice(0,3).map(n=>[n]):[[x,y],[x,z],[y,z]].map(sorted)
 // Only duplicates within this issue's bundle matter for supplementary coverage.
 const seen=Object.fromEntries(comp.main.map(n=>[n,1]))
 const singles=coverage.map((extra,i)=>{
  const a=ids(select(mid,k,'single'+(i+1),seen))
  for(const n of a)seen[n]=(seen[n]||0)+1
  return {main:a,extra}
 })
 check([outer,side,mid,rear,main,small].map(x=>x.length).join()===[23,6,15,4,k+2,b+1].join(),'组合席位异常')
 check(comp.main.filter(n=>last.includes(n)).length<=2&&new Set(comp.extra.map(n=>n%2)).size===2,'开奖重号或副区检查失效')
 check(new Set(singles.map(t=>t.extra.join(','))).size===3&&singles.every(t=>t.extra.every(n=>!comp.extra.includes(n))),'同一期重复')
 const plan={big:group(outer,side),mid:group(mid,rear),comp,singles}
 return {plan,facts,exclusions,...(trace?{trace}:{})}
}

// V18.49. These policies allocate a fixed number of tickets. They are not probability estimates.
import {shaped,modes,params} from './unified-rule.js'
import {combinations47,valid47} from './combo47.js?v=18.48'
import {encode,fair48} from './dist48.js'
export const RULE49='research-v18.49-coverage'
const asc=(a,b)=>a-b
const sorted=a=>a.slice().sort(asc)
const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0}
const nums=a=>sorted(a.map(f=>f.n))
const diff=(a,b)=>a.filter(x=>!b.includes(x))
const common=(a,b)=>a.filter(x=>b.includes(x))
const sum=a=>a.reduce((s,v)=>s+v,0)
const mean=(a,f)=>sum(a.map(f))/a.length
const rd=x=>+x.toFixed(7)
const guard=(b,msg)=>{if(!b)throw Error(msg)}
const shapeZone=g=>x=>Math.floor((x-1)/(g==='ssq'?11:12))
// Same input ranking in all three comparison arms. Quotas distribute 23 slots
// equally across zones and break ties by rank of the eighth available number.
export function outer49(rank,g){
 const zone=shapeZone(g),pure=nums(rank.slice(0,23))
 const count=[0,0,0],allowed=new Set()
 for(let step=0;step<23;step++){
  const low=Math.min(...count)
  const f=rank.find(v=>!allowed.has(v.n)&&count[zone(v.n)]===low)
  guard(f,'分区候选不足')
  count[zone(f.n)]++;allowed.add(f.n)
 }
 const band=sorted([...allowed])
 // Two lowest-frequency candidates, ties by longer miss, then by the original ranking.
 const cold=rank.slice().sort((a,b)=>a.thirty-b.thirty||b.miss-a.miss).slice(0,2).map(x=>x.n)
 const mixed=sorted([...cold,...rank.filter(f=>!cold.includes(f.n)).slice(0,21).map(f=>f.n)])
 return {pure,band,mixed,cold:sorted(cold),count}
}
function personal(p,g,i){
 const q=outer49(p.ranked,g),pool=i===1?q.band:q.mixed
 const shape={zone:shapeZone(g),shares:p.shares,odd:p.odd},w=params[modes[i]][2]
 const list=p.ranked.filter(x=>pool.includes(x.n))
 const reserve=i===2?q.cold:[]
 const mid=shaped(list,15,reserve,shape,w)
 // The low-frequency slots reach C's 15, with no automatic inclusion in any single.
 const small=shaped(mid,g==='ssq'?8:7,[],shape,w/2)
 const prev=p.gold
 p.gold=[]
 p.stages=p.stages.map((s,k)=>({...s,main:[pool,nums(mid),nums(small),s.main][k]}))
 return {prev,ranked:q.pure,reserve,count:[0,1,2].map(z=>pool.filter(x=>shape.zone(x)===z).length)}
}
function extra49(plans,g) {
 const ssq=g==='ssq',k=ssq?1:2,base=plans.analyst.stages[2].extra
 const occupied=new Set(combinations47(base,k).map(x=>x.join('.')))
 const notes=[],prev=[]
 for(const [i,mode] of modes.entries()){
  const p=plans[mode],order=p.rear.slice(0,6).map(f=>f.n)
  const before=p.stages[3].extra,mid=p.stages[1].extra,small=p.stages[2].extra
  const candidates=combinations47(order.slice(0,i?6:4),k).map(sorted)
    .filter(x=>!occupied.has(x.join('.')))
  const commonPrev=i===2?common(prev[0],prev[1]):[]
  const prior=base.concat(...prev)
  // Avoid a common rear anchor. Prefer a new parity if the compound is entirely even/odd.
  const cost=x=>[
   common(x,commonPrev).length,
   +(new Set(prior.concat(x).map(n=>n%2)).size===1),
   diff(x,mid).length,
   sum(x.map(n=>prev.filter(a=>a.includes(n)).length)),
   sum(x.map(n=>order.indexOf(n))),...x]
  candidates.sort((a,b)=>cmp(cost(a),cost(b)))
  const extra=candidates[0];guard(extra,'个人副区不够分配')
  const fill=(seed,size)=>sorted([...seed,...order.filter(x=>!seed.includes(x)).slice(0,size-seed.length)])
  const nextMid=diff(extra,mid).length?fill(extra,4):mid
  if(i){
   p.stages[1]={...p.stages[1],extra:nextMid}
   p.stages[2]={...p.stages[2],extra:fill(extra,k+1)}
  }
  p.stages[3]={...p.stages[3],extra}
  occupied.add(extra.join('.'));prev.push(extra)
  notes.push({before,mid,small,extra,added:diff(extra,mid),removed:diff(mid,nextMid)})
 }
 return notes
}
function singles49(prepared,g,dims,signal,notes){
 const k=g==='ssq'?6:5,p=prepared.plans,first=p.analyst.stages[3].main
 const main=p.analyst.stages[2].main,seen=new Set([...main,...first])
 const used=dims.map(()=>new Set())
 function mark(x){encode(x,g).forEach((v,i)=>used[i].add(v))}
 combinations47(main,k).forEach(mark);mark(first)
 const maxima=dims.map(d=>Math.max(...d.target))
 for(let i=1;i<=2;i++){
  const plan=p[modes[i]],mid=plan.stages[1].main,small=plan.stages[2].main
  const blocked=i===2?common(first,p.veteran.stages[3].main):[]
  const weight=i===1?[.38,.20,.08,.20,.14]:[.21,.14,.29,.22,.14]
  const rank=[];for(const f of plan.ranked)rank[f.n]=f.score
  let best=-Infinity,pick,parts,eligible=0,rejected=0
  const bestWith={}
  function candidate(a){
   if((i===1&&common(a,first).length>3)||common(a,blocked).length){rejected++;return}
   eligible++
   const f=encode(a,g)
   const terms=[mean(f,(v,d)=>dims[d].target[v]/maxima[d]),mean(a,v=>rank[v]),
    mean(a,v=>Math.min(3,prepared.signals[v].length)/3),mean(a,v=>+!seen.has(v)),
    mean(f,(v,d)=>+!used[d].has(v))]
   const bonus=signal.groups.some(q=>q.every(x=>a.includes(x))) ? .005 : 0
   const merit=sum(terms.map((v,d)=>v*weight[d]))+bonus
   if(merit>best+1e-9){best=merit;pick=a;parts=terms}
   for(const n of a)if(bestWith[n]==null||merit>bestWith[n])bestWith[n]=merit
  }
  for(const a of combinations47(small,k))candidate(a)
  for(const a of combinations47(small,k-1))for(const x of diff(mid,small))candidate(sorted([...a,x]))
  guard(pick,'分散约束下没有可用单式')
  plan.stages[3]={main:pick,extra:plan.stages[3].extra}
  const margin={}
  for(const v of diff(mid,pick))if(bestWith[v]!=null)margin[v]=rd(best-bestWith[v])
  notes[i]={eligible,duplicates:0,rejected,blocked,weights:weight,parts:parts.map(rd),
    merit:rd(best),margin,outside:diff(pick,small)}
  mark(pick);pick.forEach(x=>seen.add(x))
 }
}
export function apply49(prepared,g,dims,signal,notes){
 const p=prepared.plans
 const before=modes.map(m=>p[m].stages[3])
 const arms=outer49(p.analyst.ranked,g)
 const roles=[null,personal(p.veteran,g,1),personal(p.trend,g,2)]
 const extra=extra49(p,g)
 singles49(prepared,g,dims,signal,notes)
 return {before,arms,roles,extra}
}
export function profile49(comp,singles,g){
 const k=g==='ssq'?6:5,main=combinations47(comp.main,k),pairs=combinations47(comp.extra,7-k)
 const all=main.flatMap(a=>pairs.map(b=>({main:a,extra:b}))).concat(singles)
 const counts=(part)=>{const c={};for(const t of all)for(const v of t[part])c[v]=(c[v]||0)+1;return c}
 const rear={},parity=[0,0,0]
 for(const t of all){const key=t.extra.join('.');rear[key]=(rear[key]||0)+1;parity[t.extra.filter(v=>v%2).length]++}
 const shared=part=>singles.map(t=>t[part]).reduce(common)
 const par=main.map(a=>encode(a,g)),supp=singles.map(t=>encode(t.main,g))
 const gaps=fair48(g).map((q,i)=>{
  const zero=q.map((x,b)=>b).filter(b=>q[b]>0&&!par.some(t=>t[i]===b))
  return {zero,filled:zero.filter(b=>supp.some(t=>t[i]===b)),miss:zero.filter(b=>!supp.some(t=>t[i]===b))}
 })
 return {tickets:all.length,groups:main.length,main:counts('main'),extra:counts('extra'),
  pairs:Object.keys(rear).length,rear,parity,shared:shared('main'),commonRear:shared('extra'),gaps}
}
export function validate49(j,g){
 const d=j.five.spread,c=j.stages[2],s=j.review.panel.map(x=>x[3])
 guard(d&&j.five.v==='18.49'&&j.rule===RULE49,'缺少分散策略依据')
 const expected=g==='ssq'?5:6
 const sets=combinations47(c.extra,g==='ssq'?1:2).concat(s.map(x=>x.extra))
 guard(new Set(sets.map(x=>sorted(x).join('.'))).size===expected,'副区和复式重复')
 for(const key of ['main','extra'])guard(!s.map(x=>x[key]).reduce(common).length,'单式共同锚定')
 for(const arm of ['pure','band','mixed']){
  const a=d.arms[arm]
  guard(valid47({main:a,extra:[]},g,23,0)&&!j.exclusions.main.some(v=>a.includes(v.number)),'大底对照无效')
 }
 guard(String(d.arms.pure)===String(j.stages[0].main),'基准大底不一致')
 guard(d.roles[2].reserve.every(n=>j.review.panel[2][1].main.includes(n)),'低频观察号未到精选')
 guard(Math.max(...d.roles[1].count)-Math.min(...d.roles[1].count)===1,'三区配额不一致')
}

// Fixed-size, paired alternatives. No target/date/issue or winning number is used in selection.
import {valid47,score47,key47,expand47} from './combo47.js?v=18.48'
import {compact52} from './gate52.js'
import {moments48} from './dist48.js'
import {poolLoss,coverage48} from './five48.js'
import {ensure58 as check} from './inputs58.js'
export const variants58={V:'原主线',T:'仅强制补频次',P:'上版四项合用',R:'副区并列复选',M:'精选与复式复选',A:'只改补位 A',J:'新版三项合用'}
export const parts=['main','extra']
export const diff=(x,y)=>x.filter(n=>!y.includes(n))
export const inter=(x,y)=>x.filter(n=>y.includes(n))
const asc=(a,b)=>a-b
const sortBy=by=>(a,b)=>by[b].score-by[a].score||a-b
const clone=p=>p.map(({main,extra})=>({main:[...main],extra:[...extra]}))
const replace=(a,out,into)=>a.map(x=>x===out?into:x).sort(asc)
const eq=(x,y)=>key47(x)===key47(y)
const within=(a,b)=>parts.every(p=>!diff(a[p],b[p]).length)
const eps=1e-10
function opportunity(x){
 const by=x.by.extra,group=by.slice(1),low=Math.min(...group.map(f=>f.freq[2]))
 const tied=group.filter(f=>f.freq[2]===low).map(f=>f.n)
 const excluded=group.filter(f=>f.ban)
 check(excluded.length===1&&tied.includes(excluded[0].n),'副区排除记录异常')
 return {tied,old:excluded[0].n}
}
// For a tie only, put the removed candidate back into competition.
// Restrict edits to that candidate and a displaced seat at each layer.
function rear(x,out,trace){
 const by=x.by.extra,{old,tied}=opportunity(x)
 if(tied.length===1)return
 for(let i=0;i<3;i++){
  const oldSet=out.plan[i].extra
  if(i&&!out.plan[i-1].extra.includes(old))break
  const missing=i?diff(oldSet,out.plan[i-1].extra):[]
  const edge=missing[0]??[...oldSet].sort(sortBy(by)).at(-1)
  const take=missing.length>0||by[old].score>by[edge].score+eps
  trace.push({type:'rear',i,s:'extra',out:edge,add:old,take,inherit:!!missing.length})
  if(!take)break
  out.plan[i].extra=replace(oldSet,edge,old)
 }
}
// One improving edit per layer. No mandatory frequency bucket. A change to the
// 15-set must also preserve the quality of the smaller compound if affected.
function refine(x,out,trace){
 const by=x.by.main,p=out.plan
 const dims=x.targets.map(target=>({target,base:target}))
 const goals=moments48(x.g,dims)
 const utility=(list,i)=>{
  const quality=list.reduce((t,n)=>t+by[n].score,0)/list.length
  const loss=i===1?poolLoss(list,x.g,goals):coverage48(list,x.g,dims).loss
  const extra=x.groups.some(set=>set.every(n=>list.includes(n)))?.005:0
  return quality-.1*loss+extra
 }
 for(const i of [1,2]){
  const pool=p[i].main,c=p[2].main
  const candidates=diff(p[i-1].main,pool).sort(sortBy(by))
  const cur=utility(pool,i),start=utility(c,2)
  let chosen=null
  for(const add of candidates)for(const drop of pool){
   if(by[add].score<=by[drop].score+eps)continue
   const next=replace(pool,drop,add)
   const gain=utility(next,i)-cur
   if(gain<=eps||gain<=(chosen?.gain??0)+eps)continue
   const smaller=i===2?next:replace(c,drop,add)
   if(i===1&&c.includes(drop)&&utility(smaller,2)+eps<start)continue
   chosen={gain,drop,add,next,smaller}
  }
  if(chosen){
   p[i].main=chosen.next;p[2].main=chosen.smaller
   trace.push({type:'main',i,s:'main',out:chosen.drop,add:chosen.add,take:true,carried:i===1&&c.includes(chosen.drop)})
  }
 }
}
// Attack a missed area only if an omitted eligible candidate scores higher
// than a shared A slot. Route it through the backup pools, respecting sizes.
function supplement(x,out,trace){
 const [big,mid]=out.branch,lead=out.plan[1],a=out.plan[3]
 if(!within(a,mid))return
 for(const s of parts){
  const by=x.by[s]
  const eligible=by.slice(1).filter(f=>!f.ban).map(f=>f.n)
  const old=inter(a[s],lead[s]).sort(sortBy(by)).at(-1)
  const add=diff(diff(eligible,lead[s]),a[s]).sort(sortBy(by))[0]
  if(!old||!add)continue
  const take=by[add].score>by[old].score+eps
  trace.push({type:'backup',i:3,s,out:old,add,take})
  if(take)for(const t of [big,mid,a])if(!t[s].includes(add))t[s]=replace(t[s],old,add)
 }
}
export function validate58(g,u,bc){
 const k=g==='ssq'?6:5,{plan:p,branch:b}=u
 check(p.length===4&&b.length===2&&bc.length===2,'层级数量异常')
 for(const [i,t] of [...p,...bc,...b].entries()){
  check(valid47(t,g,[23,15,k+2,k,k,k,23,15][i],[6,4,8-k,7-k,7-k,7-k,6,4][i]),'号码范围、去重或层级异常')
 }
 check(within(p[2],p[1])&&within(p[1],p[0])&&within(b[1],b[0]),'父池未保留子池号码')
 check(within(p[3],b[1])||within(p[3],p[2]),'单式 A 来源断开')
 return compact52(g,p[2],[p[3],...bc])
}
export function design58(x){
 const {g,basePlan,bc}=x
 const init=plan=>({plan:clone(plan),branch:clone(x.branch)})
 const V=init(basePlan),count=validate58(g,V,bc).unique
 const plans={V,T:init(x.forced),P:init(x.prev)},moves={},blocked=[]
 const {tied,old}=opportunity(x)
 for(const id of ['R','M','A','J']){
  const z=init(basePlan),trace=[]
  if(id==='J'||id==='R')rear(x,z,trace)
  if(id==='J'||id==='M')refine(x,z,trace)
  if(id==='J'||id==='A')supplement(x,z,trace)
  if(validate58(g,z,bc).unique!==count){plans[id]=V;blocked.push(id)}
  else plans[id]=z
  moves[id]=trace
 }
 for(const [id,z] of Object.entries(plans)){
  check(validate58(g,z,bc).unique===count,'整注种数变化')
  for(const s of parts){
   const bans=x.by[s].filter(f=>f?.ban).map(f=>f.n)
   const relaxed=s==='extra'&&tied.length>1&&(id==='R'||id==='J')
   for(const [idx,t] of [...z.plan,...z.branch,...bc].entries()){
    if(relaxed&&idx<3)continue
    check(!inter(t[s],bans).length,'排除号越界')
   }
  }
 }
 const facts=parts.map(s=>x.by[s].slice(1).map(f=>[...f.freq,f.miss,Math.round(10000*f.score)]))
 return {repair:distinct58(x),plans,bc:clone(bc),moves,blocked,count,tied,old,facts,active:x.active}
}
// [0..2] are main nested pools, [3..5] are separate complete tickets.
// For the cross product of a full compound only, any attainable maximum pair
// is simultaneously achieved in a constituent ticket.
export function evaluate58(g,data,d){
 const k=g==='ssq'?6:5,e=7-k
 check(valid47(d,g,k,e),'开奖号规格错误')
 const result={}
 for(const id of Object.keys(variants58)){
  const {plan,branch}=data.plans[id],tickets=[...plan,...data.bc],a=plan[3]
  const hits=tickets.map(t=>score47(t,d)),backHits=branch.map(t=>score47(t,d))
  const full=hits.map(([m,q])=>+(m===k&&q===e))
  const met=[0,1,2].map(t=>+hits.slice(2).some(([m,q])=>m>=k-t&&q===e))
  const loss=parts.map(s=>{
   const won=d[s],big=plan[0][s],mid=plan[1][s],comp=plan[2][s]
   const missed=diff(won,mid),caught=inter(missed,branch[1][s])
   const kept=inter(caught,a[s])
   return {outside:diff(won,big),cut:inter(missed,big),toSmall:diff(inter(won,mid),comp),missed,caught,kept,lost:diff(caught,kept)}
  })
  const changed=[0,1,2,3].map(i=>+!eq(plan[i],data.plans.V.plan[i]))
  result[id]={hits,backHits,full,met,loss,changed}
 }
 return result
}

// D is separate from the equal-distinct series. It fixes ONLY a duplicate of a
// whole constituent ticket. Reserve every old key before assigning free slots.
export function distinct58(x){
 const {g,basePlan:p,bc}=x,comp=p[2],old=[p[3],...bc],slots=clone(old)
 const parents=[within(p[3],x.branch[1])?x.branch[1]:p[1],...x.parents]
 const base=compact52(g,comp,old)
 const reserved=expand47(comp,g).keys
 for(const t of old)reserved.add(key47(t))
 const edits=[]
 for(const i of base.skip){
  const from=old[i],pool=parents[i]
  check(within(from,pool),'原方案超出研究员精选')
  let best=null
  for(const s of parts)for(const drop of from[s])for(const add of diff(pool[s],from[s])){
   const f=x.by[s];if(f[add].ban)continue
   const t={...from,[s]:replace(from[s],drop,add)},key=key47(t)
   if(reserved.has(key))continue
   const gain=f[add].score-f[drop].score
   if(!best||gain>best.gain+eps)best={s,drop,add,gain,t,key}
  }
  if(!best)continue
  slots[i]=best.t;reserved.add(best.key)
  edits.push({i,s:best.s,out:best.drop,add:best.add,pool:pool[best.s],inside:base.inside[i]})
 }
 const final=compact52(g,comp,slots),index=expand47(comp,g).keys
 for(const t of slots)index.add(key47(t))
 check(final.total===base.total&&final.unique===base.unique+edits.length&&index.size===reserved.size&&[...reserved].every(k=>index.has(k)),'整注覆盖有损失')
 return {slots,edits,before:base.unique,after:final.unique,total:base.total,skipped:base.skip}
}
export function scoreD58(g,data,d){
 const k=g==='ssq'?6:5,e=7-k
 check(valid47(d,g,k,e),'开奖规格错误')
 const {slots,edits}=data.repair
 const hits=[data.plans.V.plan[2],...slots].map(t=>score47(t,d))
 const met=[0,1,2].map(t=>+hits.some(([a,b])=>a>=k-t&&b===e))
 const extra=edits.map(({i})=>hits[1+i])
 return {hits,met,extra}
}

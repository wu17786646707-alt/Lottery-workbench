// V18.54. Scores order candidates, never estimate a probability.
// No lottery identity, draw issue or outcome is used for tie breaking.
import {encode,moments48,distribution48} from './dist48.js'
import {coverage48,poolLoss,search,optimise} from './five48.js'
import {modes,shaped,selectGold} from './unified-rule.js'
import {combinations47,consecutive47} from './combo47.js?v=18.48'
import {chain51} from './retain51.js'
import {allowed52} from './gate52.js'
export const rule54='research-v18.54-balanced'
const check=(b,t)=>{if(!b)throw Error(t)}
const avg=(a,f)=>a.reduce((s,n)=>s+f(n),0)/a.length
const desc=(a,b)=>b.score-a.score||a.n-b.n
const asc=(a,b)=>a-b
const ids=v=>v.map(f=>f.n).sort(asc)
export const styles54=[[.20,.25,.35,.10,.10]]
export const buckets54=['近十期未开','常温','活跃']
function classify(f,g,part){return f.ten===0?0:f.ten>=(g==='ssq'&&part==='extra'?2:3)?2:1}
function rank54(facts,paths,g,part,index){
 const [w10,w20,w30,change,pattern]=styles54[index],n=facts.length
 const total=f=>2*f.ten-f.change
 const list=facts.map(f=>{
  const twenty=total(f),shortRank=1+facts.filter(o=>o.ten>f.ten).length,midRank=1+facts.filter(o=>total(o)>twenty).length
  const frequency=w10*(shortRank-1)+w20*(midRank-1)+w30*(f.frequencyRank-1)
  const graphic=Math.min(1,(f.shapeKinds.length+paths[f.n].length)/6)
  const raw=1-pattern-(frequency+change*(f.trendRank-1))/(n-1)
  return {...f,twenty,band:classify(f,g,part),graphic,shortRank,midRank,baseScore:raw,score:raw+pattern*graphic}
 }).sort(desc)
 return list
}
// Allocate by population within the current parent. Largest remainder, capped by
// available seats. Equal remainders compare the strongest unselected candidate.
export function proportional54(list,size){
 check(Number.isInteger(size)&&size>0&&size<=list.length,'名额不合法')
 const groups=[0,1,2].map(i=>list.filter(f=>f.band===i).sort(desc))
 const counts=groups.map(x=>x.length)
 const seats=counts.map(c=>Math.floor(c*size/list.length))
 const order=groups.map((q,i)=>({i,q,r:q.length*size%list.length,next:q[seats[i]]}))
 .filter(x=>x.next).sort((a,b)=>b.r-a.r||desc(a.next,b.next))
 const left=size-seats.reduce((a,b)=>a+b,0)
 for(const s of order.slice(0,left))seats[s.i]++
 const pick=groups.flatMap((q,i)=>q.slice(0,seats[i])).sort(desc)
 check(pick.length===size,'配额计算失败')
 return {counts,seats,pick}
}
function solve(old,g,idx,book,paths,signal,outer=null){
 const k=g==='ssq'?6:5
 const tables={},info={},chosen={},plans={}
 for(const part of ['main','extra']){
  const isMain=part==='main',ban=old.exclusions[part][0].number
  const all=rank54(isMain?old.allMain:old.allRear,paths[part],g,part,idx)
  const eligible=all.filter(f=>f.n!==ban)
  const q=proportional54(eligible,isMain?23:6)
  const pool=outer?eligible.filter(f=>outer[part].includes(f.n)):q.pick
  const mid=proportional54(pool,isMain?15:4)
  info[part]={eligible:q.counts,outer:[0,1,2].map(i=>pool.filter(f=>f.band===i).length),mid:mid.seats}
  chosen[part]={pool,mid:mid.pick}
  tables[part]=eligible
  plans[isMain?'allMain':'allRear']=all
 }
 const byId=Object.fromEntries(tables.main.map(f=>[f.n,f]))
 const ref=moments48(g,book.dims)
 const combo=x=>signal.groups.some(group=>group.every(n=>x.includes(n)))?.005:0
 const quality=x=>avg(x,n=>byId[n].score)
 const lo=chosen.main.pool,seed=chosen.main.mid
 // Only substitutions within the temperature quotas at 15. No protected seed.
 const sameSeats=x=>{
  const counts=[0,0,0]
  for(const n of x)counts[byId[n].band]++
  return counts.every((c,i)=>c===info.main.mid[i])
 }
 const sub=search(ids(seed),ids(lo),[],x=>sameSeats(x)?poolLoss(x,g,ref)-.5*quality(x)-combo(x):100,2)
 // The small compound is free to relax the quotas. Compare all of its legal
 // k-subsets by shape, not just the shape of the k+2 numbers.
 const seedComp=tables.main.filter(f=>sub.pick.includes(f.n)).slice(0,k+2)
 const comp=search(ids(seedComp),sub.pick,[],x=>coverage48(x,g,book.dims).loss-.55*quality(x)-combo(x),2)
 const peaks=book.dims.map(d=>Math.max(...d.target))
 const fit=x=>encode(x,g).reduce((v,n,i)=>v+book.dims[i].target[n]/peaks[i],0)/5
 const mix=[.40,.53,.30][idx]
 const merit=x=>(1-mix)*quality(x)+mix*fit(x)+combo(x)
 const options=combinations47(comp.pick,k).map(x=>({x,s:merit(x)})).sort((a,b)=>b.s-a.s)
 const single=options[0].x
 const extra=chosen.extra.mid
 const stages=[ids(lo),sub.pick,comp.pick,single].map((main,i)=>({main,extra:i===0?ids(chosen.extra.pool):ids(extra.slice(0,[6,4,8-k,7-k][i]))}))
 check(allowed52(stages,g),'层级校验失败')
 const meta={...info,midChanges:sub.steps,compoundChanges:comp.steps,tests:options.length}
 return {...old,...plans,stages,gold:[],changes:{},alternative:0,ranked:tables.main,rear:tables.extra,meta}
}
// Old algorithm with either changed first-stage membership only or protection removed only.
function isolate(old,book,g,signal,paths,outer,noPin){
 const p=old.plans.analyst,k=g==='ssq'?6:5
 const group=p.ranked.filter(f=>outer.main.includes(f.n))
 const spec={zone:n=>Math.floor((n-1)/(k===6?11:12)),shares:p.shares,odd:p.odd}
 const mid=shaped(group,15,[],spec,.65)
 const gold=noPin?[]:selectGold(mid,spec.zone)
 const seed=shaped(mid,k+2,gold,spec,.325)
 const a={...p,ranked:group.concat(p.ranked.filter(f=>!outer.main.includes(f.n))),gold,stages:[outer,{main:ids(mid)},{main:ids(seed)}]}
 const ctx={plans:{analyst:a},signals:paths.main}
 const start=optimise(a,ctx,g,book,signal,null,null)
 const q=chain51(ctx,g,0,book.dims,signal,true,start).stages
 const extra=p.rear.filter(f=>outer.extra.includes(f.n))
 return {stages:q.map((t,l)=>({main:t.main,extra:ids(extra.slice(0,[6,4,8-k,7-k][l]))})),sub:start.sub,comp:start.main}
}
export function balanced54(rows,g,old,book,controls=true){
 check(['ssq','dlt'].includes(g)&&rows.length>=60&&consecutive47(rows.slice(0,60).reverse(),g),'至少需要最近 60 期连续记录')
 book=book||distribution48(rows,g)
 check(book.n===rows.length&&book.issue===rows[0].issue,'历史基准不符')
 const paths=old.joint.review.paths,signal=old.joint.retention.signal
 const A=old.joint.lab52.plans.A
 const ref=old.plans.analyst
 const noPin=isolate(old,book,g,signal,paths,A[0],true)
 const analyst={...ref,gold:[],changes:{},stages:noPin.stages,meta:{midChanges:noPin.sub.steps,compoundChanges:noPin.comp.steps,tests:g==='ssq'?28:21}}
 const veteran=solve(ref,g,0,book,paths,signal)
 const trend=solve(ref,g,0,book,paths,signal,A[0])
 const plans={analyst,veteran,trend}
 const panel=modes.map(m=>plans[m].stages)
 const X=veteran.stages
 const sets={A,X,G:analyst.stages,M:trend.stages}
 if(controls){
  sets.O=isolate(old,book,g,signal,paths,X[0],false).stages
  sets.R=A.map((t,i)=>({main:t.main,extra:X[i].extra}))
 }
 for(const c of Object.values(sets)){
  check(allowed52(c,g),'方案越界')
  for(const s of ['main','extra'])check(!c[0][s].some(n=>old.joint.exclusions[s].some(u=>u.number===n)),'误用杀号')
 }
 return {plans,panel,sets}
}

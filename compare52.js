import {poolLoss,coverage48,optimise} from './five48.js'
import {chain51,decide51,shadow51} from './retain51.js'
import {moments48,distribution48,encode} from './dist48.js'
import {selectGold,shaped,params,modes} from './unified-rule.js'
import {combinations47} from './combo47.js?v=18.48'
const asc=(a,b)=>a-b
const nums=a=>a.map(v=>v.n).sort(asc)
const take=(order,n,locked=[])=>[...locked,...order.filter(v=>!locked.includes(v)).slice(0,n-locked.length)].sort(asc)
const mean=(a,f)=>a.reduce((v,x)=>v+f(x),0)/a.length
const rr=x=>+x.toFixed(7)
function rear52(p,pool){
 const ties=p.rear.map(x=>({...x,rank30:1+p.rear.filter(y=>y.thirty>x.thirty).length,rank10:1+p.rear.filter(y=>y.ten>x.ten).length}))
 const all=ties.map((f,i)=>[f.n,i+1,f.rank30,f.rank10,i+1+f.rank30+f.rank10])
 const order=all.filter(a=>pool.includes(a[0])).sort((a,b)=>a[4]-b[4]||a[1]-b[1]).map(a=>a[0])
 return {order,all}
}
function soft52(g,run,state,i,pool,protect=false){
 const k=g==='ssq'?6:5,mode=modes[i],p=run.plans[mode],dims=state.dims
 const rear=rear52(p,pool.extra)
 const goals=moments48(g,dims),peaks=dims.map(d=>Math.max(...d.target))
 const signals=run.joint.review.paths.main,bonus=a=>run.joint.retention.signal.groups.some(q=>q.every(x=>a.includes(x)))?.005:0
 const eligible=p.ranked.filter(x=>pool.main.includes(x.n)),rank=eligible.map(x=>x.n)
 const score=[];for(const f of eligible)score[f.n]=f.score
 const notes=[],stages=[pool],frozen=protect?p.stages[2]:null
 for(const [index,size]of [15,k+2,k].entries()){
  if(frozen&&index>=1){stages.push(p.stages[index+1]);continue}
  const list=rank.filter(x=>stages[index].main.includes(x)),core=take(list,size-2,frozen?.main)
  const free=list.filter(x=>!core.includes(x))
  let best=null,n=0,withBest={}
  for(const ab of combinations47(free,2)){
   const a=core.concat(ab).sort(asc)
   const shape=index===0?poolLoss(a,g,goals):index===1?coverage48(a,g,dims).loss:1-mean(encode(a,g).map((x,j)=>dims[j].target[x]/peaks[j]),x=>x)
   const rankCost=1-mean(a,x=>score[x]),graph=mean(a,x=>Math.min(3,signals[x]?.length||0)/3)
   const loss=shape+[.50,.55,1.5][index]*rankCost-[.08,.08,.20][i]*graph-bonus(a)
   n++
   if(!best||loss<best.loss-1e-12)best={a,loss,shape,rankCost,graph,ab}
   for(const x of ab)withBest[x]=Math.min(withBest[x]??Infinity,loss)
  }
  const margin=Object.fromEntries(free.filter(x=>!best.a.includes(x)).map(x=>[x,rr(withBest[x]-best.loss)]))
  notes.push({core,tail:best.ab,n,margin,score:rr(best.loss),shape:rr(best.shape)})
  stages.push({main:best.a,extra:take(rear.order,[4,8-k,7-k][index],frozen?.extra)})
 }
 const gold=protect?p.gold:selectGold(eligible.filter(x=>stages[1].main.includes(x.n)),x=>Math.floor((x-1)/(k===6?11:12))).filter(x=>notes[2].core.includes(x))
 return {stages,gold,notes,rear}
}
// Keep all incumbent downstream decisions when the pool and its ordering have not changed.
function outerOnly(g,run,state,i,pool){
 const p=run.plans[modes[i]],k=g==='ssq'?6:5
 const extra=p.rear.filter(f=>pool.extra.includes(f.n))
 const withExtra=stages=>stages.map((s,l)=>({main:s.main,extra:nums(extra.slice(0,[6,4,8-k,7-k][l]))}))
 if(String(pool.main)===String(p.stages[0].main))return {stages:withExtra(p.stages),gold:p.gold,notes:run.joint.retention.notes[i]}
 const group=p.ranked.filter(f=>pool.main.includes(f.n))
 const zone=x=>Math.floor((x-1)/(k===6?11:12))
 const shape={zone,shares:p.shares,odd:p.odd},weight=params[modes[i]][2]
 const mid=shaped(group,15,[],shape,weight),gold=selectGold(mid,zone)
 const seed=shaped(mid,k+2,gold,shape,weight/2)
 const ranked=group.concat(p.ranked.filter(f=>!pool.main.includes(f.n)))
 const next={...p,ranked,gold,stages:[pool,{main:nums(mid)},{main:nums(seed)}]}
 const pre={plans:{[modes[i]]:next},signals:run.joint.review.paths.main}
 const signal=run.joint.retention.signal
 const baseline=i?null:optimise(next,pre,g,state,signal,null,null)
 const result=chain51(pre,g,i,state.dims,signal,true,baseline)
 return {...result,stages:withExtra(result.stages)}
}
export function compare52(rows,g,{book,all=true}={}){
 const state=book||distribution48(rows,g),run=decide51(rows,g,{book:state})
 const p=run.plans.analyst,rev=shadow51(p,g),original=p.stages[0]
 const allProtect={main:take(p.ranked.filter(f=>rev.main.includes(f.n)).map(f=>f.n),23,p.stages[2].main),
 extra:take(p.rear.filter(f=>rev.extra.includes(f.n)).map(f=>f.n),6,p.stages[2].extra)}
 const F=soft52(g,run,state,0,rev)
 const B=outerOnly(g,run,state,1,shadow51(run.plans.veteran,g))
 const C=soft52(g,run,state,2,shadow51(run.plans.trend,g))
 const H=soft52(g,run,state,0,allProtect,true)
 const O=all?outerOnly(g,run,state,0,rev):null,S=all?soft52(g,run,state,0,original):null
 return {run,O,S,F,H,B,C}
}

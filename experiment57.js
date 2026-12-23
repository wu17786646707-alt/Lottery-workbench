// Each decision sees only rows up to its base draw. All variants use the same rear pool and B/C.
import {evidence55,input55} from './near55.js'
import {combinations47,key47,valid47,score47} from './combo47.js?v=18.48'
import {compact52} from './gate52.js'
import {footprint56} from './pool56.js'
import {encode,fair48} from './dist48.js'
export const names57={V:'原规则',T:'仅补频次缺口',S:'仅分信号强弱',Q:'仅保独有号',W:'仅降形态权重',N:'取消形态加分',J:'四项合用'}
const order=(a,b)=>a-b
const ensure=(v,m)=>{if(!v)throw Error(m)}
const intersect=(a,b)=>a.filter(n=>b.includes(n))
const diff=(a,b)=>a.filter(n=>!b.includes(n))
const kOf=g=>g==='ssq'?6:5
const clone=t=>({main:t.main.slice(),extra:t.extra.slice()})
const mass={ssq:fair48('ssq'),dlt:fair48('dlt')}
const indexSets={ssq:combinations47([...Array(15).keys()],6),dlt:combinations47([...Array(15).keys()],5)}
export function strength57(q,N){
 const f=q.flags
 return .2*Number(f.G)+.15*(Number(f.H)+Number(f.L))+(f.F?.5*(1-(q.rank-1)/Math.ceil(N/3)):0)
}
export function bins57(nums,by){
 const counts=[0,0,0,0]
 for(const n of nums)counts[Math.min(3,by[n].freq[0])]++
 return counts
}
function temper(v,by,active){
 const t=v.map(clone),moves=[]
 const options=by.slice(1).filter(x=>!x.ban).map(x=>x.n)
 const band=n=>Math.min(3,by[n].freq[0])
 const base=bins57(options,by)
 for(let i=0;i<3;i++){
  const pool=t[i].main,p=i?t[i-1].main:options,keep=(i<2||!active)?v[i+1].main:[]
  const hist=bins57(pool,by)
  if(hist[1]>=Math.floor(base[1]*pool.length/(2*options.length)))continue
  const over=n=>hist[band(n)]*options.length-base[band(n)]*pool.length
  const add=diff(p,pool).filter(n=>band(n)===1).sort((a,b)=>by[b].score-by[a].score||a-b)[0]
  const drop=diff(pool,keep).filter(n=>over(n)>0&&band(n)!==1).sort((a,b)=>over(b)-over(a)||by[a].score-by[b].score||a-b)[0]
  if(add&&drop){
   t[i].main=pool.map(n=>n===drop?add:n).sort(order)
   moves.push([i,drop,add])
  }
 }
 return {t,moves}
}
const mkGaps=(g,comp)=>footprint56(g,comp).map((a,i)=>mass[g][i].map((p,n)=>a.includes(n)?0:p))
function gain(row,gaps){
 let sum=0
 for(let i=0;i<5;i++)sum+=gaps[i][row[i]]||0
 return sum
}
function proportional(pool,mid,k){
 const u=diff(pool,mid.main)
 return {u,min:Math.round(k*u.length/pool.length)}
}
export function variants57(g,v,branch,bc,by,info,active=true){
 const k=kOf(g),pool=branch[1].main
 const unique=t=>compact52(g,t[2],[t[3],...bc]).unique
 const size=unique(v),x=temper(v,by,active),temp=unique(x.t)===size?x.t:v
 const raw=proportional(pool,v[1],k),alt=proportional(pool,temp[1],k)
 const gap=mkGaps(g,v[2].main),gapT=mkGaps(g,temp[2].main)
 const prop=[0,1,2].map(b=>pool.filter(n=>by[n].band===b).length/15)
 const signals=pool.map(n=>{
  const t=by[n],q=info[n],f=q.flags
  ensure(t.tag===+f.G+2*f.F&&t.freq.every((a,i)=>a===q.freq[i]),'信号或频次不符')
  return [n,t.freq[0],q.rank,Number(f.G),Number(f.H),Number(f.L),Number(f.F),strength57(q,by.length-1),Number(!!t.tag)]
 })
 const grades=[...by].map((t,n)=>n?strength57(info[n],by.length-1):0)
 const best={},scores=[],flat=(i)=>new Set(signals.map(x=>x[i])).size===1
 const consider=(id,a,s,b,gain)=>{
  if(!best[id]||s>best[id].s+1e-10)best[id]={a,s,b,gain}
 }
 for(const indexes of indexSets[g]){
  const a=indexes.map(i=>pool[i]),h=[0,0,0]
  let score=0,tag=0,graded=0,nu=0,nt=0
  for(const n of a){
   const f=by[n];h[f.band]++
   score+=f.score;tag+=Number(!!f.tag);graded+=grades[n]
   nu+=Number(raw.u.includes(n));nt+=Number(alt.u.includes(n))
  }
  const fit=1-.5*(Math.abs(h[0]/k-prop[0])+Math.abs(h[1]/k-prop[1])+Math.abs(h[2]/k-prop[2]))
  const b=(.4*score+.4*tag)/k+.2*fit,bs=(.4*score+.4*graded)/k+.2*fit
  const code=encode(a,g),d=gain(code,gap),dt=gain(code,gapT)
  consider('V',a,b+.25*d,b,d)
  consider('S',a,bs+.25*d,bs,d)
  consider('W',a,b+.05*d,b,d)
  consider('N',a,b,b,d)
  if(nu>=raw.min)consider('Q',a,b+.25*d,b,d)
  if(nt>=alt.min)consider('J',a,bs+.05*dt,bs,dt)
  scores.push([b,bs,nt])
 }
 ensure(String(best.V.a)===String(branch[3].main),'未能复现 V18.56 补位 A')
 const plans={V:v,T:temp},fallback=[]
 for(const id of ['S','W','N','Q','J']){
  const base=id==='J'?temp:v
  let z=base
  if(active){
   z=[...base.slice(0,3),{main:best[id].a,extra:v[3].extra}]
   if(unique(z)!==size){z=base;fallback.push(id)}
  }
  plans[id]=z
 }
 for(const stages of Object.values(plans)){
  for(let i=0;i<4;i++){
   const z=stages[i]
   ensure(valid47(z,g,[23,15,k+2,k][i],[6,4,8-k,7-k][i])&&z.main.every(n=>!by[n].ban),'规格或排除校验失败')
   if(i)ensure(!diff(z.main,(i===3&&active?branch[1]:stages[i-1]).main).length,'候选越界')
  }
 }
 const rank=(id,i)=>1+scores.filter(row=>(i===0||row[2]>=alt.min)&&row[i]>best[id].b+1e-10).length
 const diag={active,size,moves:temp===v?[]:x.moves,protected:temp===v&&x.moves.length>0,fallback,
  flat:[flat(8),flat(7)],signals,quota:alt.min,exclusive:alt.u,
  retained:[intersect(v[3].main,raw.u),intersect(plans.J[3].main,alt.u)],
  before:raw.u,rank:[rank('V',0),rank('J',1)],combos:scores.length,
  bins:[bins57(by.slice(1).filter(t=>!t.ban).map(t=>t.n),by),...v.slice(0,3).map(t=>bins57(t.main,by)),...temp.slice(0,3).map(t=>bins57(t.main,by))]}
 return {plans,bc:bc.map(clone),branch:branch.slice(0,2).map(clone),diag}
}
export function simulate57(rows,g,run){
 const j=run.joint,db=input55(rows,g)
 ensure(j.lab54.base===rows[0].issue&&j.lab54.size===rows.length,'训练范围不符')
 return variants57(g,j.stages.map(clone),j.lab56.path,j.review.panel.slice(1).map(x=>x[3]),
  run.z.detail.main.by,evidence55(rows,g,'main',db,false).by,j.lab56.meta.replace)
}
// A compound reaches a threshold iff some one of its cross-product tickets reaches it.
// The maxima over different tickets are never combined across A, B, C or the compound.
export function evaluate57(g,r,d){
 const k=kOf(g),e=7-k
 ensure(valid47(d,g,k,e),'开奖规格错误')
 const bc=r.bc.map(t=>score47(t,d))
 return Object.fromEntries(Object.keys(names57).map(id=>{
  const v=r.plans[id],hits=[...v.map(t=>score47(t,d)),...bc]
  const met=[0,1,2].map(delta=>+hits.slice(2).some(([a,b])=>a>=k-delta&&b===e))
  const own=intersect(v[3].main,diff(r.branch[1].main,v[1].main))
  return [id,{hits,met,own,kept:intersect(own,d.main)}]
 }))
}

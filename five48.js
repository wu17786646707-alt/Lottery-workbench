// V18.48. No look-ahead: rows[0] is the last known draw. A submitted lock always wins over a preview.
import {RULE49,apply49,validate49} from './spread49.js'
import {panelPlans,modes} from './unified-rule.js'
import {jointPlan} from './joint-rule.js'
import {scan,combinations47,consecutive47,key47,expand47,label47,valid47} from './combo47.js?v=18.48'
import {choose,encode,total,distribution48,moments48} from './dist48.js'
export const RULE48='research-v18.48-five'
const sort=a=>a.slice().sort((a,b)=>a-b)
const diff=(a,b)=>a.filter(n=>!b.includes(n))
const same=(a,b)=>String(a)===String(b)
const avg=(a,f)=>total(a.map(f))/a.length
const round=x=>+x.toFixed(7)
function check(ok,msg){if(!ok)throw Error(msg)}
function near(pool,source,protect,visit){
 visit(pool)
 for(const out of pool)if(!protect.includes(out)){
  for(const x of source)if(!pool.includes(x))visit(sort(pool.map(n=>n===out?x:n)))
 }
}
function witnesses(g,rows){
 const k=g==='ssq'?6:5,n=k===6?33:35
 const family=choose(n,2)+choose(n,3)+n*(k+choose(k,2))
 const all=rows.length>=31?scan(rows.slice(0,31).reverse().map(r=>({main:sort(r.main)})),g):[]
 const rising=all.filter(r=>r.rising)
 // Screen every possible pair, triple and active lag. No ad-hoc favourites or exclusions.
 const accepted=rising.filter(r=>r.specific&&Math.max(r.q,r.c)*family<=.05)
 return {family,found:all.length,rising:rising.length,checked:rising.filter(r=>r.specific).length,
   labels:accepted.map(label47),groups:accepted.map(r=>r.type>=2?r.group.slice(-1):r.group)}
}
function groupBonus(groups,a){return groups.some(group=>group.every(n=>a.includes(n)))?1:0}
// A uniform main ticket sampled from a 15-number pool has known expected extremes.
function poolLoss(a,g,target){
 const k=g==='ssq'?6:5,w=k===6?11:12,z=[0,0,0],m=a.length,r=k/m,den=choose(m,k)
 let odd=0,big=0,sum=0,span=0
 for(let i=0;i<m;i++){
  const x=a[i];odd+=x%2;big+=+(x>=w+6);sum+=x;z[Math.floor((x-1)/w)]++
  span+=x*(choose(i,k-1)-choose(m-i-1,k-1))/den
 }
 const delta=[odd*r,big*r,sum*r,span,...z.map(x=>x*r)].map((x,i)=>Math.abs(x-target[i]))
 return (delta[0]+delta[1]+delta[2]/20+delta[3]/5+(delta[4]+delta[5]+delta[6])/3)/5
}
export function coverage48(pool,g,dims){
 const hist=dims.map(d=>d.base.map(()=>0)),m=pool.length
 // These pools contain exactly k+2 numbers. Drop two to enumerate all C(k+2,k) tickets.
 const count=choose(m,2)
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){
  const row=[]
  for(let x=0;x<m;x++)if(x!==i&&x!==j)row.push(pool[x])
  const v=encode(row,g)
  for(let d=0;d<5;d++)hist[d][v[d]]++
 }
 const gaps=dims.map((d,i)=>total(hist[i].map((v,t)=>Math.abs(v/count-d.target[t])))/2)
 return {count,hist,gaps,loss:total(gaps)/5}
}
// Keep each comparison deterministic. Ranking units are a design preference, never winning probabilities.
function search(start,source,protectedNums,cost,steps){
 let pick=start,n=0,best=Infinity,stepsTaken=[]
 const rejected={}
 for(let i=0;i<steps;i++){
  const before=pick
  near(before,source,protectedNums,a=>{
   const v=cost(a);n++
   if(v<best-1e-9){pick=a;best=v}
   for(const x of a)if(!rejected[x]||v<rejected[x].value)rejected[x]={value:v,a}
  })
  if(same(before,pick))break
  stepsTaken.push([diff(before,pick)[0],diff(pick,before)[0]])
 }
 const margin={}
 for(const x of diff(source,pick))if(rejected[x])margin[x]=round(rejected[x].value-best)
 return {pick,steps:stepsTaken,n,loss:round(best),margin}
}
function slim(dims){
 return dims.map(d=>({from:d.from,n:d.n,counts:d.counts,active:d.active,check:{...d.check,p:round(d.check.p),gain:round(d.check.gain)}}))
}
function optimise(base,prepared,g,stats,signal,variant,previous){
 const {dims}=stats,goals=moments48(g,dims),sizes=g==='ssq'?[6,33]:[5,35]
 const [k,n]=sizes,paths=prepared.signals,plan=prepared.plans.analyst
 const scores=Array(n+1).fill(0)
 for(const f of plan.ranked)scores[f.n]=f.score
 const rank=a=>avg(a,x=>scores[x])
 const graph=a=>variant==='noGraph'?0:avg(a,x=>Math.min(paths[x].length,3)/3)
 const combo=a=>variant==='noCombo'?0:groupBonus(signal.groups,a)
 const use=variant!=='noShape'
 const [big,mid,seed]=base.stages.map(t=>t.main)
 // The retained seed is an anchor only for the 15-pool. The compound can change twice.
 const poolCost=a=>(use?poolLoss(a,g,goals):0)-.50*rank(a)-.08*graph(a)-.005*combo(a)
 const sub=search(mid,big,seed,poolCost,1)
 const marks=a=>{
  const shape=use?coverage48(a,g,dims).loss:0
  const terms=[shape,-.55*rank(a),-.08*graph(a),-.005*combo(a)]
  return {terms,score:total(terms)}
 }
 const main=search(seed,sub.pick,plan.gold,a=>marks(a).score,2)
 const repeat={previous:previous||null,before:main.pick,delta:null,changed:false}
 // One percentage point of the objective is the entire allowance for cross-draw diversity.
 if(previous&&same(previous.main,main.pick)){
  let best=Infinity,alt=null
  near(main.pick,sub.pick,plan.gold,a=>{
   if(same(a,main.pick)||diff(a,seed).length>2)return
   main.n++
   const value=marks(a).score
   if(value<best-1e-9){best=value;alt=a}
  })
  if(alt){
   repeat.delta=round(best-marks(main.pick).score)
   repeat.alternative=alt
   if(repeat.delta<=.01){
    repeat.changed=true
    main.steps.push([diff(main.pick,alt)[0],diff(alt,main.pick)[0]])
    main.pick=alt;main.loss=round(best)
    main.margin={}
   }
  }
 }
 return {sub,main,repeat,oldTerms:marks(seed).terms.map(round),newTerms:marks(main.pick).terms.map(round)}
}
// Single tickets branch at the 15-pool. Use at most one outside number from that pool.
// Each ticket must include its own protected numbers and add a genuinely new outcome.
function singles48(prepared,g,dims,signal){
 const k=g==='ssq'?6:5,main=prepared.plans.analyst.stages[2],already=expand47(main,g).keys
 const used=new Set(main.main),notes=[]
 const maxima=dims.map(d=>Math.max(...d.target))
 for(const [idx,mode] of modes.entries()){
  const p=prepared.plans[mode],mid=p.stages[1].main,pool=p.stages[2].main,extra=p.stages[3].extra
  const scores=[];for(const f of p.ranked)scores[f.n]=f.score
  const w=[[.35,.40,.10,.15],[.48,.23,.09,.20],[.27,.18,.32,.23]][idx]
  let best=-Infinity,pick,eligible=0,duplicates=0,parts
  const choices={}
  function candidate(a){
   if(p.gold.some(x=>!a.includes(x)))return
   const t={main:a,extra}
   if(already.has(key47(t))){duplicates++;return}
   eligible++
   const shape=avg(encode(a,g),(v,d)=>dims[d].target[v]/maxima[d])
   const v=[shape,avg(a,n=>scores[n]),avg(a,n=>Math.min(prepared.signals[n].length,3)/3),avg(a,n=>Number(!used.has(n)))]
   const merit=total(v.map((x,i)=>x*w[i]))+.005*groupBonus(signal.groups,a)
   for(const n of a)if(choices[n]==null||choices[n]<merit)choices[n]=merit
   if(merit>best+1e-9){best=merit;pick=t;parts=v}
  }
  for(const a of combinations47(pool,k))candidate(a)
  const outside=diff(mid,pool)
  for(const a of combinations47(pool,k-1))for(const x of outside)candidate(sort([...a,x]))
  check(pick,'没有满足去重及保护约束的单式')
  const margin={}
  for(const x of diff(mid,pick.main))if(choices[x]!=null)margin[x]=round(best-choices[x])
  notes.push({eligible,duplicates,weights:w,merit:round(best),parts:parts.map(round),outside:diff(pick.main,pool),margin})
  p.stages[3]=pick
  already.add(key47(pick));for(const n of pick.main)used.add(n)
 }
 return notes
}
export function ensure48(j,g){
 const k=g==='ssq'?6:5,panel=j.review.panel
 check((j.rule===RULE48||j.rule===RULE49)&&j.lead==='analyst'&&panel.length===3&&JSON.stringify(panel[0])===JSON.stringify(j.stages),'主研究员与正式号码冲突')
 const keys=expand47(j.stages[2],g).keys
 const rear=new Set()
 for(const [i,c]of panel.entries()){
  check(c.length===4,'阶段缺失')
  const gold=j.review.choices[i].gold
  for(let l=0;l<4;l++){
   const t=c[l]
   check(valid47(t,g,[23,15,k+2,k][l],[6,4,8-k,7-k][l]),'号码数量或取值错误')
   for(const part of ['main','extra']){
    check(!j.exclusions[part].some(x=>t[part].includes(x.number)),'选中排除号')
    if(l)check(!diff(t[part],c[l===3?1:l-1][part]).length,'超出上游号码池')
   }
   if(l)check(!diff(gold,t.main).length,'保护号丢失')
  }
  check(diff(c[3].main,c[2].main).length<=1&&((!i&&j.rule===RULE49)||!diff(c[3].extra,c[2].extra).length),'单式越界')
  const key=key47(c[3]);check(!keys.has(key),'存在整注重复');keys.add(key)
  rear.add(String(c[3].extra))
 }
 check(rear.size===3&&keys.size===(g==='ssq'?59:66),'号码覆盖异常')
 if(j.rule===RULE49)validate49(j,g)
 return keys.size
}
export function prior48(records,g,row){
 const rec=records?.find(r=>r.game===g&&r.status==='settled'&&r.actual?.issue===row?.issue&&r.targetDate===row.date&&r.joint?.lead==='analyst')
 const t=rec?.joint?.stages?.[2]
 if(!valid47(t,g,g==='ssq'?8:7,g==='ssq'?2:3))return null
 return {issue:row.issue,source:'lock',id:rec.id,main:sort(t.main)}
}
export function decide48(rows,g,options){return runPolicy(rows,g,options,false)}
export function decide49(rows,g,options){return runPolicy(rows,g,options,true)}
function runPolicy(rows,g,{book,variants=false,previous=null}={},current){
 if(previous)check(previous.issue===rows[0]?.issue&&Array.isArray(previous.main),'跨期基准不符')
 check(['ssq','dlt'].includes(g)&&rows.length>=30&&consecutive47(rows.slice(0,60).reverse(),g),'最近开奖缺期、乱序或格式异常')
 const stats=book||distribution48(rows,g)
 check(stats.issue===rows[0].issue&&stats.n===rows.length,'形态基准不符')
 const prepared=panelPlans(rows,g),p=prepared.plans.analyst
 const old=jointPlan(rows,g,{prepared})
 // Snapshot the four old chains before any edits; no tickets from actual future draws are used.
 for(const mode of modes){
  const q=prepared.plans[mode]
  q.stages=q.stages.slice()
  q.changes={};q.alternative=0
 }
 const signal=witnesses(g,rows)
 const trial={}
 if(variants)for(const v of ['noShape','noGraph','noCombo']){
  if(v==='noCombo'&&!signal.groups.length)continue
  trial[v]=optimise(old,prepared,g,stats,signal,v,previous).main.pick
 }
 const result=optimise(old,prepared,g,stats,signal,null,previous)
 p.stages[1]={...p.stages[1],main:result.sub.pick}
 p.stages[2]={...p.stages[2],main:result.main.pick}
 const notes=singles48(prepared,g,stats.dims,signal)
 const spread=current?apply49(prepared,g,stats.dims,signal,notes):null
 const joint=jointPlan(rows,g,{prepared})
 joint.rule=RULE48
 joint.five={v:'18.48',basis:stats.issue,n:stats.n,dims:slim(stats.dims),signal,result,notes,
  old:old.stages,priorSingles:old.review.panel.map(c=>c[3]),oldPools:old.review.panel.map(c=>c[2].main)}
 if(current){joint.rule=RULE49;joint.five.v="18.49";joint.five.spread=spread}
 ensure48(joint,g)
 return {joint,plans:prepared.plans,trial,baseline:old}
}

export {poolLoss,search,witnesses,slim,optimise}

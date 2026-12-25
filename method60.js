// Fixed budgets. Pure functions. All inputs precede the target, even for the pair experiment.
import {valid47,key47,score47,combinations47 as combos,consecutive47} from './combo47.js?v=18.48'
import {inputs58,ensure58 as ok} from './inputs58.js'
import {distinct58} from './retain58.js'
import {poolLoss,coverage48} from './five48.js'
import {moments48,encode} from './dist48.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {RULE56,verify56} from './live56.js'
import {hash} from './core.js'
export const names60={V:'原方案',D:'仅去整注重复',S:'调整缩水',B:'重选补位 A',G:'增强组合',C:'调整蓝球或后区',F:'减少前区覆盖重叠',J:'联合试算'}
export const labels60={ssq:['红球','蓝球','5+1','6+1'],dlt:['前区','后区','4+2','5+2']}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const asc=(a,b)=>a-b
const sorted=a=>a.slice().sort(asc)
const delta=(a,b)=>a.filter(n=>!b.includes(n))
const common=(a,b)=>a.reduce((v,n)=>v+Number(b.includes(n)),0)
const sub=(a,b)=>a.every(n=>b.includes(n))
const inside=(t,p)=>sub(t.main,p.main)&&sub(t.extra,p.extra)
const swap=(a,u,v)=>sorted(a.map(n=>n===u?v:n))
const nudge=1e-10
const parts=['main','extra']
const collides=(t,c,other)=>inside(t,c)||other.some(q=>key47(q)===key47(t))
export function dimensions60(g){ok(['ssq','dlt'].includes(g),'未知彩种');return g==='ssq'?[6,1,59,33]:[5,2,66,35]}
function rankMain(x){
 const ideal=x.targets.map(a=>Math.max(...a))
 return v=>.85*v.reduce((r,n)=>r+x.by.main[n].score,0)/v.length+
  .15*encode(v,x.g).reduce((r,j,i)=>r+x.targets[i][j]/ideal[i],0)/5
}
function tighten(x,orig){
 // The main pool stays fixed. At most one optional swap per stage and side.
 const dims=x.targets.map(target=>({target,base:target})),goals=moments48(x.g,dims)
 const mid={...orig.mid},c={...orig.c},changes=[]
 for(const s of parts){
  const by=x.by[s]
  const quality=(a,small)=>{
   const mean=a.reduce((r,n)=>r+by[n].score,0)/a.length
   if(s==='extra')return mean
   return mean-.25*(small?coverage48(a,x.g,dims).loss:poolLoss(a,x.g,goals))
  }
  for(const small of [false,true]){
   const pool=small?c:mid,source=small?mid:x.basePlan[0],now=quality(pool[s],small)
   const locked=small?[]:c[s]
   let best=0,move=null
   for(const u of delta(pool[s],locked))for(const v of delta(source[s],pool[s])){
    const next=swap(pool[s],u,v)
    if(small&&orig.slots.some(t=>inside(t,{...c,[s]:next})))continue
    const diff=quality(next,small)-now
    if(diff>best+nudge){best=diff;move={u,v,next}}
   }
   if(move){pool[s]=move.next;changes.push([small?2:1,s,move.u,move.v])}
  }
 }
 return {mid,c,slots:orig.slots,changes}
}
function fill(x,origin,score){
 const q=x.branch[1],m=origin.mid
 const [k,e]=dimensions60(x.g)
 const others=origin.slots.slice(1)
 const rank=s=>(a,b)=>x.by[s][b].score-x.by[s][a].score||a-b
 // Reserve up to two independent omissions from the primary middle pool.
 const anchor=delta(q.main,m.main).sort(rank('main')).slice(0,2)
 const extra=combos(q.extra,e).sort((a,b)=>delta(b,m.extra).length-delta(a,m.extra).length||
  b.reduce((r,n)=>r+x.by.extra[n].score,0)-a.reduce((r,n)=>r+x.by.extra[n].score,0))
 const left=delta(q.main,anchor)
 let best=-Infinity,top
 for(const item of combos(left,k-anchor.length)){
  const main=sorted(anchor.concat(item)),v=score(main)
  if(v<=best+nudge)continue
  for(const tail of extra){
   const t={main,extra:tail}
   if(!collides(t,origin.c,others)){best=v;top=t;break}
  }
 }
 ok(top,'补位无可行解')
 return {...origin,slots:[top,...others],anchor}
}
function strongest(past){
 // Exploratory screen only. No hypothesis test is claimed for a selected pair.
 const count=new Uint8Array(1296),prev=new Uint8Array(1296)
 for(let i=0;i<30;i++){
  const a=sorted(past[i].main),q=i<10?count:prev
  for(let n=0;n<a.length;n++)for(let m=0;m<n;m++)q[36*a[m]+a[n]]++
 }
 const out=[]
 for(let j=0;j<1296;j++)if(count[j]>=2&&2*count[j]>prev[j])out.push([Math.floor(j/36),j%36,count[j],prev[j]])
 return out
}
function pairTest(x,z,parents,links,score){
 const slots=z.slots.slice(),changed=[]
 for(let i=0;i<3;i++){
  const t=slots[i],a=t.main,initial=score(a),others=slots.filter((_,j)=>j!==i)
  const witnesses=links.filter(([l,r])=>sub([l,r],parents[i].main))
  const value=ns=>witnesses.reduce((p,[l,r,f,u])=>p+(ns.includes(l)&&ns.includes(r)?(2*f-u):0),0)
  const v0=value(a)
  let gain=0,pick=null
  for(const u of a)for(const v of delta(parents[i].main,a)){
   if(!i&&z.anchor?.includes(u))continue
   if(!witnesses.some(b=>b[0]===v||b[1]===v))continue
   const main=swap(a,u,v),dv=value(main)-v0
   if(dv<=0)continue
   const ds=score(main)-initial,trial={...t,main},g=ds+.005*dv
   if(ds<-.01-nudge||g<=gain+nudge||collides(trial,z.c,others))continue
   gain=g;pick={trial,u,v,dv}
  }
  if(pick){slots[i]=pick.trial;changed.push([i,pick.u,pick.v,pick.dv])}
 }
 return {...z,slots,pairs:changed}
}
// If front matches overlap at radius one, only identical rear keys compete for the same outcome.
function tailRepair(x,z,parents){
 const [k,e]=dimensions60(x.g),changes=[]
 let best=null,loss=Infinity,extended=false
 // Match all three slots jointly. Some four-number pools have no valid assignment.
 for(const relaxed of [false,true]){
  const options=parents.map(p=>combos(sorted([...new Set([...p.extra,...(relaxed?x.basePlan[0].extra:[])])]),e))
  const branch=(i,used,value)=>{
   if(value>=loss-nudge)return
   if(i===3){loss=value;best=used;return}
   const t=z.slots[i]
   for(const tail of options[i]){
    if([z.c,...used].some(q=>common(t.main,q.main)>=k-2&&sub(tail,q.extra)))continue
    const cost=(e-common(t.extra,tail))*10+delta(tail,parents[i].extra).length*100+
      tail.reduce((v,n)=>v+Math.max(0,2-x.by.extra[n].score),0)
    branch(i+1,used.concat([{main:t.main,extra:tail}]),value+cost)
   }
  }
  branch(0,[],0)
  if(best){extended=relaxed;break}
 }
 ok(best,'副区无可行解')
 best.forEach((t,i)=>{if(!eq(t.extra,z.slots[i].extra))changes.push([i,z.slots[i].extra,t.extra])})
 return {...z,slots:best,tails:changes,extended}
}
function frontRepair(x,z,parents,score){
 const [k]=dimensions60(x.g),slots=[],changes=[]
 for(let i=0;i<3;i++){
  const t=z.slots[i],a=t.main,rest=delta(parents[i].main,a),seen=[z.c,...slots]
  const okFront=ns=>seen.every(q=>common(ns,q.main)<=k-3)
  if(okFront(a)){slots.push(t);continue}
  let pick=null,best=-Infinity
  // Minimize substitutions first. Among ties use the pre-issued scores and the five shape targets.
  for(let step=1;step<=k&&!pick;step++){
   const choices=combos(rest,step)
   for(const kept of combos(a,k-step)){
    if(!okFront(kept)||(!i&&z.anchor&&!sub(z.anchor,kept)))continue
    for(const plus of choices){
     const next=kept.concat(plus)
     if(!okFront(next))continue
     const v=score(next)
     if(v>best+nudge){best=v;pick=sorted(next)}
    }
   }
  }
  ok(pick,'前区无可行解')
  changes.push([i,delta(a,pick),delta(pick,a)]);slots.push({main:pick,extra:t.extra})
 }
 return {...z,slots,fronts:changes}
}
function validate(x,p,parents,alt,id){
 const [k,e,total]=dimensions60(x.g)
 const {mid,c,slots}=p
 ok(valid47(mid,x.g,15,4)&&valid47(c,x.g,k+2,e+1)&&inside(c,mid)&&inside(mid,x.basePlan[0]),'主池不符')
 ok(slots.length===3&&slots.every((t,i)=>valid47(t,x.g,k,e)&&inside(t,{main:(alt&&!i?x.branch[1]:parents[i]).main,extra:(alt&&!i?x.branch[1]:parents[i]).extra.concat(p.extended?x.basePlan[0].extra:[])})),'单式来源不符')
 for(const q of [mid,c,...slots])for(const s of parts)ok(q[s].every(n=>!x.by[s][n].ban),'排除号冲突')
 const unique=total-3+new Set(slots.filter(t=>!inside(t,c)).map(key47)).size
 ok(id==='V'||total===unique,'整注重复')
 if(['F','J','C'].includes(id))for(let i=0;i<3;i++)for(const prev of [c,...slots.slice(0,i)]){
  ok(common(prev.main,slots[i].main)<=k-3||(id==='C'&&!sub(slots[i].extra,prev.extra)),'高档覆盖重合')
 }
 p.unique=unique
}
export function design60(x,h){
 ok(h.length>=60&&x.base===h[0].issue&&consecutive47(h.slice(0,60).reverse(),x.g),'历史截止期不符')
 const [big,mid,c,a]=x.basePlan
 const score=rankMain(x),links=strongest(h)
 const parents=[inside(a,x.branch[1])?x.branch[1]:mid,...x.parents],altParents=[x.branch[1],...x.parents]
 const V={mid,c,slots:[a,...x.bc]},D={mid,c,slots:distinct58(x).slots}
 const S=tighten(x,D),B=fill(x,D,score),G=pairTest(x,D,parents,links,score)
 const C=tailRepair(x,D,parents),F=frontRepair(x,D,parents,score)
 const J=frontRepair(x,tailRepair(x,pairTest(x,fill(x,S,score),altParents,links,score),altParents),altParents,score)
 const plans={V,D,S,B,G,C,F,J}
 for(const [id,trial] of Object.entries(plans))validate(x,trial,parents,['B','J'].includes(id),id)
 return {g:x.g,base:x.base,big,backup:x.branch[1],links,plans}
}
export function score60(data,d){
 const [k,e]=dimensions60(data.g)
 ok(valid47(d,data.g,k,e)&&d.issue>data.base,'开奖缺失或期次有误')
 const out={}
 for(const [id,z] of Object.entries(data.plans)){
  const hits=[data.big,z.mid,z.c,...z.slots].map(t=>score47(t,d))
  const kept=parts.map(s=>{
   const missed=delta(d[s],z.mid[s]),back=missed.filter(n=>data.backup[s].includes(n))
   return [missed.length,back.length,common(back,z.slots[0][s])]
  })
  out[id]={hits,kept}
 }
 return out
}
// An independent fixed-cost geometry control. Never pooled with the main tickets.
export function order60(x){
 const [big,mid]=x.basePlan
 const by=(s,sel)=>(a,b)=>Number(sel.includes(b))-Number(sel.includes(a))||x.by[s][b].score-x.by[s][a].score||a-b
 const main=big.main.slice().sort(by('main',mid.main))
 const extra=[...new Set([...big.extra,...x.branch[0].extra])].sort(by('extra',big.extra))
 ok(parts.every(s=>(s==='main'?main:extra).every(n=>!x.by[s][n].ban)),'研究池含排除号')
 return {main,extra}
}
export function wheel60(g,q){
 const [k,e,n]=dimensions60(g),m=q.extra.length
 ok(m>=6&&m<=12&&valid47(q,g,23,m),'独立结构试验输入异常')
 const blocks=k===6?[[0,1,2,3,5,8],[0,1,2,6,10,12],[0,1,3,10,13,15]]:[[0,1,2,4,9],[0,1,5,6,12],[0,3,6,10,14]]
 const pos=Array.from({length:23},(_,i)=>i),count=pos.map(()=>0),ring=[]
 const heads=blocks.flatMap(b=>pos.map(i=>b.map(j=>(i+j)%23))).slice(0,n)
 for(const h of heads)for(const j of h)count[j]++
 const idx=pos.slice().sort((a,b)=>count[b]-count[a]||a-b)
 if(e===1){for(let i=0;i<m;i++)ring.push([i])}
 else if(m%2===0){
  for(let i=0;i<m-1;i++){
   ring.push([m-1,i])
   for(let j=1;j<m/2;j++)ring.push([(i-j+m-1)%(m-1),(i+j)%(m-1)])
  }
 }else{
  const r=Math.floor(m/2)
  for(let i=0;i<r;i++){
   const chain=[m-1,i]
   for(let j=1;j<r;j++)chain.push((i-j+m-1)%(m-1),(i+j)%(m-1))
   chain.push((i-r+m-1)%(m-1))
   for(let j=0;j<m;j++)ring.push([chain[2*j%m],chain[(2*j+1)%m]])
  }
 }
 return heads.map((v,i)=>({main:sorted(v.map(j=>q.main[idx.indexOf(j)])),extra:sorted(ring[i%ring.length].map(j=>q.extra[j]))}))
}
export function scoreZ60(g,q,d){
 const [k,e]=dimensions60(g)
 const z=wheel60(g,q),hits=z.map(t=>score47(t,d))
 return {peak:Math.max(...hits.map(t=>t[0])),joint:Math.max(-1,...hits.filter(t=>t[1]===e).map(t=>t[0])),count:hits.filter(([a,b])=>a>=k-1&&b===e).length}
}
export function freeze60(r,h,run){
 const g=r.game,stamp=Date.parse(r.createdAt)
 ok(r.baseIssue>=(g==='ssq'?'2026148':'2026147')&&stamp>=Date.parse('2026-12-25T00:00:00+08:00')&&stamp>=drawDeadline(g,h[0].date)&&stamp<drawDeadline(g,r.targetDate),'留档时间错误')
 ok(h.length===r.window&&r.baseIssue===h[0].issue&&r.targetDate===nextRegularDate(g,h[0].date)&&r.policy===RULE56&&run?.joint?.rule===RULE56,'原单版本或基期冲突')
 const x=inputs58(h,g,run),data=design60(x,h),control=order60(x)
 ok(eq(data.plans.V.c,r.joint.stages[2])&&eq(data.plans.V.slots,r.joint.review.panel.map(t=>t[3])),'原单复现失败')
 const body={id:r.id,g,base:r.baseIssue,target:r.targetDate,stamp:r.createdAt,version:'60.1',data,control}
 return {...body,ref:hash(JSON.stringify(body))}
}
export function verify60(r,h,writing=false){
 const i=h.findIndex(d=>d.issue===r.baseIssue)
 ok(i>=0&&r.study60&&!r.studyError60,'未找到可复核的独立记录')
 const past=h.slice(i,i+r.window)
 if(past.length===r.window-1&&consecutive47([r.joint.lab54.tail,past.at(-1)],r.game))past.push(r.joint.lab54.tail)
 ok(eq(freeze60(r,past,verify56(r,h)),r.study60),'无法复现当时的方案')
 if(r.status==='pending'){ok(!i&&!r.actual&&!r.hits60,'待开奖记录异常');return null}
 const d=h[i-1]
 ok(r.status==='settled'&&d&&d.issue===r.actual?.issue&&d.date===r.targetDate&&key47(d)===key47(r.actual),'期次不匹配')
 const out=score60(r.study60.data,d)
 out.Z=scoreZ60(r.game,r.study60.control,d)
 if(!writing)ok(eq(out,r.hits60),'命中结果不匹配')
 return out
}

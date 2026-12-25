// V18.59. A prospective SSQ comparison only. No changes to the main issue lock.
import {combinations47,expand47,valid47,score47,key47,consecutive47} from './combo47.js?v=18.48'
import {inputs58,ensure58 as ok} from './inputs58.js'
import {verify56,RULE56} from './live56.js'
import {distinct58} from './retain58.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {hash} from './core.js'
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const intersect=(a,b)=>a.filter(n=>b.includes(n))
const total=a=>new Set(a).size
const order=(a,b)=>a-b
const hold=(t,slots)=>Math.max(...slots.map(s=>intersect(t,s.main).length))
export function checkFour59(c,slots){
 const hist=[0,0,0,0,0]
 for(const q of combinations47(c.main,4))hist[hold(q,slots)]++
 return hist
}
export function plan59(x){
 ok(x.g==='ssq','只对双色球单独测试')
 const [big,mid,c,a]=x.basePlan,b=x.branch[1],outside=(n)=>!c.main.includes(n)
 ok(valid47(c,x.g,8,2)&&valid47(b,x.g,15,4)&&valid47(mid,x.g,15,4),'规格不符')
 const rank=(s,prefer=()=>false)=>(n,m)=>Number(prefer(m))-Number(prefer(n))||x.by[s][m].score-x.by[s][n].score||n-m
 const anchors=c.main.slice().sort(rank('main',n=>b.main.includes(n))).slice(0,4)
 const reserve=b.main.filter(n=>outside(n)&&!x.by.main[n].ban).sort(rank('main',n=>!mid.main.includes(n))).slice(0,2)
 const blue=[...new Set([b,mid,big].flatMap(t=>t.extra.slice().sort(rank('extra'))))].filter(n=>!c.extra.includes(n)&&!x.by.extra[n].ban).slice(0,3)
 const cut=(i,j)=>c.main.filter(n=>n!==anchors[i]&&n!==anchors[j])
 const V=[a,...x.bc],D=distinct58(x).slots
 const Y=D.map((t,i)=>({main:t.main.slice(),extra:[blue[i]]}))
 const H=[[...anchors,...reserve],cut(0,3),cut(1,2)].map((m,i)=>({main:m.sort(order),extra:[blue[i]]}))
 const plans={V,D,Y,H},checks={}
 const core=expand47(c,'ssq').keys
 for(const [k,slots] of Object.entries(plans)){
  ok(slots.length===3&&slots.every(t=>valid47(t,'ssq',6,1)&&['main','extra'].every(s=>t[s].every(n=>!x.by[s][n].ban))),'发现越界号码或排除号')
  const unique=total([...core,...slots.map(key47)])
  checks[k]={unique,reds:total([...c.main,...slots.flatMap(t=>t.main)]),blues:total([...c.extra,...slots.flatMap(t=>t.extra)]),hist:checkFour59(c,slots)}
  ok(k==='V'||unique===59,'等量对照整注数异常')
 }
 ok(eq(checks.H.hist,[0,0,0,40,30])&&checks.H.blues===5&&checks.H.reds===10,'组合保留条件未通过')
 const flagged=b.main.filter(n=>x.by.main[n].tag).length
 const signal={flagged,common:intersect(V[1].main,V[2].main).length,sameBlue:V[1].extra[0]===V[2].extra[0]}
 return {c,anchors,reserve,blue,plans,checks,signal}
}
export function tally59(data,d){
 ok(valid47(d,'ssq',6,1),'本期规格不符')
 const hit=intersect(data.c.main,d.main),out={comp:score47(data.c,d)}
 for(const [k,s] of Object.entries(data.plans)){
  const hits=s.map(t=>score47(t,d))
  out[k]={hits,keep:hold(hit,s),joint:[3,4,5,6].map(i=>+hits.some(([a,b])=>a>=i&&b===1))}
 }
 return out
}
export function freeze59(r,h,run){
 const stamp=Date.parse(r.createdAt)
 ok(r.game==='ssq'&&/^20\d{5}$/.test(r.baseIssue)&&r.baseIssue>='2026148'&&run?.joint?.rule===RULE56&&r.policy===RULE56,'仅在第148期之后的新锁单中启用')
 ok(h.length===r.window&&h[0].issue===r.baseIssue&&nextRegularDate('ssq',h[0].date)===r.targetDate&&stamp>=drawDeadline('ssq',h[0].date)&&stamp<drawDeadline('ssq',r.targetDate),'期次或留档时间错误')
 const data=plan59(inputs58(h,'ssq',run))
 ok(eq(data.c,r.joint.stages[2])&&eq(data.plans.V,r.joint.review.panel.map(a=>a[3])),'原单差异')
 const body={id:r.id,base:r.baseIssue,target:r.targetDate,stamp:r.createdAt,version:'59.1',data}
 return {...body,ref:hash(JSON.stringify(body))}
}
export function verify59(r,h,writing=false){
 const idx=h.findIndex(t=>t.issue===r.baseIssue),p=r.study59
 ok(idx>=0&&p&&!r.studyError59,'缺少可核对记录')
 const past=h.slice(idx,idx+r.window)
 if(past.length===r.window-1&&consecutive47([r.joint.lab54.tail,past.at(-1)],r.game))past.push(r.joint.lab54.tail)
 ok(eq(p,freeze59(r,past,verify56(r,h))),'未能复现')
 if(r.status==='pending'){ok(idx===0&&!r.actual&&!r.hits59,'进度冲突');return null}
 const d=h[idx-1]
 ok(r.status==='settled'&&d&&d.date===r.targetDate&&d.issue===r.actual.issue&&['main','extra'].every(s=>eq(d[s],r.actual[s])),'开奖不同步')
 const out=tally59(p.data,d)
 if(!writing)ok(eq(out,r.hits59),'计分不一致')
 return out
}

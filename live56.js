import {decide54,verify54,check54,explanation54,reason54} from './live54.js'
import {withJoint55,verify55} from './near55.js'
import {fields56,labels56,make56} from './pool56.js'
import {compact52,tally52} from './gate52.js'
import {consecutive47,key47} from './combo47.js?v=18.48'
import {modes} from './unified-rule.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {shapeLabels} from './dist48.js'
export const RULE56='research-v18.56-coverage'
export const release56=Date.parse('2026-12-22T00:00:00+08:00')
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const wrap=(s,f)=>Object.fromEntries(fields56.map(k=>[k,f(s[k],k)]))
export function decide56(rows,g,{baseRun,records=[],frozen}={}){
 const old=baseRun||decide54(rows,g,{records,frozen})
 const j=old.joint,p=old.plans.analyst
 check54(j,g)
 const u=withJoint55(rows,g,j,false)
 const facts=wrap({main:p.allMain,extra:p.allRear},(x,s)=>[...x].sort((a,b)=>a.n-b.n).map(t=>[t.score,t.ten,t.change,t.thirty,0,0,+p.exclusions[s].some(y=>y.number===t.n)]))
 const lists=wrap(u.info,v=>({G:v.lists.G,F:v.lists.F}))
 const z=make56(g,j.stages,j.review.panel.map(p=>p[3]),facts,lists)
 // Keep both complete routes. Original main coverage never depends on an experimental filter.
 const stages=[...j.stages.slice(0,3),z.chosen[0]]
 const review={...j.review,panel:[stages,...j.review.panel.slice(1)]}
 const lab56={meta:z.meta,path:z.path,lists}
 const joint={...j,rule:RULE56,stages,review,lab56,retention:{...j.retention,distinct:compact52(g,stages[2],z.chosen)}}
 const plans={...old.plans,analyst:{...p,stages}}
 return {plans,joint,old,baseline:j,z}
}
export const sets56=j=>({main:j.lab54.sets.G,branch:j.lab56.path,actual:j.stages})
export function verify56(r,rows){
 try{
  const j=r.joint,g=r.game,idx=rows.findIndex(t=>t.issue===r.baseIssue),n=r.window,stamp=Date.parse(r.createdAt)
  if(j.rule!==RULE56||r.policy!==RULE56||idx<0||!Number.isInteger(n)||n<60||n!==j.lab54.size||!['pending','settled'].includes(r.status))return null
  const past=rows.slice(idx,idx+n)
  if(past.length===n-1&&consecutive47([j.lab54.tail,past[past.length-1]],g))past.push(j.lab54.tail)
  if(past.length!==n||!(stamp>=release56&&stamp>=drawDeadline(g,past[0].date)&&stamp<drawDeadline(g,r.targetDate)&&nextRegularDate(g,past[0].date)===r.targetDate))return null
  const run=decide56(past,g,{frozen:j.lab52.before})
  if(!same(j,run.joint)||!same(r.shadow51,j.retention.shadow)||r.primaryCompoundMode!=='analyst')return null
  for(const [i,m]of modes.entries()){
   const panel=j.review.panel[i],ticket=r.picks.filter(t=>t.mode===m),comp=r.compoundPicks.filter(t=>t.mode===m)
   if(ticket.length!==1||comp.length!==1||!same([r.columnSourceByMode[m],...r.stagesByMode[m]],panel)||!same(r.goldByMode[m],[]))return null
   if(key47(ticket[0])!==key47(panel[3])||key47(comp[0])!==key47(panel[2])||comp[0].bets!==(g==='dlt'?63:56))return null
   if(ticket[0].snapshot.policy!==RULE56||comp[0].snapshot.policy!==RULE56)return null
  }
  if(r.status==='settled'){
   const d=rows[idx-1]
   if(!d||!consecutive47([past[0],d],g)||d.issue!==r.actual?.issue||d.date!==r.targetDate||r.actual.date!==d.date||key47(r.actual)!==key47(d))return null
   if(!same(tally52(d,j.lab54.sets),r.hits54)||!same(tally52(d,sets56(j)),r.hits56))return null
  }else if(r.actual||r.hits56)return null
  if(!r.study55||!verify55(r,rows,r.status==='settled'))return null
  return run
 }catch{return null}
}
export const verifyAny56=(r,h)=>r?.joint?.rule===RULE56?verify56(r,h):verify54(r,h)
export function text56(z){
 const m=z.meta,why=[...m.missing.map(i=>shapeLabels[i]),...(m.missingRear?['副区组合']:[])]
 return (m.replace?'A 单式从另一条路径选出，补到主复式未覆盖的'+why.join('、')+'。':'未满足补位条件，保留原 A 单式。')+'主复式和 B、C 保持不变。整组去重 '+m.before+' → '+m.after+' 种。'
}
export function explain56(run,i,s,n){
 const p=run.old.plans[modes[i]]
 if(i!==0)return explanation54(p,i,s,n).replace('大底直接取 A','大底直接取 A 主线')
 const z=run.z,{by,o,m}=z.detail[s],f=by[n]
 const note='近 10 / 20 / 30 期出现 '+f.freq.join(' / ')+' 次。线索为'+labels56[f.tag]+'。'
 if(f.ban)return note+'已正式排除，两条路径均不使用。'
 const place=(m.priority.includes(n)?'主精选未留，本层优先评估。':o.priority.includes(n)?'主大底未留，补位大底优先评估。':'')+(!o.out.includes(n)?'补位大底未选，候选按来源占比、组内分数和旧池顺序竞争。':!m.out.includes(n)?'补位大底第 '+(o.trace.indexOf(n)+1)+' 个补入，未进补位精选。':'补位精选第 '+(m.trace.indexOf(n)+1)+' 个补入。')
 const trail=z.path.map((a,k)=>['大底','精选','对照小池','候选单式'][k]+(a[s].includes(n)?' ✓':' ×')).join('　')
 return '原主线　'+explanation54(p,0,s,n)+' 补位路径　'+note+place+trail+'。'+text56(z)
}
export function reason56(j,i,s,n,run){
 if(!run)return '<p>未能复现原始记录，已暂停显示。</p>'
 if(i)return reason54(j,i,s,n,run.old).replace('大底直接取 A','大底直接取 A 主线')
 return '<p>'+j.stages.map((a,k)=>['主大底','主精选','主复式','最终单式'][k]+(a[s].includes(n)?' ✓':' ×')).join('　')+'</p><p>'+explain56(run,i,s,n)+'</p>'
}

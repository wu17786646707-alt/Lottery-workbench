// Pre-draw comparison only. Neither arm can change the workbench's records.
import {createHash} from 'node:crypto'
import {build69,rank69,RULE69} from './source69.js'
import {verify69} from './records69.js'
import {verify62} from './model62.js'
import {RULE75,verify75} from './records75.js'
import {choose,extras,supplements,by,group,ids} from './helpers73.mjs'
import {combinations47,valid47,consecutive47} from './combo47.js'
import {tentativeIssue,drawDeadline} from './issue-context.js'
const need=(ok,msg)=>{if(!ok)throw Error(msg)}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const cut=d=>({issue:d.issue,date:d.date,main:d.main,extra:d.extra})
const overlap=(x,y)=>x.filter(n=>y.includes(n)).length
const version='18.73'
const code=g=>g==='ssq'?'022-222':'222-220'
const shape=g=>g==='ssq'?[6,1,59]:[5,2,66]
const keys=t=>[t.main,t.extra].map(x=>x.slice().sort((a,b)=>a-b).join('.')).join('+')
const rawScore=f=>+(f.base+(f.ray?.04:0)).toFixed(9)
const one=t=>({main:t.main.slice(),extra:t.extra.slice()})
export function expand73(p,g){
 const [k,b,N]=shape(g)
 need(valid47(p.big,g,23,6)&&valid47(p.mid,g,15,4)&&valid47(p.comp,g,k+2,b+1),'候选层级号码不完整')
 for(const part of ['main','extra']){
  need(p.comp[part].every(n=>p.mid[part].includes(n))&&p.mid[part].every(n=>p.big[part].includes(n)),'候选池层级不一致')
 }
 need(p.singles.length===3&&p.singles.every(q=>valid47(q,g,k,b)&&q.main.every(n=>p.mid.main.includes(n))&&q.extra.every(n=>p.big.extra.includes(n)&&!p.comp.extra.includes(n))),'单式异常')
 const lines=combinations47(p.comp.main,k).flatMap(main=>combinations47(p.comp.extra,b).map(extra=>({main,extra}))).concat(p.singles)
 need(lines.length===N&&new Set(lines.map(keys)).size===N,'同额注数或去重校验失败')
 return lines
}
export function branch73(rows,g,memory,control=false){
 need(g==='ssq'||g==='dlt','未知彩种')
 const [k,b,N]=shape(g),last=rows[0].main,prev=memory[0]?.main||[],pe=memory[0]?.extra||[]
 const raw=rank69(rows,g,memory)
 let plan
 if(control)plan=build69(rows,g,memory,{facts:raw}).plan
 else{
  const active=g==='ssq'?'main':'extra'
  const full=a=>a.filter(f=>!f.ban).sort(by)
  const no=a=>full(a).map(f=>({...f,score:rawScore(f)})).sort(by)
  // SSQ only disables the main penalty in the 23-ball pool. Re-rank at 15.
  const wide=choose(active==='main'?no(raw.main):full(raw.main),23,g,last,prev,'pool')
  const pool=extras(full(raw.extra),6,pe,'pool',true)
  const mid=choose(full(raw.main).filter(f=>wide.some(t=>t.n===f.n)),15,g,last,prev,'pool')
  const rear=extras(pool,4,pe,'pool',true)
  // DLT changes only the last rear ranking. Use the six-ball pool for supplements.
  const final=a=>active==='extra'?no(a):a
  const comp=group(choose(mid,k+2,g,last,prev,'comp'),extras(final(rear),b+1,pe,'comp',true))
  const seen=Object.fromEntries(comp.main.map(n=>[n,1]))
  const singles=supplements(g,comp,final(pool)).map(extra=>{
   const main=ids(choose(mid,k,g,last,[],'single',seen))
   for(const n of main)seen[n]=(seen[n]||0)+1
   return {main,extra}
  })
  need(overlap(comp.main,prev)<=3&&overlap(comp.main,last)<=2&&overlap(comp.extra,pe)<=1&&new Set(comp.extra.map(n=>n%2)).size===2,'复用或奇偶硬限制失效')
  need(!raw.main.some(f=>comp.main.includes(f.n)&&f.streak>=3),'连用轮休失效')
  plan={big:group(wide,pool),mid:group(mid,rear),comp,singles}
 }
 expand73(plan,g)
 const fields=['n','10','11-20','21-30','miss','used','streak','base','ray','penalty','big','mid','comp','ban']
 const scores={}
 for(const s of ['main','extra']){
  const first=!control&&g==='ssq'&&s==='main',end=!control&&g==='dlt'&&s==='extra'
  scores[s]=raw[s].map(f=>[f.n,f.ten,f.twenty-f.ten,f.thirty-f.twenty,f.miss,f.used,f.streak,
   +f.base.toFixed(9),f.ray?.04:0,+f.penalty.toFixed(9),first?rawScore(f):f.score,f.score,end?rawScore(f):f.score,+f.ban]).sort((a,b)=>a[0]-b[0])
  need(!raw[s].some(f=>f.ban&&plan.big[s].includes(f.n)),'排除号码误入')
 }
 return {code:control?'222-222':code(g),memory,plan,fields,scores,lines:N,yuan:N*2}
}
export function measure73(p,g,d){
 const [k,b,N]=shape(g),hit=t=>[overlap(t.main,d.main),overlap(t.extra,d.extra)]
 const all=expand73(p,g).map(hit),comp=all.slice(0,N-3)
 const tally=xs=>({
  basic:xs.filter(([m,e])=>g==='ssq'?(m>=4||e===1):(e===2||m+e>=3)).length,
  goal:xs.filter(([m,e])=>m>=k-2&&e===b).length,
  higher:xs.filter(([m,e])=>m>=k-1&&e===b).length,
  jackpot:xs.filter(([m,e])=>m===k&&e===b).length})
 return {pools:[p.big,p.mid,p.comp,...p.singles].map(hit),compound:tally(comp),whole:tally(all)}
}
function freeze(r,rows,records,log,at){
 const g=r.game,i=rows.findIndex(d=>d.issue===r.baseIssue)
 need(i>=0&&r.policy===RULE69&&r.format70===1,'基期或算法不匹配')
 const past=rows.slice(i,i+r.window)
 const ref=verify69(r,rows,records)
 need(ref&&past.length===r.window&&r.memory69.length===3,'原单或三份记忆核对失败')
 const targetIssue=tentativeIssue(r.baseIssue,r.targetDate)
 need(targetIssue&&Date.parse(at)>=Date.parse(r.createdAt)&&Date.parse(at)<drawDeadline(g,r.targetDate),'登记超时')
 const ancestors=[]
 const memory=r.memory69.map(m=>{
  const prev=log.find(z=>z.frozen.game===g&&z.frozen.targetIssue===m.issue)
  if(!prev){ancestors.push({issue:m.issue,origin:'original'});return m}
  need(prev.outcome&&prev.outcome.actual.issue===m.issue&&Date.parse(prev.outcome.at)<=Date.parse(at),'候选历史尚未核对')
  need(same(prev.frozen.original.plan.comp,one(m)),'历史主复式不符')
  ancestors.push({issue:m.issue,origin:prev.id})
  return {issue:m.issue,...one(prev.frozen.candidate.plan.comp)}
 })
 const original=branch73(past,g,r.memory69,true)
 need(same(ref.plan,original.plan),'正式票面复算不符')
 const candidate=branch73(past,g,memory)
 return {release:version,policy:r.policy,game:g,reference:r.id,originalAt:r.createdAt,at,
  base:cut(past[0]),window:r.window,historyDigest:digest(past.map(cut)),targetDate:r.targetDate,targetIssue,ancestors,
  original,candidate}
}
function resolve(item,ref,d,now){
 const z=item.frozen,g=z.game
 need(d&&d.verification==='cross-checked'&&ref.status==='settled'&&same(cut(ref.actual),cut(d))&&
  d.issue===z.targetIssue&&d.date===z.targetDate&&consecutive47([z.base,d],g)&&
  Date.parse(now)>=drawDeadline(g,z.targetDate)&&Date.parse(now)>=Date.parse(ref.firstSettledAt),'开奖待核验或与预登记期次不一致')
 return {actual:cut(d),at:now,original:measure73(z.original.plan,g,d),candidate:measure73(z.candidate.plan,g,d)}
}
// Keep frozen trial inputs attached to their original ticket. On migration
// the archived ticket stays pending and immutable. Its replacement supplies
// only a verified settlement time and draw, never the trial's numbers.
function trialSource(z,rows,records,archived){
 const choices=records.filter(r=>r.game===z.game&&r.targetDate===z.targetDate)
 const copies=archived.filter(r=>r.id===z.reference)
 need(choices.length===1,'原单冲突')
 const live=choices[0]
 if(live.id===z.reference){
  need(!copies.length,'原单重复')
  return {ref:live,settlement:live,history:rows}
 }
 const ref=copies[0],i=rows.findIndex(t=>t.issue===z.base.issue)
 need(copies.length===1&&i>=0&&ref?.game===z.game&&ref.targetDate===z.targetDate&&
  ref.baseIssue===z.base.issue&&ref.status==='pending'&&ref.policy===RULE69&&
  live.policy===RULE75&&live.baseIssue===ref.baseIssue&&live.replaces?.id===ref.id&&
  live.replaces.policy===ref.policy&&live.replaces.createdAt===ref.createdAt&&
  Date.parse(live.createdAt)>=Date.parse(z.at)&&verify75(live,rows,records),'历史原单与替换记录不符')
 const history=rows.slice(i)
 verify62(ref,history)
 return {ref,settlement:live,history}
}
export function track73(previous,history,records,health,now=new Date(),archived=[]){
 const state=structuredClone(previous??{schema:'trial73-v1',ssq:[],dlt:[]})
 need(state.schema==='trial73-v1'&&['ssq','dlt'].every(g=>Array.isArray(state[g])),'模拟数据格式错误')
 const errors={},at=now.toISOString()
 for(const g of ['ssq','dlt']){
  try{
   const a=structuredClone(state[g]),rows=history[g],live=health[g],seen=new Set(),checked=[]
   need(Array.isArray(rows)&&rows.length>=60,'历史不完整')
   for(const item of a){
    const z=item.frozen
    need(z.game===g&&z.release===version&&item.id===digest(z)&&!seen.has(z.targetIssue)&&z.targetIssue>(checked.at(-1)?.frozen.targetIssue||'')&&Date.parse(z.at)<=+now,'登记重复或内容已变更')
    seen.add(z.targetIssue)
    const {ref,settlement,history:past}=trialSource(z,rows,records,archived)
    need(same(z,freeze(ref,past,records,checked,z.at)),'原单或历史已变更，暂停核对')
    if(item.outcome){
     const d=rows.find(t=>t.issue===z.targetIssue)
     need(item.outcomeDigest===digest(item.outcome)&&Date.parse(item.outcome.at)<=+now&&
      same(item.outcome,resolve(item,settlement,d,item.outcome.at)),'已结算记录冲突')
    }else{
     const i=rows.findIndex(t=>t.issue===z.base.issue)
     if(settlement.status==='settled'||i>0){
      item.outcome=resolve(item,settlement,rows[i-1],at)
      item.outcomeDigest=digest(item.outcome)
     }else need(settlement.status==='pending'&&i===0,'原单状态异常')
    }
    checked.push(item)
   }
   const ref=live?.activePlan, pending=a.filter(t=>!t.outcome)
   need(pending.length<=1,'同一彩种存在多份待核对记录')
   if(ref&&ref.rule===RULE69&&live.statusCode==='on-schedule'&&!live.publication68?.hold&&+now<drawDeadline(g,ref.targetDate)){
    const list=records.filter(r=>r.game===g&&r.status==='pending'),r=list[0]
    need(list.length===1&&r.id===ref.id&&r.createdAt===ref.createdAt&&r.targetDate===ref.targetDate&&
      r.baseIssue===ref.baseIssue&&r.baseIssue===rows[0].issue&&live.latestIssue===r.baseIssue&&rows[0].verification==='cross-checked'&&
      !rows.some(d=>d.date>=r.targetDate)&&records.filter(t=>t.game===g&&t.targetDate===r.targetDate).length===1,'当前期次、来源或原单未核验')
    if(pending.length)need(pending[0].frozen.reference===r.id,'待核对原单冲突')
    else{
     const frozen=freeze(r,rows,records,a,at)
     need(!seen.has(frozen.targetIssue)&&frozen.targetIssue>(a.at(-1)?.frozen.targetIssue||''),'禁止重复登记')
     a.push({id:digest(frozen),frozen})
    }
   }
   state[g]=a
  }catch(e){errors[g]=String(e.message).slice(0,100)}
 }
 return {state,errors,changed:!same(state,previous)&&!!(state.ssq.length+state.dlt.length)}
}
// Preserve formatting for the site's original keys. Keep the per-number columns compact.
export function serialize73(obj){
 if(!obj.trial73)return JSON.stringify(obj,null,2)
 const {trial73,...rest}=obj
 return JSON.stringify(rest,null,2).slice(0,-2)+',\n  "trial73": '+JSON.stringify(trial73)+'\n}'
}

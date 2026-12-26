import {current69,checked69} from './view69.js'
import {valid47,key47,consecutive47} from './combo47.js?v=18.48'
import {board50} from './board56.js?v=18.69'
import {drawDeadline,tentativeIssue,issueContext} from './issue-context.js'
import {sizes62} from './shape62.js'
const modes=['analyst','veteran','trend']
const single=t=>({main:[...t.main],extra:[...t.extra]})
const same=(a,b)=>a&&b&&key47(a)===key47(b)
function plan(g,rec,target){
 const {main:m,extra:b}=sizes62[g]
 const j=rec.joint,lead=rec.primaryCompoundMode
 const singles=modes.map(mode=>{
  const found=rec.picks.filter(p=>p.mode===mode)
  if(found.length!==1||!valid47(found[0],g,m,b))throw Error('单式原档不完整')
  return single(found[0])
 })
 const joint=j?.stages
 const named=rec.compoundPicks?.find(t=>t.mode===lead)
 const big=joint?.[0]??rec.columnSourceByMode?.[lead]??null
 const mid=joint?.[1]??rec.stagesByMode?.[lead]?.[0]??null
 const comp=joint?.[2]??named??null
 for(const t of [big,mid,comp].filter(Boolean)){
  if(!valid47(t,g,t.main.length,t.extra.length)||t.main.length<m||t.extra.length<b)throw Error('候选池异常')
 }
 if(joint&&joint.length!==4)throw Error('分层记录异常')
 if(j?.review?.panel){
  if(j.review.panel.length!==3||!same(comp,named)||!same(joint[3],singles[0]))throw Error('主方案不符')
  for(const [i,chain] of j.review.panel.entries())if(!same(chain[3],singles[i]))throw Error('单式不符')
 }
 const early=!!joint&&!j?.review?.panel
 const old=early&&valid47(joint[3],g,m,b)?single(joint[3]):null
 return {g,id:rec.id,version:rec.policy?.match(/v([\d.]+)/)?.[1]||'旧版',base:rec.baseIssue,target,date:rec.targetDate,big:big&&single(big),mid:mid&&single(mid),comp:comp&&single(comp),singles,early,old,rec}
}
// i=0 is the single current lock. i=1 is the most recent result. Never invent a missing ticket.
export function match62(g,rows,log,health,i,now=new Date()){
 try{
  if(!Number.isInteger(i)||i<0||!rows[i]||!Array.isArray(log?.records))return null
  const base=rows[i],out=i?rows[i-1]:null
  const ctx=i?null:issueContext(g,rows,log,now)
  const target=out?.issue||ctx?.targetIssue
  const entries=log.records.filter(r=>r.game===g&&r.baseIssue===base.issue&&r.targetDate===(out?.date||ctx?.targetDate))
  const r=entries[0]
  if(entries.length!==1||!r.id||log.records.filter(a=>a.id===r.id).length!==1)return null
  const ms=Date.parse(r.createdAt)
  if(!(ms>=drawDeadline(g,base.date)&&ms<drawDeadline(g,r.targetDate)&&ms<=now.getTime()))return null
  if(i){
   if(current69(r)&&!checked69(r,rows,log.records))return null
   if(r.status!=='settled'||!consecutive47([base,out],g)||r.actual?.issue!==target||r.actual?.date!==out.date||!same(r.actual,out))return null
  }else{
   if(!ctx.canRecommend||r.status!=='pending'||r.actual||ctx.record!==r||tentativeIssue(r.baseIssue,r.targetDate)!==target)return null
   const d=board50(g,rows,log,health,now)
   if(d.pause||d.ref!==r.id||!d.lock)return null
  }
  return plan(g,r,target)
 }catch{return null}
}

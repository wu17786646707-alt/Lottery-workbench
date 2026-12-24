import {verify56,RULE56} from './live56.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {hash} from './core.js'
import {inputs58,ensure58 as check} from './inputs58.js'
import {design58,evaluate58,scoreD58} from './retain58.js'
import {seeds58} from './seeds58.js'
import {consecutive47} from './combo47.js?v=18.48'
export const start58=Date.parse('2026-12-24T00:00:00+08:00')
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const matches=r=>Object.hasOwn(seeds58,r.id)&&seeds58[r.id].lockCreated===r.createdAt
export const saved58=r=>matches(r)?seeds58[r.id]:r.study58
export function freeze58(r,h,run,stamp){
 const g=r.game,ts=Date.parse(stamp)
 check(run?.joint?.rule===RULE56&&r.policy===RULE56&&h.length===r.window&&r.baseIssue===h[0].issue&&nextRegularDate(g,h[0].date)===r.targetDate,'主线版本或基期不匹配')
 check(ts>=Math.max(start58,Date.parse(r.createdAt),drawDeadline(g,h[0].date))&&ts<drawDeadline(g,r.targetDate),'不在开奖前记录窗口内')
 const data=design58(inputs58(h,g,run))
 check(equal(data.plans.V.plan,r.joint.stages)&&equal(data.bc,r.joint.review.panel.slice(1).map(p=>p[3])),'原单未复现')
 const body={version:'58.1',id:r.id,lockCreated:r.createdAt,g,base:r.baseIssue,target:r.targetDate,stamp,data}
 return {...body,ref:hash(JSON.stringify(body))}
}
export function check58(r,h,writing=false){
 const p=saved58(r),idx=h.findIndex(x=>x.issue===r.baseIssue)
 check(p&&idx>=0&&!r.studyError58&&!(r.study58&&matches(r)),'留档缺失、冲突或未通过复核')
 check(!r.study58||p.stamp===r.createdAt,'新单和试算时间不一致')
 const past=h.slice(idx,idx+r.window)
 if(past.length===r.window-1&&consecutive47([r.joint.lab54.tail,past.at(-1)],r.game))past.push(r.joint.lab54.tail)
 const engine=verify56(r,h)
 check(engine&&equal(p,freeze58(r,past,engine,p.stamp)),'无法复现开奖前方案')
 if(r.status==='pending'){
  check(idx===0&&!r.actual&&!r.hits58,'待开奖记录进度错误')
  return null
 }
 check(r.status==='settled'&&idx>0&&h[idx-1].date===r.targetDate&&h[idx-1].issue===r.actual.issue,'开奖期号不一致')
 const out={...evaluate58(r.game,p.data,h[idx-1]),D:scoreD58(r.game,p.data,h[idx-1])}
 if(!writing)check(equal(r.hits58,out),'核对结果不一致')
 return out
}
// Called only at installation. Leave old locks byte-for-byte intact; never backfill.
export function prepare58(h,records,health,now){
 const stamps={}
 for(const g of ['ssq','dlt']){
  const a=records.filter(t=>t.game===g),q=a.filter(t=>t.status==='pending'),rows=h[g]
  if(q.length!==1||!rows?.length||health?.games?.[g]?.latestIssue!==rows[0].issue)continue
  const r=q[0]
  if(a.filter(t=>t.id===r.id||t.targetDate===r.targetDate).length!==1||r.policy!==RULE56||r.study58||r.actual||r.hits58||r.studyError58||r.baseIssue!==rows[0].issue)continue
  if(!(now.getTime()>=Math.max(start58,Date.parse(r.createdAt))&&now.getTime()<drawDeadline(g,r.targetDate)))continue
  const run=verify56(r,rows)
  if(!run)continue
  stamps[r.id]=freeze58(r,rows,run,now.toISOString())
 }
 return stamps
}

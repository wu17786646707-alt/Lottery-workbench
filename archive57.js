import {decide56,verifyAny56,RULE56} from './live56.js'
import {simulate57,evaluate57} from './experiment57.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {seeds57} from './seeds57.js'
import {hash} from './core.js'
export const start57=Date.parse('2026-12-23T10:00:00+08:00')
const ok=(t,s)=>{if(!t)throw Error(s)}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const saved57=r=>seeds57[r.id]||r.study57
export function freeze57(r,past,engine,stamp){
 const g=r.game
 ok(r.baseIssue===past[0].issue&&r.window===past.length&&nextRegularDate(g,past[0].date)===r.targetDate,'基期未对齐')
 ok(Date.parse(stamp)>=Math.max(Date.parse(r.createdAt),start57,drawDeadline(g,past[0].date))&&Date.parse(stamp)<drawDeadline(g,r.targetDate),'时间不在开奖前')
 const base=r.joint.rule===RULE56?engine:decide56(past,g,{baseRun:engine})
 const data=simulate57(past,g,base)
 const body={version:'57.1',id:r.id,base:r.baseIssue,g,target:r.targetDate,stamp,data}
 return {...body,ref:hash(JSON.stringify(body))}
}
export function check57(r,rows,writing=false){
 const p=saved57(r),i=rows.findIndex(t=>t.issue===r.baseIssue)
 ok(p&&i>=0&&!(r.study57&&seeds57[r.id]),'独立记录缺失或重复')
 ok(seeds57[r.id]||p.stamp===r.createdAt,'时间不一致')
 ok(['pending','settled'].includes(r.status)&&(!r.studyError57||writing),'记录待核实')
 const past=rows.slice(i,i+r.window)
 if(past.length===r.window-1)past.push(r.joint.lab54.tail)
 const engine=verifyAny56(r,rows)
 ok(engine&&same(p,freeze57(r,past,engine,p.stamp)),'期前推演无法复现')
 if(r.status==='pending'){
  ok(!r.actual&&!r.hits57&&i===0,'待开奖进度不符')
  return null
 }
 const result=evaluate57(r.game,p.data,r.actual)
 if(!writing)ok(same(result,r.hits57),'逐注计分不符')
 return result
}

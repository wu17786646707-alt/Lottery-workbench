// Capture the one-step version independently. Past decisions and trial73 are immutable.
import {branch73,measure73} from './trial73.mjs'
import {drawDeadline} from './issue-context.js'
import {createHash} from 'node:crypto'
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const need=(a,s)=>{if(!a)throw Error(s)}
export function paired74(previous,trial,history,health,now=new Date(),errors={}){
 const state=structuredClone(previous||{schema:1,ssq:[],dlt:[]})
 need(state.schema===1,'固定历史对照格式异常')
 const alerts=[]
 for(const g of ['ssq','dlt'])try{
  if(errors[g])throw Error('原始登记尚未核验')
  const list=structuredClone(state[g]),source=trial[g],h=health[g],rows=history[g]
  const one=(item,at)=>{
   const z=item.frozen,i=rows.findIndex(x=>x.issue===z.base.issue)
   need(sha(z)===item.id&&z.game===g&&i>=0&&Date.parse(at)>=Date.parse(z.at)&&Date.parse(at)<drawDeadline(g,z.targetDate)&&Date.parse(at)<=+now,'基期或时间不一致')
   const past=rows.slice(i,i+z.window)
   need(past.length===z.window&&same(branch73(past,g,z.original.memory,true),z.original),'原单无法复算')
   const p=branch73(past,g,z.original.memory)
   need(p.yuan===z.original.yuan,'金额不一致')
   const lock={at,issue:z.targetIssue,source:item.id,plan:p.plan}
   return {lock,id:sha(lock)}
  }
  const used=new Set()
  for(const x of list){
   const id=x.lock.source,item=source.find(z=>z.id===id)
   need(!used.has(id)&&item,'原对照缺失或重复')
   used.add(id)
   need(same(one(item,x.lock.at),{lock:x.lock,id:x.id}),'冻结数据不一致')
   if(!item.outcome){need(!x.result,'提前核对');continue}
   const t=item.outcome
   need(Date.parse(t.at)<=+now&&Date.parse(t.at)>Date.parse(x.lock.at),'核对时间错误')
   const result={actual:t.actual,original:t.original,single:measure73(x.lock.plan,g,t.actual),rolling:t.candidate}
   if(x.result)need(same(x.result,result),'已核对的结果发生变化')
   else x.result=result
  }
  for(const x of source){
   const z=x.frozen
   if(used.has(x.id)||x.outcome||h?.activePlan?.id!==z.reference||h?.publication68?.hold||h?.statusCode!=='on-schedule'||rows[0].issue!==z.base.issue||rows[0].verification!=='cross-checked'||+now>=drawDeadline(g,z.targetDate))continue
   need(!list.some(t=>t.lock.issue===z.targetIssue||!t.result),'期次冲突')
   list.push(one(x,now.toISOString()))
  }
  state[g]=list
 }catch(e){alerts.push(g+' 固定历史对照暂停 · '+e.message)}
 return {state,alerts,changed:!!(state.dlt.length+state.ssq.length)&&!same(previous,state)}
}

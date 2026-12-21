import {rule54,balanced54,buckets54} from './balanced54.js'
import {decide52} from './live52.js'
import {allowed52,compact52,tally52} from './gate52.js'
import {modes} from './unified-rule.js'
import {distribution48} from './dist48.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {consecutive47,key47} from './combo47.js?v=18.48'
import {shapeNames} from './global-shapes.js'
export const RULE54=rule54
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const ok=(x,t)=>{if(!x)throw Error(t)}
const parts=['main','extra']
export const text54=['保留原大底。重点号只按原分数参与，复式和单式取消强制保留。','两区按冷热分组分配大底和精选名额，再按形态与多期表现缩号。','从 A 的大底开始，使用和 B 一样的分组缩水，单独检验从哪一层改起。']
export function check54(j,g){
 const q=j?.review?.panel,z=j?.lab54
 ok(j?.rule===rule54&&j.lead==='analyst'&&q?.length===3&&equal(q[0],j.stages),'新主方案来源异常')
 ok(z?.series==='GXM'&&z.base===j.exclusions.baseIssue&&j.exclusions.game===g,'基期异常')
 for(const name of ['A','G','X','M','O','R']){
  const t=z.sets[name]
  ok(allowed52(t,g),'层级错误')
  for(const s of parts)ok(!t[0][s].some(n=>j.exclusions[s].some(b=>b.number===n)),'正式排除号码不可入池')
 }
 ok(equal(z.sets.A,j.lab52.plans.A)&&equal(q,['G','X','M'].map(k=>z.sets[k])),'方案对照错误')
 ok(equal(q[0][0],q[2][0])&&equal(q[0][0],z.sets.A[0])&&equal(q[1][0],z.sets.O[0]),'同大底校验失败')
 ok(!j.gold.length&&j.review.choices.every(x=>!x.gold.length),'不得硬锁重点号')
 const result=compact52(g,q[0][2],q.map(t=>t[3]))
 ok(equal(result,j.retention.distinct)&&result.inside[0],'整注去重不一致')
 return result
}
export function decide54(rows,g,{book,records=[],frozen,baseRun}={}){
 const state=book||distribution48(rows,g)
 const base=baseRun||decide52(rows,g,{book:state,records,frozen})
 const {plans,panel,sets}=balanced54(rows,g,base,state)
 const source=base.joint
 const geo=s=>Object.fromEntries(panel[0][2][s].map(n=>[n,base.geometry52[s].byNumber[n].examples]))
 const info=modes.map(m=>plans[m].meta)
 const review={...source.review,panel,choices:info.map(x=>({gold:[],changes:{},steps:x})),alternatives:[0,0,0]}
 const geometry={...source.geometry,main:geo('main'),extra:geo('extra')}
 const retention={...source.retention,notes:info,shadow:sets.A[0],distinct:compact52(g,panel[0][2],panel.map(z=>z[3]))}
 const tail=rows[rows.length-1]
 const lab54={series:'GXM',base:rows[0].issue,size:rows.length,tail:{issue:tail.issue,date:tail.date,main:tail.main,extra:tail.extra},sets,info}
 const joint={...source,lab54,rule:rule54,review,stages:panel[0],gold:[],geometry,proposals:[panel[0][2].main],retention}
 check54(joint,g)
 return {plans,joint,baseline:source}
}
export function verify54(r,rows){
 try{
  const idx=rows.findIndex(d=>d.issue===r.baseIssue),j=r.joint
  if(idx<0||r.game!==j.exclusions.game||r.baseIssue!==j.lab54.base)return null
  const size=j.lab54.size
  if(!Number.isInteger(size)||size<60||r.window&&r.window!==size)return null
  const past=rows.slice(idx,idx+size),stamp=Date.parse(r.createdAt)
  // A fixed-length feed can lose its oldest row at settlement.
  if(past.length===size-1&&consecutive47([j.lab54.tail,past[past.length-1]],r.game))past.push(j.lab54.tail)
  if(past.length!==size)return null
  if(!(stamp>=drawDeadline(r.game,past[0].date)&&stamp<drawDeadline(r.game,r.targetDate)&&nextRegularDate(r.game,past[0].date)===r.targetDate))return null
  const w=decide54(past,r.game,{frozen:j.lab52.before})
  if(!equal(w.joint,j))return null
  if(r.picks)for(const [i,m] of modes.entries()){
   const c=j.review.panel[i]
   if(!equal([r.columnSourceByMode[m],...r.stagesByMode[m]],c)||!equal(r.goldByMode[m],[]))return null
   if(key47(r.picks.find(x=>x.mode===m))!==key47(c[3])||key47(r.compoundPicks.find(x=>x.mode===m))!==key47(c[2]))return null
  }
  if(r.status==='settled'){
   const d=rows[idx-1]
   if(!d||!consecutive47([past[0],d],r.game)||d.issue!==r.actual?.issue||d.date!==r.targetDate||r.actual.date!==d.date||key47(r.actual)!==key47(d))return null
   if(!equal(tally52(d,j.lab54.sets),r.hits54))return null
  }
  return w
 }catch{return null}
}
const pad=n=>String(n).padStart(2,'0')
export function explanation54(p,i,s,n){
 const first=p.stages.findIndex(t=>!t[s].includes(n)),list=s==='main'?p.ranked:p.rear
 const f=(s==='main'?p.allMain:p.allRear).find(t=>t.n===n)
 if(!f)return '未找到所选号码。'
 const trace='近 10 / 20 / 30 期分别出现 '+[f.ten,2*f.ten-f.change,f.thirty].join(' / ')+' 次，遗漏 '+f.miss+' 期。'
 const rank=list.findIndex(t=>t.n===n)+1
 if(!rank)return trace+'近 30 期低频排除，本轮全部层级均不使用。'
 const detail=trace+'综合顺位 '+rank+'，升降 '+(f.change>0?'+':'')+f.change+'。短期图形有 '+(f.shapeKinds.map(k=>shapeNames[k]).join('、')||'0 种')+'。'
 let place=''
 if(i>0){
  const k=f.band,c=p.meta[s],members=list.filter(t=>t.band===k)
  const pos=members.findIndex(t=>t.n===n)+1
  place=buckets54[k]+'组内排第 '+pos+'，该组可选 '+c.eligible[k]+' 个，大底留 '+c.outer[k]+' 个，精选留 '+c.mid[k]+' 个。'
  if(i===2)place+='大底直接取 A，组内排名仅参与后续缩水。'
 }
 const stop=['大底','精选','复式','单式'][first]
 let note=first<0?'进入本人最终单式。':'在'+stop+'出局。'
 if(first===0)note+=i===1?'在本组名额之外。':'原主方案按排除后综合顺位取前 '+(s==='main'?23:6)+' 名。'
 if(first===1&&s==='extra')note+=i?'本组候选按多期综合分缩至分配名额。':'主方案副区按原综合顺位取前四。'
 if(first>=2&&s==='extra')note+='按上一层副区综合顺位取前 '+p.stages[first].extra.length+' 名。'
 if(s==='main'&&first!==0){
  const changes=[...p.meta.midChanges,...p.meta.compoundChanges].filter(x=>x.includes(n))
  if(changes.length)note+='相关替换 '+changes.map(x=>x.map(pad).join(' → ')).join('、')+'。'
  note+='精选比较五项形态与顺位，复式比较整组子组合的形态分布。单式从 '+p.meta.tests+' 组中比较，均无硬性保留号。'
 }
 return detail+place+note
}
export function reason54(j,i,s,n,run){
 if(!run)return '<p>原始记录未能复现。请先同步开奖再核对。</p>'
 const p=run.plans[modes[i]]
 return '<p>'+p.stages.map((t,k)=>['大底','精选','复式','单式'][k]+(t[s].includes(n)?' ✓':' ×')).join('　')+'</p><p>'+text54[i]+'</p><p>'+explanation54(p,i,s,n)+'</p>'
}

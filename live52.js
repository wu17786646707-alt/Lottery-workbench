import {compare52} from './compare52.js'
import {RULE52,prior52,gate52,allowed52,compact52} from './gate52.js'
import {auditChoice} from './coverage-choice.js'
import {modes} from './unified-rule.js'
import {key47} from './combo47.js?v=18.48'
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const must=(cond,msg)=>{if(!cond)throw Error(msg)}
export {RULE52}
export function check52(j,g){
 const {plans,before,which}=j.lab52
 must(j.rule===RULE52&&j.lead==='analyst'&&eq(j.stages,j.review.panel[0]),'主方案不一致')
 must(which===(gate52(g,before).pass?'F':'A')&&eq(plans[which],j.stages),'正式方案未满足验证条件')
 for(const name of ['A','O','S','F','H','B0','C0','B','C']){
  const chain=plans[name]
  must(allowed52(chain,g),'号码数量或层级不符合规则')
  for(const p of chain)for(const s of ['main','extra'])must(j.exclusions[s].every(f=>!p[s].includes(f.number)),'正式排除号码被选入')
 }
 must(eq(plans.O[0],plans.F[0])&&eq(plans.S[0],plans.A[0])&&eq(plans.H.slice(2),plans.A.slice(2)),'对照不一致')
 must(eq(j.review.panel,[plans[which],plans.B,plans.C]),'研究员与公开记录不一致')
 j.review.panel.forEach((chain,i)=>must(j.review.choices[i].gold.every(n=>chain.every(t=>t.main.includes(n))),'保护号码流失'))
 const compact=compact52(g,j.stages[2],j.review.panel.map(c=>c[3]))
 must(compact.skip.includes(0),'主单式不在复式中')
 return compact
}
export function decide52(rows,g,{book,records=[],frozen}={}){
 const before=frozen||prior52(g,rows,records)
 must(Number.isInteger(before.n)&&before.n>=0&&before.levels?.length===4&&before.levels.every(([a,f,w,l])=>[a,f,w,l].every(x=>Number.isInteger(x)&&x>=0&&x<=before.n)&&a-l===f-w&&f>=w&&a+w<=before.n),'对照统计不合法')
 must(!before.last||before.last<=rows[0].issue,'前瞻统计包含未来数据')
 const {run,O,S,F,H,B,C}=compare52(rows,g,{book})
 const j=run.joint,[A,B0,C0]=j.review.panel
 const plans={A,O:O.stages,S:S.stages,F:F.stages,H:H.stages,B0,B:B.stages,C0,C:C.stages}
 const which=gate52(g,before).pass?'F':'A'
 j.rule=RULE52
 j.lab52={plans,before,which,info:[which==='F'?{tail:F.notes,rear:F.rear}:null,{legacy:B.notes},{tail:C.notes,rear:C.rear}]}
 for(const [i,pick]of [which==='F'?F:null,B,C].entries()){
  if(!pick)continue
  const p=run.plans[modes[i]]
  p.stages=pick.stages;p.gold=pick.gold
  j.review.choices[i]=auditChoice(p,j.review.paths.main)
 }
 j.stages=plans[which];j.review.panel=[j.stages,plans.B,plans.C];j.gold=run.plans.analyst.gold;j.proposals=[j.stages[2].main]
 if(which==='F'){
  // Geometry for the new primary must describe the new compound.
  for(const part of ['main','extra']){
   j.geometry[part]=Object.fromEntries(j.stages[2][part].map(n=>[n,run.geometry52[part].byNumber[n].examples]))
  }
 }
 j.retention.shadow=plans[which==='A'?'F':'A'][0]
 j.retention.distinct=check52(j,g)
 return {joint:j,plans:run.plans,geometry52:run.geometry52}
}
export function verify52(rec,rows){
 try{
  const past=rows.filter(x=>x.issue<=rec.baseIssue).sort((x,y)=>y.issue.localeCompare(x.issue))
  if(past[0]?.issue!==rec.baseIssue||rec.joint?.rule!==RULE52)return null
  const w=decide52(past,rec.game,{frozen:rec.joint.lab52.before})
  if(!eq(rec.joint,w.joint))return null
  if(rec.picks)for(const m of modes){
   const c=w.plans[m].stages,s=[rec.columnSourceByMode[m],...rec.stagesByMode[m]]
   if(s.length!==4||s.some((t,i)=>key47(t)!==key47(c[i])))return null
   if(key47(rec.picks.find(x=>x.mode===m))!==key47(c[3])||key47(rec.compoundPicks.find(x=>x.mode===m))!==key47(c[2]))return null
  }
  return w
 }catch{return null}
}

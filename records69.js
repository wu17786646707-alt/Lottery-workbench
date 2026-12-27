import {RULE69,build69,release69} from './source69.js'
import {GAMES,hash} from './core.js'
import {scoreLabel,repeatAndAdjacent,historicPatterns,hit,compoundHit} from './engine.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {consecutive47,valid47} from './combo47.js'
import {review68} from './guard68.js'
export {RULE69,release69}
const modes=['analyst','veteran','trend']
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const insist=(ok,err='原档与基期不一致')=>{if(!ok)throw Error(err)}
const take=p=>({main:[...p.main],extra:[...p.extra]})
const flat=t=>[t.issue,t.date,t.main,t.extra]
export function memory69(records,g,base,asOf){
 const items=records.filter(r=>r.game===g&&r.status==='settled'&&r.actual?.issue<=base.issue&&
   r.targetDate===r.actual.date&&r.actual.date<=base.date&&Date.parse(r.createdAt)<drawDeadline(g,r.actual.date)&&Date.parse(r.createdAt)<asOf)
 .sort((a,b)=>b.actual.issue.localeCompare(a.actual.issue))
 const list=[]
 for(const r of items){
  const p=r.compoundPicks?.find(t=>t.mode===r.primaryCompoundMode)||r.joint?.stages?.[2]
  if(!p||!valid47(p,g,g==='ssq'?8:7,g==='ssq'?2:3))continue
  insist(!list.some(q=>q.issue===r.actual.issue),'同期开奖有多个主复式，暂停生成')
  list.push({issue:r.actual.issue,...take(p)})
  if(list.length===3)break
 }
 return list
}
// A deterministic control retained only to support the old four-column scorecard.
function control(g,revisionKey,exclusions,compound=false){
 let state=parseInt(revisionKey,16)>>>0
 const result={}
 for(const s of ['main','extra']){
  const pool=Array.from({length:GAMES[g][s+'Max']},(_,i)=>i+1).filter(n=>!exclusions[s].some(x=>x.number===n))
  for(let j=pool.length-1;j>0;j--){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const i=state%(j+1);[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  result[s]=pool.slice(0,GAMES[g][s+'Count']+(compound?(s==='main'?2:1):0)).sort((a,b)=>a-b)
 }
 return result
}
function create(g,rows,targetDate,createdAt,memory,format70=true){
 const time=Date.parse(createdAt),base=rows[0],baseIssue=base.issue
 insist(time>=release69&&time>=drawDeadline(g,base.date)&&time<drawDeadline(g,targetDate)&&targetDate===nextRegularDate(g,base.date),'原档生成时点无效')
 insist(rows.length>=60&&consecutive47(rows.slice(0,60).reverse(),g),'近 60 期不完整')
 insist(memory.length<=3&&memory.every((p,i)=>valid47(p,g,g==='ssq'?8:7,g==='ssq'?2:3)&&rows.some(t=>t.issue===p.issue)&&(!i||p.issue<memory[i-1].issue)),'缺少复用记录')
 const run=build69(rows,g,memory),{plan,facts,exclusions}=run
 const {big,mid,comp,singles}=plan
 const panel=singles.map(s=>[big,mid,comp,s])
 const fingerprint=hash(JSON.stringify(rows.map(flat)))
 const revisionKey=hash(JSON.stringify([RULE69,g,baseIssue,targetDate,fingerprint,memory]))
 const id=hash([g,targetDate,baseIssue,revisionKey].join('|'))
 const joint={rule:RULE69,lead:'analyst',stages:panel[0],review:{panel},gold:[],exclusions}
 const map=f=>Object.fromEntries(modes.map((m,i)=>[m,f(i)]))
 function pick(p,mode,budget=false){
  const random=mode==='random'
  const snapshot={baseIssue,window:rows.length,policy:RULE69,seed:[RULE69,mode,baseIssue].join('|'),hash:fingerprint,
   mainCount:p.main.length,extraCount:p.extra.length,compound:budget}
  const bets=budget?(g==='ssq'?56:63):1
  const explanations=['main','extra'].flatMap(kind=>p[kind].map(number=>{
   const f=facts[kind].find(t=>t.n===number)
   insist(f&&!f.ban,'正式排除号进入研究方案')
   return {kind,number,observed:f.thirty,expected:30*GAMES[g][kind+'Count']/GAMES[g][kind+'Max'],miss:f.miss,score:f.score,
    reason:random?'独立对照，不计入主方案。':'近三次主复式入选 '+f.used+' 次，当前连续 '+f.streak+' 次，排序第 '+f.rank+' 位。'+(budget?'同时限制跨期重合和上期重号。':'主区从精选补位，副区与主复式分开覆盖。')}
  }))
  return {mode,label:scoreLabel[mode],...take(p),snapshot,explanations,pattern:repeatAndAdjacent(p.main,base.main),bets,cost:bets*2,
   summary:random?'独立对照，不计入主方案。':budget?'新评分与分层筛选，同一套主复式只计一次。':'副区采用与主复式不同的组合，单式独立。',shapePlan:null,shapeActual:null,softKills:null}
 }
 const rec={id,game:g,policy:RULE69,status:'pending',createdAt,targetDate,baseIssue,window:rows.length,revision:1,revisionKey,memory69:memory,
  joint,columnSourceByMode:map(()=>big),goldByMode:map(()=>[]),stagesByMode:map(i=>panel[i].slice(1)),
  primaryCompoundMode:'analyst',compoundDecision:'一份主复式，三张单式独立补位。研究员页复用同一份主复式。',
  picks:[...modes.map((m,i)=>pick(singles[i],m)),pick(control(g,revisionKey,exclusions),'random')],
  compoundPicks:modes.map(m=>pick(comp,m,true)),
  featureSnapshot:{previousIssue:baseIssue,policy:RULE69,patternHistory:historicPatterns(rows,g,60),method:'V18.69 分段评分、分区缩水、跨期轮换和副区补位。'},
  origin:'GitHub Actions public automation; no private device records'}
 // The legacy scheduled workflow appends a smaller, unseeded control unless
 // mode=random exists. Freeze a reproducible equal-cost control in the same
 // transaction. It never participates in the three displayed tickets.
 if(format70){
  const bets=g==='ssq'?56:63
  rec.format70=1
  rec.origin='Public pre-draw workbench record; no private device records'
  rec.compoundPicks.push({mode:'random',...control(g,hash('control70|'+revisionKey),{main:[],extra:[]},true),
   bets,cost:bets*2,policy:'seeded-compound-control-v1',createdAt})
 }
 insist(!review68(rec,rows).hold,'发布检查未通过')
 return {rec,run}
}
export function makeRecord69(g,rows,target,now,records=[]){
 return create(g,rows,target,now.toISOString(),memory69(records,g,rows[0],+now)).rec
}
export function verify69(r,rows,records=null){
 try{
  const g=r.game,i=rows.findIndex(t=>t.issue===r.baseIssue)
  insist(i>=0&&r.window>=60&&['pending','settled'].includes(r.status))
  const past=rows.slice(i,i+r.window)
  insist(past.length===r.window)
  if(records)insist(same(r.memory69,memory69(records,g,past[0],Date.parse(r.createdAt))))
  insist(r.format70===undefined||r.format70===1)
  const {rec,run}=create(g,past,r.targetDate,r.createdAt,r.memory69,r.format70===1)
  for(const k of Object.keys(rec))if(k!=='status')insist(same(rec[k],r[k]))
  if(r.status==='settled'){
   const draw=r.actual
   insist(draw&&draw.date===r.targetDate&&consecutive47([past[0],draw],g))
   if(i)insist(same(flat(rows[i-1]),flat(draw)))
   const expected=r.joint.stages.map(t=>Object.fromEntries(['main','extra'].map(k=>[k,t[k].filter(n=>draw[k].includes(n))])))
   insist(same(r.jointHits,expected))
   for(const p of r.compoundPicks)insist(same(r.compoundOutcome?.[p.mode],compoundHit({...p,game:g},draw)))
   for(const p of r.picks)insist(same(r.outcome?.[p.mode],{main:hit(p.main,draw.main),extra:hit(p.extra,draw.extra)}))
  }else insist(i===0&&!r.actual&&!r.outcome)
  return run
 }catch{return null}
}

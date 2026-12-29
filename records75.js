import {RULE75,build75,release75} from './source75.js'
import {GAMES,hash} from './core.js'
import {scoreLabel,repeatAndAdjacent,historicPatterns,hit,compoundHit} from './engine.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {consecutive47,valid47} from './combo47.js'
import {review68} from './guard68.js'
export {RULE75,release75}
const modes=['analyst','veteran','trend']
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const insist=(ok,err='原档与基期不一致')=>{if(!ok)throw Error(err)}
const take=p=>({main:[...p.main],extra:[...p.extra]})
const flat=t=>[t.issue,t.date,t.main,t.extra]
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
function create(g,rows,targetDate,createdAt){
 const time=Date.parse(createdAt),base=rows[0],baseIssue=base.issue
 insist(time>=release75&&time>=drawDeadline(g,base.date)&&time<drawDeadline(g,targetDate)&&targetDate===nextRegularDate(g,base.date),'原档生成时点无效')
 insist(rows.length>=60&&consecutive47(rows.slice(0,60).reverse(),g),'近 60 期不完整')
 const run=build75(rows,g),{plan,facts,exclusions}=run
 const {big,mid,comp,singles}=plan
 const panel=singles.map(s=>[big,mid,comp,s])
 const fingerprint=hash(JSON.stringify(rows.map(flat)))
 const revisionKey=hash(JSON.stringify([RULE75,g,baseIssue,targetDate,fingerprint]))
 const id=hash([g,targetDate,baseIssue,revisionKey].join('|'))
 const joint={rule:RULE75,lead:'analyst',stages:panel[0],review:{panel},gold:[],exclusions}
 const map=f=>Object.fromEntries(modes.map((m,i)=>[m,f(i)]))
 function pick(p,mode,budget=false){
  const random=mode==='random'
  const snapshot={baseIssue,window:rows.length,policy:RULE75,seed:[RULE75,mode,baseIssue].join('|'),hash:fingerprint,
   mainCount:p.main.length,extraCount:p.extra.length,compound:budget}
  const bets=budget?(g==='ssq'?56:63):1
  const explanations=['main','extra'].flatMap(kind=>p[kind].map(number=>{
   const f=facts[kind].find(t=>t.n===number)
   insist(f&&!f.ban,'正式排除号进入研究方案')
   return {kind,number,observed:f.thirty,expected:30*GAMES[g][kind+'Count']/GAMES[g][kind+'Max'],miss:f.miss,score:f.score,
    reason:random?'独立对照，不计入主方案。':'近三段各出现 '+[f.ten,f.twenty-f.ten,f.thirty-f.twenty].join(' / ')+' 次，'+(f.ray?'连续期斜连加 0.04，':'')+'排序第 '+f.rank+' 位。历史推荐不影响评分。'+(budget?(kind==='main'?'主区与上期开奖最多重合两个号。':'副区兼顾奇偶。'):'同一期分散覆盖。')}
  }))
  return {mode,label:scoreLabel[mode],...take(p),snapshot,explanations,pattern:repeatAndAdjacent(p.main,base.main),bets,cost:bets*2,
   summary:random?'独立对照，不计入主方案。':budget?'新评分与分层筛选，同一套主复式只计一次。':'副区采用与主复式不同的组合，单式独立。',shapePlan:null,shapeActual:null,softKills:null}
 }
 const rec={id,game:g,policy:RULE75,status:'pending',createdAt,targetDate,baseIssue,window:rows.length,revision:1,revisionKey,
  joint,columnSourceByMode:map(()=>big),goldByMode:map(()=>[]),stagesByMode:map(i=>panel[i].slice(1)),
  primaryCompoundMode:'analyst',compoundDecision:'一份主复式，三张单式独立补位。研究员页复用同一份主复式。',
  picks:[...modes.map((m,i)=>pick(singles[i],m)),pick(control(g,revisionKey,exclusions),'random')],
  compoundPicks:modes.map(m=>pick(comp,m,true)),
  featureSnapshot:{previousIssue:baseIssue,policy:RULE75,patternHistory:historicPatterns(rows,g,60),method:'V18.75 只按开奖历史评分，分层筛选，同期分散，历次推荐不干预。'},
  origin:'GitHub Actions public automation; no private device records'}
 // The legacy scheduled workflow appends a smaller, unseeded control unless
 // mode=random exists. Freeze a reproducible equal-cost control in the same
 // transaction. It never participates in the three displayed tickets.
 {
  const bets=g==='ssq'?56:63
  rec.format70=1
  rec.origin='Public pre-draw workbench record; no private device records'
  rec.compoundPicks.push({mode:'random',...control(g,hash('control70|'+revisionKey),{main:[],extra:[]},true),
   bets,cost:bets*2,policy:'seeded-compound-control-v1',createdAt})
 }
 insist(!review68(rec,rows).hold,'发布检查未通过')
 return {rec,run}
}
export function makeRecord75(g,rows,target,now){
 return create(g,rows,target,now.toISOString()).rec
}
export function verify75(r,rows,records=null){
 try{
  const g=r.game,i=rows.findIndex(t=>t.issue===r.baseIssue)
  insist(i>=0&&r.window>=60&&['pending','settled'].includes(r.status))
  const past=rows.slice(i,i+r.window)
  insist(past.length===r.window)
  insist(!('memory69' in r)&&!('memory75' in r)&&r.format70===1)
  const {rec,run}=create(g,past,r.targetDate,r.createdAt)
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

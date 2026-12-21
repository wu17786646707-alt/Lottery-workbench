// V18.51: independent, nested chains. Drawing data never enter selection until the next period.
import {outer49} from './spread49.js'
import {panelPlans,modes,params,shaped,selectGold} from './unified-rule.js'
import {jointPlan} from './joint-rule.js'
import {valid47,consecutive47,expand47,key47,combinations47} from './combo47.js?v=18.48'
import {encode,distribution48,moments48} from './dist48.js'
import {coverage48,poolLoss,search,witnesses,slim,optimise} from './five48.js'
export const RULE51='research-v18.51-retention'
export const parts51=['main','extra']
const keep=(ok,msg)=>{if(!ok)throw Error(msg)}
const mean=(a,fn)=>a.reduce((s,x,i)=>s+fn(x,i),0)/a.length
const sorted=a=>[...a].sort((x,y)=>x-y)
const nums=p=>sorted(p.map(f=>f.n))
const rnd=v=>+v.toFixed(7)
const nmatch=(a,b)=>a.filter(x=>b.includes(x))
// Candidates are scored on genuinely subsequent locks only. No automatic changes to the primary pool.
export function shadow51(p,g){
 const t=p.stages[0]
 return g==='ssq'?{main:outer49(p.ranked,g).band,extra:t.extra}:
  {main:t.main,extra:nums(p.rear.slice().sort((a,b)=>b.thirty-a.thirty||a.n-b.n).slice(0,6))}
}
export function distinct51(comp,singles,g){
 const {keys}=expand47(comp,g),inside=singles.map(x=>keys.has(key47(x))),repeated=[]
 singles.forEach((x,i)=>{const k=key47(x);if(!inside[i]&&keys.has(k))repeated.push(i);keys.add(k)})
 return {inside,repeated,unique:keys.size}
}
export function check51(j,g){
 const k=g==='ssq'?6:5,groups=j.review.panel
 keep(j.rule===RULE51&&j.lead==='analyst'&&groups.length===3&&JSON.stringify(j.stages)===JSON.stringify(groups[0]),'主方案来源不一致')
 for(const [i,p]of groups.entries()){
  keep(p.length===4,'缺少缩水层级')
  for(const [level,t]of p.entries()){
   keep(valid47(t,g,[23,15,k+2,k][level],[6,4,8-k,7-k][level]),'层级数量或号码不合规')
   for(const part of parts51){
    keep(!j.exclusions[part].some(x=>t[part].includes(x.number)),'命中正式排除清单')
    keep(!level||t[part].every(n=>p[level-1][part].includes(n)),'下层越出上层号码池')
   }
   keep(j.review.choices[i].gold.every(n=>t.main.includes(n)),'保护号被遗漏')
  }
 }
 const alt=j.retention?.shadow
 keep(valid47(alt,g,23,6)&&parts51.every(k=>!j.exclusions[k].some(x=>alt[k].includes(x.number))),'对照池不合规')
 return distinct51(j.stages[2],groups.map(p=>p[3]),g)
}
// The mean of five marginal fit scores is a shape preference, not a joint probability.
function chain51(pre,g,idx,dims,signal,useShape=true,baseline=null) {
 const k=g==='ssq'?6:5,w=k===6?11:12,mode=modes[idx],p=pre.plans[mode]
 const goals=moments48(g,dims),zone=n=>Math.floor((n-1)/w)
 const points=[]
 for(const f of p.ranked)points[f.n]=f.score
 const rank=a=>mean(a,n=>points[n])
 const graph=a=>mean(a,n=>Math.min(3,pre.signals[n].length)/3)
 const combo=a=>signal.groups.some(s=>s.every(n=>a.includes(n))) ? .005 : 0
 const weight=[.08,.08,.20][idx]
 const bias=a=>weight*graph(a)+combo(a)
 const pool=a=>useShape?poolLoss(a,g,goals):0
 const fit=a=>useShape?coverage48(a,g,dims).loss:0
 const outer=nums(p.ranked.slice(0,23))
 // Compare a free 15-pool with the original five-shape search. No across-draw change constraint in either case.
 const start=useShape?p.stages[1].main:nums(p.ranked.slice(0,15))
 const mid=baseline?.sub??search(start,outer,[],a=>pool(a)-.50*rank(a)-bias(a),2)
 const ranked=p.ranked.filter(f=>mid.pick.includes(f.n))
 const gold=baseline?p.gold:selectGold(ranked,zone)
 const spec={zone,shares:p.shares,odd:p.odd}
 const seed=baseline?p.stages[2].main:useShape?nums(shaped(ranked,k+2,gold,spec,params[mode][2]/2)):sorted([...gold,...ranked.filter(f=>!gold.includes(f.n)).slice(0,k+2-gold.length).map(f=>f.n)])
 const comp=baseline?.main??search(seed,mid.pick,gold,a=>fit(a)-.55*rank(a)-bias(a),2)
 const peaks=dims.map(d=>Math.max(...d.target))
 const shape=a=>useShape?mean(encode(a,g),(v,i)=>dims[i].target[v]/peaks[i]):0
 const tests=combinations47(comp.pick,k).filter(a=>gold.every(n=>a.includes(n)))
 const mix=[.40,.53,.30][idx]
 const scored=tests.map(a=>({a,v:mix*shape(a)+(1-mix)*rank(a)+bias(a)})).sort((a,b)=>b.v-a.v)
 const win=scored[0]
 const margin={}
 for(const n of comp.pick)if(!win.a.includes(n)){
  const alt=scored.find(row=>row.a.includes(n));if(alt)margin[n]=rnd(win.v-alt.v)
 }
 const result=[outer,mid.pick,comp.pick,win.a].map((main,l)=>({main,extra:nums(p.rear.slice(0,[6,4,8-k,7-k][l]))}))
 const notes={mid,comp,single:{margin,n:tests.length,score:rnd(win.v)},fit:[rnd(pool(start)),rnd(pool(mid.pick)),rnd(fit(seed)),rnd(fit(comp.pick))],mix}
 return {stages:result,gold,notes}
}
export function decide51(rows,g,{book,contrast=false}={}){
 keep(['ssq','dlt'].includes(g)&&rows.length>=60&&consecutive47(rows.slice(0,60).reverse(),g),'需至少60期连续、合规的往期开奖')
 const state=book||distribution48(rows,g)
 keep(state.n===rows.length&&state.issue===rows[0].issue,'基准不一致')
 const pre=panelPlans(rows,g,{independent:true}),signal=witnesses(g,rows)
 const alt=contrast?chain51(pre,g,0,state.dims,signal,false).stages:null
 const free=contrast?chain51(pre,g,0,state.dims,signal).stages:null
 const previousPlan={stages:pre.plans.analyst.stages}
 const baseline=optimise(previousPlan,pre,g,state,signal,null,null)
 const notes=[]
 for(const [i,mode]of modes.entries()){
  const p=pre.plans[mode],chain=chain51(pre,g,i,state.dims,signal,true,i?null:baseline)
  Object.assign(p,{stages:chain.stages,gold:chain.gold,changes:{},alternative:0})
  notes.push(chain.notes)
 }
 const joint=jointPlan(rows,g,{prepared:pre})
 joint.rule=RULE51
 joint.retention={basis:state.issue,n:state.n,dims:slim(state.dims),signal,notes}
 joint.retention.shadow=shadow51(pre.plans.analyst,g)
 joint.retention.distinct=check51(joint,g)
 return {joint,plans:pre.plans,alt,free,geometry52:{main:pre.mainShapes,extra:pre.extraShapes}}
}
export function verify51(rec,rows){
 try{
  if(rec.joint?.rule!==RULE51)return null
  const past=rows.filter(r=>r.issue<=rec.baseIssue).sort((a,b)=>b.issue.localeCompare(a.issue))
  if(past[0]?.issue!==rec.baseIssue)return null
  const run=decide51(past,rec.game)
  if(JSON.stringify(run.joint)!==JSON.stringify(rec.joint))return null
  if(rec.picks)for(const m of modes){
   const p=run.plans[m].stages,q=[rec.columnSourceByMode?.[m],...(rec.stagesByMode?.[m]||[])]
   if(q.length!==4||q.some((x,i)=>key47(x)!==key47(p[i])))return null
   if(key47(rec.picks.find(t=>t.mode===m))!==key47(p[3])||key47(rec.compoundPicks.find(t=>t.mode===m))!==key47(p[2]))return null
  }
  return run
 }catch{return null}
}
export function diagnose51(stages,d,exclusions){
 return stages.map((t,i)=>{
  const hit={},lost={},absent={},returned={},killed={}
  for(const part of parts51){
   const prev=i?stages[i-1][part]:d[part]
   hit[part]=nmatch(d[part],t[part])
   absent[part]=d[part].filter(n=>!t[part].includes(n))
   lost[part]=nmatch(absent[part],prev)
   returned[part]=i?hit[part].filter(n=>!prev.includes(n)):[]
   killed[part]=i?[]:lost[part].filter(n=>exclusions?.[part]?.some(x=>x.number===n))
  }
  return {hit,lost,absent,returned,killed,main:hit.main.length,extra:hit.extra.length,full:!absent.main.length&&!absent.extra.length}
 })
}
// Allow exact ablation with the unchanged downstream computation.
export {chain51}

// Explain the same main line that was generated. Never substitute a reconstructed
// ticket for an unavailable original. The returned strings are plain text.
import {RULE56,decide56,verify56} from './live56.js'
import {RULE54,decide54,verify54} from './live54.js'
import {shaped,params} from './unified-rule.js'
import {optimise} from './five48.js'
import {shapeNames} from './global-shapes.js'
import {distribution48,shapeLabels} from './dist48.js'
import {consecutive47} from './combo47.js?v=18.48'

const check=ok=>{if(!ok)throw Error('mismatch')}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const pad=n=>String(n).padStart(2,'0')
const fix=n=>n.toFixed(4)
const signed=n=>(n>0?'+':'')+fix(n)
const ids=pool=>pool.map(f=>f.n).sort((a,b)=>a-b)
const failure=error=>({ok:false,error,base:null,main:[],extra:[],intro:'',method:[]})

function original(rows,g,record){
 const j=record.joint,base=j.lab54.base,size=j.lab54.size
 check(['ssq','dlt'].includes(g)&&j.exclusions.game===g&&base===rows[0].issue)
 check(Number.isInteger(size)&&size>=60)
 const past=rows.slice(0,size)
 if(past.length===size-1&&record.baseIssue!=null)past.push(j.lab54.tail)
 check(past.length===size&&consecutive47(past.slice().reverse(),g))
 const is56=j.rule===RULE56
 let run
 if(record.baseIssue!=null||record.picks||record.status||record.policy){
  check(record.game===g&&record.policy===j.rule&&record.baseIssue===base)
  check(['pending','settled'].includes(record.status))
  // These verifiers slice at baseIssue before calling the selector. If a
  // settled record is supplied, its result is used only to verify settlement.
  const verify=is56?verify56:verify54
  run=verify(record,record.status==='settled'?[record.actual,...past]:past)
 }else{
  const decide=is56?decide56:decide54
  run=decide(past,g,{frozen:j.lab52.before})
  check(record.plans&&same(run.plans.analyst,record.plans.analyst))
 }
 check(run&&same(run.joint,j))
 return {past,j:run.joint,p:run.plans.analyst,run}
}

// Replay balanced54.isolate(noPin=true) through the original selectors, with
// shaped()'s optional trace enabled. Never infer the reason from rank alone.
function replay(past,g,j,p){
 const [outer,mid,comp]=j.stages,tm=[],tc=[]
 const zone=n=>Math.floor((n-1)/(g==='ssq'?11:12))
 const spec={zone,shares:p.shares,odd:p.odd}
 const pool=p.ranked.filter(f=>outer.main.includes(f.n))
 const first=shaped(pool,15,[],spec,params.analyst[2],tm)
 const seed=shaped(first,comp.main.length,[],spec,params.analyst[2]/2,tc)
 const initial={...p,gold:[],stages:[outer,{main:ids(first)},{main:ids(seed)}]}
 const state=distribution48(past,g)
 const {sub,main}=optimise(initial,{plans:{analyst:initial},signals:j.review.paths.main},
    g,state,j.retention.signal,null,null)
 check(same(sub.pick,mid.main)&&same(main.pick,comp.main))
 check(same(sub.steps,p.meta.midChanges)&&same(main.steps,p.meta.compoundChanges))
 check(same(outer.main,ids(p.ranked.slice(0,23))))
 for(const t of [outer,mid,comp])check(same(t.extra,ids(p.rear.slice(0,t.extra.length))))
 return {tm,tc,sub,main,active:shapeLabels.filter((_,i)=>state.dims[i].active)}
}

function compareSeat(f,order,size,rank){
 const edge=order[size-1]
 const tie=edge.score===f.score&&order[size]?.score===f.score?'同分时小号在前。':''
 return '排第 '+rank+'，取前 '+size+'。第 '+size+' 名是 '+pad(edge.n)+'（'+fix(edge.score)+'）。'+tie
}
function whyScore(f,all,j,s){
 const kinds=f.shapeKinds.map(k=>shapeNames[k])
 const shape=kinds.length?'图形加分 '+fix(f.shapeUnits/(all.length-1))+'（'+kinds.join('、')+'）。':'短期图形未加分。'
 const longer=s==='main'?j.review.paths.main[f.n].length:0
 const trend=f.change===0?'与此前 10 期持平':'比此前 10 期'+(f.change>0?'多':'少')+Math.abs(f.change)+'次'
 return '30 期频次排第 '+f.frequencyRank+'，近 10 期'+trend+'，增减排第 '+f.trendRank+'。基础分 '+fix(f.baseScore)+'，'+shape+
   (longer?'主区组合复核另记录 '+longer+' 类较长跨度图形，最多计 3 类。':'')+
   (f.miss===j.lab54.size?'本次历史内未出现，遗漏为下限。':'')
}
function whyBig(f,all,order,size,rank,ban){
 if(ban){
  const ties=all.filter(x=>x.thirty===f.thirty).map(x=>x.n).sort((a,b)=>a-b)
  check(ties[0]===f.n&&all.every(x=>x.thirty>=f.thirty))
  return '近 30 期出现 '+f.thirty+' 次，为本区最低。'+
   (ties.length>1?ties.map(pad).join('、')+' 并列，按小号优先排除。':'按规则先排除 1 个。')+'不参与大底排名。'
 }
 return (rank<=size?'入选。':'未入。')+compareSeat(f,order,size,rank)
}
// Compare the candidate only with those actually evaluated in that round.
function whyStart(n,trace){
 const win=trace.find(step=>step.order[0].n===n)
 const entry=win||trace.at(-1)
 const f=entry.order.find(x=>x.n===n),best=entry.order[0]
 if(!f)return '本号在精选复核时才换入，未参与复式初选。'
 const delta='分区 '+signed(f.zoneDelta)+'，奇偶 '+signed(f.oddDelta)+'，调整后 '+fix(f.merit)+'。'
 if(win)return '初选第 '+win.step+' 轮入选。'+delta+
    (entry.order[1]?.merit===f.merit?'并列时小号在前。':'')
 return '初选未入。最后一席'+delta+'当轮选中 '+pad(best.n)+'（'+fix(best.merit)+'）'+
   (best.merit===f.merit?'，同分小号在前。':'。')
}
function whyReview(n,result,pinned){
 if(pinned)return '入围初选复式，因此精选复核时保留。'
 const changes=result.steps.filter(step=>step.includes(n))
 const move=changes.map(([a,b])=>a===n?'被 '+pad(b)+' 换下':'换下 '+pad(a)).join('，随后')
 if(result.pick.includes(n))return move?'整组复核时'+move+'，最终入选。':'整组复核后保留。'
 const gap=result.margin[n]
 check(Number.isFinite(gap)&&gap>=0)
 return (move?'整组复核时'+move+'。':'')+
    (gap>0?'在已比较的组合中，含本号的最佳组合损失值仍高出 '+gap.toFixed(7)+'。':
            '含本号的最佳组合损失值按显示精度持平，未进入最终组合。')
}
function whySingles(j,run,s,n,slots,ban){
 if(ban)return '排除号不参与三张单式。'
 const inA=slots.includes('A')
 const b=j.lab56?.meta.replace
 let note=''
 if(b){
  const detail=run.z.detail[s]
  note=!detail.o.out.includes(n)?'未进补位大底。':!detail.m.out.includes(n)?'补位大底有该号，补位精选未留。':
   inA?'从补位精选进入单式 A。':'补位精选有该号，整组比较后 A 未留。'
 }else note=inA?'从主复式进入单式 A。':'单式 A 未选。'
 const other=slots.replace('A','').split('').join('、')
 return note+(other?'另见单式 '+other+'。':'单式 B、C 均未选。')
}
function explainPart(s,j,p,run,trail){
 const primary=s==='main'
 const all=primary?p.allMain:p.allRear
 const order=primary?p.ranked:p.rear
 const [outer,pool,compound]=j.stages.map(t=>t[s])
 return all.slice().sort((a,b)=>a.n-b.n).map(f=>{
  const n=f.n,ban=j.exclusions[s].some(x=>x.number===n)
  const rank=order.findIndex(x=>x.n===n)+1||null
  const big=outer.includes(n),mid=pool.includes(n),comp=compound.includes(n)
  const slots=j.review.panel.map((path,i)=>path[3][s].includes(n)?'ABC'[i]:'').join('')
  check(ban===(rank===null)&&big===(!ban&&rank<=outer.length))
  check(!ban||(!big&&!mid&&!comp&&!slots))
  const bigWhy=whyBig(f,all,order,outer.length,rank,ban)
  let midWhy='未进主大底，不参与主精选。',compWhy='未进主精选，不参与主复式。'
  if(primary){
   if(big)midWhy=whyStart(n,trail.tm)+whyReview(n,trail.sub,trail.tc.some(t=>t.order[0].n===n))
   if(mid)compWhy=whyStart(n,trail.tc)+whyReview(n,trail.main,false)
  }else{
   if(big)midWhy=(mid?'入选。':'未入。')+compareSeat(f,order,pool.length,rank)
   if(mid)compWhy=(comp?'入选。':'未入。')+compareSeat(f,order,compound.length,rank)
  }
  return {n,ten:f.ten,twenty:2*f.ten-f.change,thirty:f.thirty,miss:f.miss,score:f.score,
    rank,ban,big,mid,comp,slots,scoreWhy:whyScore(f,all,j,s),bigWhy,midWhy,compWhy,
    slotWhy:whySingles(j,run,s,n,slots,ban)}
 })
}
export function reasons61(rows,g,record){
 if(![RULE54,RULE56].includes(record?.joint?.rule))return failure('未取得可复核的主方案，暂不显示逐号原因。')
 try{
  const {past,j,p,run}=original(rows,g,record)
  const trail=replay(past,g,j,p)
  const main=explainPart('main',j,p,run,trail),extra=explainPart('extra',j,p,run,trail)
  const intro='两区各先排除近 30 期出现最少的 1 个号。按频次和增减排名打分，再加图形分，分别取前 23 和前 6。主区精选结合分区、奇偶和五项形态，副区取前 4。'+
    (j.lab56?.meta.replace?'单式 A 从补位精选选出。':'单式 A 从主复式选出。')+'B、C 使用各自的筛选规则。'
  const method=[
   '近 30 期频次排名权重 55%，近 10 期相对此前 10 期的次数变化排名权重 45%。基础分 = 1 − [0.55 ×（频次名次 − 1）+ 0.45 ×（增减名次 − 1）] ÷（本区号码总数 − 1）。每类有效短期图形再加半个名次的分值，最多计 4 类。分数可以大于 1，只用于排序。',
   '主区先参考近 30 期三区占比及奇数占比，逐位挑出 15 码，再从中初选复式。精选复核时先保留初选复式成员，最多换 1 个号。复式复核最多换 2 次。损失越小，表示整组越符合当前规则，未穷举所有可能组合。',
   '复核综合奇偶、大小、和值、跨度、三区分布、平均分、长跨度图形和通过筛查的组合。'+
    (trail.active.length?'本次使用了上一期到下一期的转移统计，涉及'+trail.active.join('、')+'。':'本次五项均按理论分布评估，历史转移统计未达到启用条件。')+
    (j.retention.signal.groups.length?'有 '+j.retention.signal.groups.length+' 项组合线索通过筛查。':'本次没有通过筛查的组合加分。')
  ]
  return {ok:true,error:'',base:past[0].issue,main,extra,intro,method}
 }catch{return failure('基期、历史数据或原方案未能逐项核对，请同步后重试。')}
}

import {escapeHTML as esc,numsText} from './core.js?v=18.0'
import {drawDeadline} from './issue-context.js'
import {diagnose51,RULE51} from './retain51.js'
import {valid47,key47} from './combo47.js?v=18.48'
import {shapeLabels,encode,binLabel,choose,fair48} from './dist48.js'
import {stats51} from './metrics51.js'

const parts=['main','extra'],labels=['大底','15 码','复式','单式']
const fmt=a=>a.length?numsText(a):'—'
const pct=p=>(p*100).toFixed(2)+'%'
const area=g=>g==='ssq'?['红球','蓝球']:['前区','后区']
const pair=t=>'<b class="main51">'+fmt(t.main)+'</b> <b class="extra51">+ '+fmt(t.extra)+'</b>'
const hits=h=>h.main+'+'+h.extra
const num=(g,id)=>g==='dlt'?String(id).slice(-5):String(id)
const table=(heads,items)=>'<div class="scroll51"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+items.map(row=>'<tr>'+row.map(h=>'<td>'+h+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const fold=(title,body,open=false)=>'<details'+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>'
const note=t=>'<p>'+t+'</p>'
const section=(title,html)=>'<section><h2>'+title+'</h2>'+html+'</section>'
const combo=(g,a,b)=>{const m=g==='ssq'?6:5;return [choose(a,m)/choose(m===6?33:35,m),choose(b,7-m)/choose(m===6?16:12,7-m)]}
function eligible(g,d,chain){
 const k=g==='ssq'?6:5
 return valid47(d,g,k,7-k)&&chain?.length===4&&chain.every((p,i)=>valid47(p,g,[23,15,k+2,k][i],[6,4,8-k,7-k][i]))
}
export function real51(g,rows,log,mode=null){
 const out=[],seen=new Set(),ix=new Map(rows.map((d,i)=>[d.issue,i]))
 for(const r of log?.records||[]){
  if(r.game!==g||r.status!=='settled')continue
  const personal=mode&&r.columnSourceByMode?.[mode]&&Array.isArray(r.stagesByMode?.[mode])
  if(mode?!personal:!r.joint?.stages)continue
  const d=r.actual,i=ix.get(d?.issue)
  const j=mode?{stages:[r.columnSourceByMode[mode],...r.stagesByMode[mode]]}:r.joint
  if(i==null||rows[i+1]?.issue!==r.baseIssue||d.date!==r.targetDate||rows[i].date!==d.date||seen.has(d.issue))continue
  if(!(Date.parse(r.createdAt)<drawDeadline(g,d.date))||!eligible(g,d,j.stages)||key47(rows[i])!==key47(d))continue
  seen.add(d.issue)
  out.push({id:r.id,d,base:r.baseIssue,j,trace:diagnose51(j.stages,d,j.exclusions)})
 }
 return out.sort((a,b)=>b.d.issue.localeCompare(a.d.issue))
}
function dropText(h,g){
 const a=area(g)
 return parts.map((k,i)=>h.lost[k].length?a[i]+' '+fmt(h.lost[k]):'').filter(Boolean).join('，')||'无'
}
export function short51(g,r){
 if(!r)return ''
 const {trace,d}=r
 return '<strong>第 '+esc(num(g,d.issue))+' 期 · 开奖前已锁定</strong><div class="steps51">'+trace.map((q,i)=>'<div><small>'+labels[i]+'</small><b>'+hits(q)+'</b></div>').join('')+'</div>'+
 '<p>'+(trace[0].full?'大底已收齐两区':'大底漏了'+dropText(trace[0],g))+'。'+(dropText(trace[1],g)==='无'?'缩至 15 码时没有再漏号。':'缩至 15 码又漏了'+dropText(trace[1],g)+'。')+'</p>'
}
export function reason51(j,i,part,n,run){
 if(!run)return '<p>当前历史与锁定版本未能复现。仅展示记录中的号码。</p>'
 const p=run.plans[['analyst','veteran','trend'][i]],main=part==='main'
 const list=main?p.ranked:p.rear,rank=list.findIndex(x=>x.n===n)
 const out=p.exclusions[part].find(x=>x.number===n)
 if(out)return note('正式排除。近 30 期出现 '+out.frequency+' 次，按低频排序首位，同频取较小号码。')
 const f=list[rank];if(!f)return note('没有对应的入围顺位。')
 const q=p.stages.findIndex(s=>!s[part].includes(n))
 const row=note('近 30 期 '+f.thirty+' 次，近 10 期 '+f.ten+' 次，前 10 期 '+(f.ten-f.change)+' 次，连续遗漏 '+f.miss+' 期。排除后第 '+(rank+1)+' 位。')
 const levels=note(p.stages.map((s,k)=>labels[k]+(s[part].includes(n)?' ✓':' ×')).join('　'))
 if(!main||q===0)return levels+row+note(q<0?'按顺位保留到单式。':'在'+labels[q]+'阶段超出 '+p.stages[q][part].length+' 个名额。')
 const t=j.retention.notes[i]
 const delta=q>0?[null,t.mid,t.comp,t.single][q].margin?.[n]:null
 return levels+row+note('主区综合比较奇偶、大小、和值、跨度和分区的整体匹配度，并参考频次与走势。'+
 (p.gold.includes(n)?'此号符合本人的分区保护条件。':'')+(q<0?'保留至单式。':'在'+labels[q]+'阶段落选。')+(delta==null?'':'已评估的含此号方案与入选方案相差 '+delta.toFixed(5)+' 分。')+'规则分差不能换算为命中概率。')
}
export function shapes51(g,j){
 const z=j.retention
 if(!z)return ''
 const a=encode(j.stages[3].main,g),fair=fair48(g)
 const body=table(['形态','上期','评分基准','A 单式','转移'],z.dims.map((d,i)=>{
  const q=fair[i].map((p,t)=>d.active?(d.counts[t]+100*p)/(100+d.n):p)
  const v=q.indexOf(Math.max(...q))
  return [shapeLabels[i],binLabel(g,i,d.from),binLabel(g,i,v)+' · '+pct(q[v]),binLabel(g,i,a[i]),d.active?'启用':'仅理论']
 }))
 return body+note('这是旧规则的评分基准。仅理论时显示固定的组合分布峰值。上期相同的历史频率请看新版五层页。单项峰值独立展示，不把五个峰值拼成硬条件。大小以 '+(g==='ssq'?'17':'18')+' 起为大，比例按大比小、奇比偶表示。转移未通过历史检验时采用等可能组合分布。')+
 (j.lab56?note('A 主复式沿用原主线。单式可由另一组大底和精选补位，独立计算命中，不将两池合并计分。'):j.lab54?note('A 取消锁胆，B 大底和精选分组取号，C 只对精选采用分组。复式考察所有子组合的形态分布，三组都允许重号。'):j.lab52?note((j.lab52.which==='A'?'A 使用原规则。':'A 已通过前瞻检验，采用联合改法。')+'B 只调整大底。C 在每层先保留主区顺位靠前的号码，余下两席按五项形态、排序和走势共同选择。副区从大底内按原排序、近 30 期和近 10 期的名次之和筛选。'):note('A 在 15 码阶段保留初选小池，再按五项形态、排序和走势选出复式，取消跨期强制换号。B、C 各按本人候选取舍。蓝球或后区单独按排名缩小，三人可以使用相同号码。'))
}
function detail51(g,x,live=false,open=false){
 const {d,j,trace}=x
 const title='<span>'+esc(num(g,d.issue))+' 期</span><b>'+trace.map(hits).join('　→　')+'</b>'
 const rows=trace.map((h,i)=>[labels[i],hits(h),dropText(h,g),pair(h.hit)])
 let where=''
 for(const [i,k]of parts.entries()){
  const list=i?j.rearEvidence:j.evidence
  for(const n of trace[0].lost[k]){
   const rank=list?.findIndex(v=>v[0]===n)
   const why=trace[0].killed[k].includes(n)?'被正式排除':rank>=0?'原始顺位第 '+(rank+1)+' 位':'原档无逐球顺位'
   where+=note(area(g)[i]+' '+fmt([n])+'　'+why)
  }
 }
 const returned=trace.map((h,i)=>h.returned.main.length+h.returned.extra.length?note(labels[i]+' 从上游分支重新纳入 '+pair(h.returned)):'').join('')
 const more=j.stages.map((t,i)=>note(labels[i]+'　'+pair(t))).join('')
 const dates=esc(d.date)+' · 基准 '+esc(num(g,x.base))+' · '+(live?'锁定 '+esc(x.id):j.lab54?'V18.54 历史模拟':j.lab52?'V18.52 历史模拟':'V18.51 历史模拟')
 const shadow=j.retention?.shadow
 return fold(title,note(dates)+(j.lab56?.meta.replace?note('最后一列为独立补位单式，前三级仅显示主线路径。'):'')+note('实际开奖　'+pair(d))+table(['阶段','命中','本层新漏','留下的开奖号'],rows)+where+returned+
 fold('逐层号码与形态',more+shapes51(g,j))+(shadow?note('独立对照大底命中 '+hits(diagnose51([shadow],d)[0])+'，不写入主方案。'):'')+
 (live?'<a href="./selection.html?game='+g+'&amp;date='+esc(d.date)+'">查看当期选号过程 ›</a>':''),open)
}
function perf51(g,s){
 const [m,e]=area(g),a=s.fresh,N=s.n
 const [p,q]=combo(g,23,6)
 const k=g==='ssq'?6:5
 const transitions=[[23,6],[15,4],[k+2,8-k],[k,7-k]].map(([u,v],i)=>{
  const [c,d]=combo(g,u,v),[c0,d0]=combo(g,...([[23,6],[15,4],[k+2,8-k]][i-1]||[23,6]))
  const count=i?a[i-1].cover[2]:N
  return [labels[i],count?a[i].cover[2]+' / '+count:'无样本',count?pct(a[i].cover[2]/count):'—',pct(c*d/(i?c0*d0:1))]
 })
 const rate=table(['收齐两区','保留期数','回放','随机基准'],transitions)
 const stage=table(['阶段',m+'全中',e+'全中','两区全中','保住上层全中'],a.map((x,i)=>[labels[i],...x.cover,i?(a[i-1].cover[2]?pct(x.cover[2]/a[i-1].cover[2]):'无样本'):'—']))
 const separate=table(['环节',m+'保留',e+'保留','两区全中保留'],a.slice(1).map((x,i)=>[labels[i]+' → '+labels[i+1],...x.cover.map((v,j)=>a[i].cover[j]?v+' / '+a[i].cover[j]+' · '+pct(v/a[i].cover[j]):'无样本')]))
 const b=table(['大底口径','回放比例','随机基准'],[m+'全中',e+'全中','同时全中'].map((v,i)=>[v,pct(a[0].cover[i]/N),pct([p,q,p*q][i])]))
 const losses=table(['丢失位置',m+'个数',e+'个数'],[['大底前 · 误杀',s.mainOut[1],s.extraOut[1]],['大底前 · 其他落选',s.mainOut[2],s.extraOut[2]],...labels.slice(1).map((t,i)=>['缩至'+t,s.mainDropped[i],s.extraDropped[i]])])
 return note('第 '+num(g,s.start)+' 至 '+num(g,s.end)+' 期，共 '+N+' 期。主线从大底到 A 单式逐层取子集。')+stage+note('每列统计期数。两区全中要求同一期、同一组内主区和副区同时收齐。')+b+note('同样大小的池，按公平独立、不放回抽取计算。两区组合数之比相乘即同步全中的基准。')+fold('缩小号码池后，原本全中的期数还能保住多少',rate+note('大底以全部目标期作分母。之后每层以上层同时收齐两区的期数作分母。随机基准按新旧两层覆盖的完整组合数之比计算。')+separate+note('即使大底已收齐，随机缩至 15+4 时，能保留整组的概率也只有 '+transitions[1][3]+'。缩小候选范围会自然丢失号码。'))+losses+note('丢失位置按号码个数统计。每个开奖号只在首次被排除时记一次。')
}
function alternatives51(g,a,b){
 const names={rank:'现用顺位',noKill:'不作排除',zones:'三区均衡',mixed:'低频补位',hot:'30 期频次',recent:'10 期频次',gap:'长遗漏',pair:'后区配对'}
 return parts.map((k,i)=>'<h3>仅换'+area(g)[i]+'排序</h3>'+table(['方法','本区全中','两区全中','末段两区全中'],Object.entries(a[k]).map(([key,v])=>[names[key],v[0][0],v[1][0],b[k][key][1][0]]))).join('')+
 note('每次只换一个区，另一边固定。保留相同名额，末段为历史最后 '+b.n+' 期。长遗漏按开奖间隔排序。后区配对在合规的 6 码中同时考虑排名与近 30 期的共现次数。所有替代规则都属于探索。')+
 '<h3>同一大底下的缩水对照</h3>'+table(['规则','15 码全中','复式全中','单式全中'],[['V18.49','old'],['V18.51','fresh'],['放开初选保护','free'],['移除五项约束','without'],['仅综合排名','naive']].map(([name,k])=>[name,...a[k].slice(1).map(m=>m.cover[2])]))+
 note('放开初选保护时，15 码不再保留原始复式候选。移除五项约束时同步移除形态初始化，保留排序、走势和分区保护号。V18.49 的单式从 15 码分出，旧单式按独立命中统计。')+
 '<h3>三注单式合计</h3>'+table(['版本','主号命中个数','副区全中注数','整注全中'],[['18.49',a.p49],['18.51',a.p51]].map(([v,p])=>[v,p[0],p[2],p[3]]))+
 note('三注逐注计，同号可能重复。去掉强制换号后，复式加三单平均覆盖 '+a.unique.toFixed(2)+' 个不同整注，旧版为 '+(g==='ssq'?59:66)+' 个。重复整注不会增加覆盖。')+
 note('A 单式的'+area(g)[1]+'全中期数从 '+a.old[3].cover[1]+' 变为 '+a.fresh[3].cover[1]+'。三位研究员的单式都从自己的复式里取号，不能据此推断更容易中头奖。')
}
export const personals51=(g,rows,log)=>['analyst','veteran','trend'].map(mode=>real51(g,rows,log,mode))
function personal51(g,groups){
 if(!groups?.some(x=>x.length))return ''
 const n=g==='ssq'?6:5,[m,e]=area(g)
 const brief=groups.map((rows,i)=>[['A 数据','B 经验','C 走势'][i],rows.length,rows.filter(r=>r.trace[0].main===n).length,rows.filter(r=>r.trace[0].extra===7-n).length,rows.filter(r=>r.trace[0].full).length])
 const ids=[...new Set(groups.flat().map(r=>r.d.issue))].sort().reverse()
 const byIssue=ids.map(id=>[esc(num(g,id)),...groups.map(rows=>{
   const row=rows.find(r=>r.d.issue===id)
   return row?row.trace.map(hits).join(' → '):'—'
 })])
 return fold('三位研究员各自的大底命中',note('按个人方案单独核对。早期有些期次只保存了个人方案。三人的号码池可能重叠，不能把他们的命中拼成一注。')+table(['人员','期数',m+'全中',e+'全中','两区全中'],brief)+note('下表每格按大底、15 码、复式、单式排列。可左右滑动查看。')+table(['期号','A 数据','B 经验','C 走势'],byIssue))
}
export function report51(g,real,simulation,latest,personal){
 const s=g==='ssq',k=s?6:5,[m,e]=area(g),a=stats51[g].all,tail=stats51[g].tail
 const both=real.filter(r=>r.trace[0].full).length
 const published=real.filter(r=>r.j.retention?.shadow&&r.j.rule===RULE51)
 const entry=simulation.filter(x=>eligible(g,x.d,x.j?.stages)).map(r=>({...r,trace:diagnose51(r.j.stages,r.d,r.j.exclusions)}))
 const good=entry[0]?.d?.issue===latest
 const intro=real.length?short51(g,real[0])+note('可核对的 '+real.length+' 期联合或主方案中，大底收齐'+m+' '+real.filter(r=>r.trace[0].main===k).length+' 期，收齐'+e+' '+real.filter(r=>r.trace[0].extra===7-k).length+' 期，两区同时收齐 '+both+' 期。'):note('没有可核对的公开联合方案。')
 const trial=published.length?note('已结算 '+published.length+' 期。大底两区同时全中，原方案 '+published.filter(x=>x.trace[0].full).length+' 期，对照 '+published.filter(x=>diagnose51([x.j.retention.shadow],x.d)[0].full).length+' 期。'):note('尚无 V18.51 提前锁定并结算的记录。')
 return section('最近一期公开复盘',intro+personal51(g,personal))+section('开奖前公开记录',note('仅纳入开奖前保存、基准和实际开奖均可核验的四层联合或主方案。缺失的期数不补算。点期号看每层漏掉的具体号码。')+real.map((r,i)=>detail51(g,r,true,i===0)).join(''))+
 section('V18.51 基线回放',perf51(g,a)+note('开头 60 期只作起始资料。每期只读取目标之前的历史，统计截止到第 '+num(g,a.end)+' 期。历史回放没有证明下一期命中率提高。')+fold('不同大底与缩水方法的对照',alternatives51(g,a,tail)))+
 section('V18.51 早期大底对照',note(s?'双色球另存一套三区均衡的 23 码大底，蓝球不变。只记录今后同一期的对照结果。':'大乐透另存一套近 30 期出现次数靠前的后区 6 码，前区不变。两个后区号码同时在池内才算收齐。')+note(s?'同一批 3,482 期回放中，红球全中从 328 期变为 362 期，两区全中从 131 期变为 146 期。':'同一批 2,903 期回放中，后区全中从 622 期变为 671 期，两区全中从 78 期变为 88 期。')+trial+note('对照方法来自多种历史方案的筛选。结果可能受偶然波动影响，需要用今后未参与筛选的开奖继续验证。'))+
 section('最近 30 期模拟',good?note('按每期当时可用的数据复算，未引入事后对照。与公开战绩分开。')+entry.map(x=>detail51(g,x)).join(''):note('逐期模拟尚未同步到最新开奖，暂缓展示。'))
}

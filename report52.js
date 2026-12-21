import {reason51} from './audit51.js'
import {RULE52,gate52,fair52,tally52} from './gate52.js'
import {metrics52} from './metrics52.js'
import {escapeHTML as esc,numsText} from './core.js?v=18.0'
const stages=['大底','15 码','复式','单式']
const keys=['A','O','S','F','H']
const labels={A:'原规则',O:'只改大底',S:'只改缩水',F:'两处都改',H:'保原复式',B0:'原 B',B:'新 B',C0:'原 C',C:'新 C'}
const partNames=g=>g==='ssq'?['红球','蓝球']:['前区','后区']
const table=(h,r)=>'<div class="scroll51"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+r.map(a=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const p=x=>'<p>'+x+'</p>'
const fold=(a,b)=>'<details><summary>'+a+'</summary>'+b+'</details>'
const sec=(a,b)=>'<section><h2>'+a+'</h2>'+b+'</section>'
const ticket=t=>'<b class="main51">'+numsText(t.main)+'</b> <b class="extra51">+ '+numsText(t.extra)+'</b>'
const fmt=x=>(100*x).toFixed(2)+'%'
const signal=v=>v>1000?'> 1000':v<.01?'＜0.01':v.toFixed(2)
const issue=(g,d)=>esc(String(d).slice(g==='dlt'?-5:-7))
export function reason52(j,i,part,n,run){
 if(!run)return p('当前历史与原档无法核对，暂不推断号码依据。')
 const info=j.lab52.info[i]
 if(!info)return reason51(j,i,part,n,run)
 const model=run.plans[['analyst','veteran','trend'][i]]
 const rank=part==='main'?model.ranked:model.rear
 const idx=rank.findIndex(f=>f.n===n)
 if(idx<0)return reason51(j,i,part,n,run)
 const f=rank[idx],drop=model.stages.findIndex(t=>!t[part].includes(n))
 const rows=p(model.stages.map((t,k)=>stages[k]+(t[part].includes(n)?' ✓':' ×')).join('　'))+
  p('近 30 期 '+f.thirty+' 次，近 10 期 '+f.ten+' 次，连续遗漏 '+f.miss+' 期。排除后原始顺位 '+(idx+1)+'。')
 const s=j.exclusions.game==='ssq'
 const first=part==='main'&&s?'三区各取 7 个位置，再按区内剩余的最高顺位给两个区各加一席。':
  part==='extra'&&!s?'按近 30 期出现次数选前 6 个，同频时小号优先。':'大底按本人综合顺位。'
 if(drop===0)return rows+p(first+'此号未入大底。')
 let reason=''
 if(info.legacy)reason='B 在新大底中按原规则继续筛选。主区综合五项形态、走势与顺位，副区在本池内比较原始顺位。'
 else if(part==='extra'){
  const d=info.rear.all.find(r=>r[0]===n)
  reason='原顺位 '+d[1]+'，近 30 期频次排第 '+d[2]+'，近 10 期排第 '+d[3]+'。三项名次和 '+d[4]+'，越小越靠前。在副区 6 码内排第 '+(1+info.rear.order.indexOf(n))+'。'
 }else{
  reason=info.tail.map((t,k)=>{
   if(t.core.includes(n))return stages[k+1]+'按本层顺位保留'
   if(t.tail.includes(n))return stages[k+1]+'通过五项形态与综合分比较入选'
   if(n in t.margin)return stages[k+1]+'在 '+t.n+' 组备选中落选，含此号的最优方案与入选方案分差 '+t.margin[n].toFixed(5)
   return ''
  }).filter(Boolean).join('。')+'。分差不代表命中概率。'
 }
 return rows+p(first)+p(reason)
}
function group(data,items=keys){
 return table(['规则','大底','15 码','复式','单式'],items.map(k=>[labels[k],...data.r[k].map(r=>r.wins[2])]))
}
function change(g,all,i){
 const x=all.r.A[i],y=all.r.F[i]
 return table(['收齐范围','旧','新','新救回','新丢失'],[...partNames(g),'两区'].map((s,k)=>[s,x.wins[k],y.wins[k],...y.pairs[k].slice(0,2)]))
}
export function inspect52(g,z){
 const {matched:x,d}=z
 const status=q=>q[1]===(g==='ssq'?'6+1':'5+2')
 const title=status(x.A)&&status(x.F)?'两套都保住':status(x.A)?'只有原规则保住':status(x.F)?'只有新规则保住':'两套均未保住'
 return fold(issue(g,d.issue)+' 期 · '+title,p(esc(d.date)+'　基准 '+issue(g,z.base))+p('实际开奖　'+ticket(d))+
  table(['方案',...stages],Object.keys(labels).map(k=>[labels[k],...x[k]]))+
  ['A','F'].map(k=>fold(labels[k]+'各层号码',z[k].map((t,i)=>p(stages[i]+'　'+ticket(t))).join(''))).join(''))
}
export function panel52(g,state,locks=[],data=metrics52[g]){
 const s=g==='ssq',v=data.all,a=v.r.A,f=v.r.F,n=v.n,u=data.flow.F
 const test=gate52(g,state),same=f[1].same
 const newPool=s?'红球按三区均衡分配 23 个名额。蓝球 6 码沿用综合顺位。':'前区 23 码沿用综合顺位。后区 6 码按近 30 期频次排序。'
 const first=sec('大底多收齐，能留到哪一层',p((s?'双色球':'大乐透')+' · 回放 '+n+' 期，截至 '+issue(g,v.until)+' 期。下表按同一期、同一方案两区同时收齐计数。')+group(v)+
  p('改大底后，新收齐 '+f[0].pairs[2][0]+' 期，同时丢失 '+f[0].pairs[2][1]+' 期。新收齐的这些期中，只换大底后有 '+data.flow.O[0]+' 期能保留到 15+4，同时改缩水后有 '+u[0]+' 期。')+
  p('原算法和联合改法都未在主复式收齐两区。单期公平开奖下，同样大小的复式覆盖 '+(s?'56':'63')+' 种整注。在各期独立且公平的假设下，即使连续观察这么多期，主复式一次都没有收齐的概率仍为 '+fmt((1-fair52(g,2))**n)+'。')+
  fold('每组具体改了什么',p('各组先排除每区近 30 期频次最低的一个号，同频取小号。只改大底时，'+newPool)+
  p('只改缩水时，大底保持原样。主区每层按顺位保留所需个数减二，最后两席枚举所有合规搭配，结合奇偶、大小、和值、跨度、分区及原排序和图形。副区在大底内按原名次、近 30 期和近 10 期频次名次之和取号，同分按原名次。')+
  p('两处都改时同时使用上述办法。保原复式组先保留原复式和单式，再把上游空位按新规则补足。这组可以检验只提高大底数字对最终结果有什么作用。')+
  p('最早 60 期只用于起算，每期只读取此前历史。已看过这批历史数据，前后分段用于检查方向变化，不能当作全新的独立验证。')))
 const stats=sec('换号救回了什么',change(g,v,0)+p('上表为大底。下表为 15+4。救回只算旧方案没有收齐、新方案收齐的期次，丢失反向计算。')+change(g,v,1)+
  p('两组大底同时收齐的 '+same[0]+' 期中，缩至 15+4 时原规则保住 '+same[1]+' 期，两处都改后保住 '+same[2]+' 期。')+
  fold('核对 15+4 至少一套全中的每一期',p('下列为两组中至少一组在 15+4 收齐的所有期次，展开可查各层号码。')+data.ex.map(z=>inspect52(g,z)).join(''))+
  fold('按时间检查稳定性',['first','last','third','recent'].map((key,i)=>p(['前半段','后半段','最后三分之一','最近 30 期'][i]+' · '+issue(g,data[key].from)+' 至 '+issue(g,data[key].until))+group(data[key])).join('')+p('后两个窗口与后半段有重叠，不能相加。'))+
  fold('与相同大小随机池比较',table(['阶段','随机','原规则','联合改法'],[0,1].map(i=>[stages[i],fmt(fair52(g,i)),fmt(a[i].wins[2]/n),fmt(f[i].wins[2]/n)]))+
  p('同规模随机池两区全中率等于两区组合覆盖率之积。条件在大底收齐后，再随机缩至 15+4 的保留概率为 '+fmt(fair52(g,1)/fair52(g,0))+'。')+
  p('联合改法与原规则逐期配对。对一胜一负的期次做双侧精确二项检验，大底 p = '+f[0].pairs[2][2].toFixed(3)+'，15 码 p = '+f[1].pairs[2][2].toFixed(3)+'。多次探索后仍没有可靠的提升证据。')))
 const person=sec('实际采用哪套方案',p('A 主方案按后面的验证条件决定是否替换。B 在本人的排序上只改大底。C 在本人的排序上同时改大底和缩水。B、C 属于研究性单式，允许与主复式重合。')+
  table(['三人中至少一人','大底','15 码','复式','单式'],[['原三人',...data.panel.baseline],['调整后',...data.panel.live]])+
  p('每期要求一个人的同一组内两区全中，三人不能拼号。B、C 的个人复式仅供分析，首页只展示 A 主复式。新三人的 15 码全中少了 '+(data.panel.baseline[1]-data.panel.live[1])+' 期。')+
  fold('逐位核对研究员',group(v,['A','B0','B','C0','C'])+p('这一段以 A 沿用基线进行模拟。原三人和调整后每期平均覆盖 '+data.uniq[0].toFixed(2)+' 和 '+data.uniq[1].toFixed(2)+' 种完整整注。复制去重版不改任何号码，仅删除已包含的整注。')))
 const forecast=sec('开奖前锁定的检验',p('V18.52 已结算 '+state.n+' 期。'+(test.pass?'下一次新锁定可切换 A 主方案。':'下次新锁定的 A 继续使用原规则。')+'历史模拟不进入这个计数。')+
  table(['阶段','原规则','联合改法','新救回','新丢失'],state.levels.map((r,i)=>[stages[i],...r]))+
  fold('什么时候允许切换',p('只检验固定的联合改法。大底和 15+4 两区全中都必须多于原规则，复式与单式全中期数不能更少。大底与 15+4 各自还要同时通过相对原规则和随机基准的连续检验。任一不满足即用原规则，已锁定的号码不改动。')+
  table(['累计证据值','对原规则','对随机'],test.tests.map((t,i)=>[stages[i],signal(t.prior),signal(t.random)]))+
  p('四项证据值都从 1 开始。每项需至少 40。对原规则仅在双方结果不同时计算，胜率备选为 0.6、0.75、0.9。对随机基准比较 1.25、2、4 倍的收齐率。各自以三组似然比的平均值作为证据值。40 是两彩合计控制误报的保守阈值，不是中奖概率。'))+
  locks.filter(r=>r.j.rule===RULE52&&r.d.issue>'2026145').map(r=>{
   const q=r.j.lab52.plans
   const matched=Object.fromEntries(Object.entries(tally52(r.d,q)).map(([k,m])=>[k,m.map(x=>x.join('+'))]))
   return inspect52(g,{...r,...q,matched})
  }).join(''))
 return first+stats+person+forecast
}

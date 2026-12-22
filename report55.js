import {verifyAny56,RULE56,verify56} from './live56.js'
import {keys55,tests55,titles55 as names,fields55,withJoint55,verify55,input55,triple55,evidence55} from './near55.js'
import {stats55} from './stats55.js'
import {decide54,verify54,RULE54} from './live54.js'
import {drawDeadline,issueContext,nextRegularDate} from './issue-context.js'
import {compact52,tally52} from './gate52.js'
import {valid47,consecutive47} from './combo47.js?v=18.48'
const ok=(x,msg)=>{if(!x)throw Error(msg)}
const no=n=>String(n).padStart(2,'0')
const ns=q=>q.map(no).join(' ')||'无'
const asIssue=(g,x)=>g==='dlt'&&String(x).length===7?String(x).slice(2):x
const levels=['大底','精选','复式','单式']
const pretty=t=>'<span class="red">'+ns(t.main)+'</span> <span class="blue">+ '+ns(t.extra)+'</span>'
const fold=(t,b)=>'<details><summary>'+t+'</summary>'+b+'</details>'
const p=(t,c='')=>'<p class="'+c+'">'+t+'</p>'
const note=t=>p(t,'note')
const call=t=>p(t,'call')
const warn=t=>p(t,'caution')
const table=(head,rows,hi=-1)=>'<div class="scroll"><table><thead><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map((q,i)=>'<tr'+(i===hi?' class="hi"':'')+'>'+q.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const box=(id,tag,title,body)=>'<section id="'+id+'"><div class="kicker">'+tag+'</div><h2>'+title+'</h2>'+body+'</section>'
const pct=(x,d)=>d?(100*x/d).toFixed(2)+'%':'—'
const stage=(q,s,n)=>['未进大底',...levels][q.filter(t=>t[s].includes(n)).length]
const labels=(g,s)=>g==='ssq'?(s==='main'?'红球':'蓝球'):(s==='main'?'前区':'后区')
const arrow=q=>[q.first,q.via,q.last].map(no).join(' → ')
const shape=q=>(q.type[0]==='l'?'斜连':'折返')+' · 步长 '+q.type[1]
const hits=(d,t)=>fields55.map(s=>t[s].filter(n=>d[s].includes(n)).length).join('+')
const chips=(q,y)=>q.length?'<div class="chips">'+q.map(n=>y.includes(n)?'<b>'+no(n)+'</b>':'<span>'+no(n)+'</span>').join(' ')+'</div>':note('没有符合条件的候选号。')
function trajectory(q){
 const data=[q.first,q.via,q.last],bottom=Math.min(...data),top=Math.max(...data)
 const coords=data.map((n,i)=>[21+54*i,60-39*(n-bottom)/(top-bottom)])
 return '<div><svg role="img" aria-label="'+arrow(q)+'" viewBox="0 0 150 82"><polyline fill="none" stroke="#70ac9a" stroke-width="2.4" points="'+coords.map(t=>t.join(',')).join(' ')+'"/>'+coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="15" fill="'+(i===2?'#b64232':'#146352')+'"/><text x="'+x+'" y="'+(y+4)+'" fill="white" text-anchor="middle" font-weight="650" font-size="13">'+no(data[i])+'</text>').join('')+'</svg><small>'+shape(q)+'</small></div>'
}
function trio(g,rows,older){
 const spans=rows[0].issue.slice(-3)+'–'+rows[2].issue.slice(-3)
 const list=rows.map(t=>'<div class="line"><small>'+t.issue.slice(-3)+'</small><div>'+pretty(t)+'</div></div>').join('')
 const body=fields55.map(s=>{
  const x=triple55(rows,g,s),a=labels(g,s)
  return '<div class="mini"><b>'+a+'　圈出 '+x.pick.length+' 个</b><strong>中 '+x.correct.length+' 个</strong></div>'+chips(x.pick,x.correct)+(x.success.length?'<div class="paths">'+x.success.map(trajectory).join('')+'</div>':'')+(x.paths.length?fold('核对全部 '+x.paths.length+' 条路径',table(['前两期 → 第三期','图形','结果'],x.paths.map(t=>[arrow(t),shape(t),x.correct.includes(t.last)?'中':'漏']))):'')
 }).join('')
 return '<article><h3>'+(older?'前一组':'最近一组')+'　'+spans+' 期</h3>'+list+body+'</article>'
}
function reviewSources55(g,h){
 if(h.length<61)return ''
 const [d,...past]=h,book=input55(past,g),seen=[],miss=[]
 const rows=fields55.map(s=>{
  const z=evidence55(past,g,s,book,false).lists
  const raw=z.O,find=x=>d[s].filter(x),inG=n=>z.G.includes(n),inF=n=>z.F.includes(n)
  seen.push(raw.length);miss.push(d[s].filter(n=>!raw.includes(n)))
  return [find(n=>inG(n)&&!inF(n)),find(n=>inF(n)&&!inG(n)),find(n=>inG(n)&&inF(n)),miss[miss.length-1],raw,z.C]
 })
 const size=seen.join('＋'),hit=miss.map((t,i)=>d[fields55[i]].length-t.length).join('＋')
 return '<h3>最近一期，两个条件各找回了谁？</h3>'+
  table(['开奖命中来源',...fields55.map(s=>labels(g,s))],['仅图形','仅跨期频次','两项都满足','两项都未找到'].map((x,i)=>[x,...rows.map(r=>ns(r[i]))]))+
  call('合并两边的候选，共 '+size+'，开奖覆盖 '+hit+'。')+
  note('按 '+asIssue(g,past[0].issue)+' 期及之前的开奖回放。这里还没应用排除和缩水，号码池的命中不能计入原单。')+
  fold('核对合并、交集及遗漏',fields55.map((s,i)=>'<h4>'+labels(g,s)+' · 合并</h4>'+chips(rows[i][4],d[s])+'<h4>两项都满足</h4>'+chips(rows[i][5],d[s])).join(''))
}
function mergedHistory55(g,u){
 const r=u.merged,a=r.sizes.map(t=>(t/u.n).toFixed(2)).join('＋')
 return '<h3>只要满足一项就保留，能拿全吗？</h3>'+
  p('在排除和缩水之前，直接合并图形与跨期频次。平均圈出 '+a+' 个号码。')+
  table(['样本段','两区全中期数','同规模随机期望'],[['全部',r.hit,r.expected.toFixed(2)],...r.split.map(([x,y],i)=>[['前段','中段','后段'][i],x,y.toFixed(2)])],0)+
  fold('查看全中期号和比较方法',p(r.dates.map(x=>asIssue(g,x)).join('、')||'没有全中期次')+note('每期按合并后的主、副区号码数，分别计算同规模随机池包含全部开奖号码的概率，两区相乘再跨期相加。期望可以是小数。'))+
  note('这个比较是复盘 2026146 期后增加的探索。上表的“任一条件”则把相同想法带回固定大小的四层方案，每层每区最多换一号。')
}
export function compare55(g,h){
 ok(h.length>=6&&consecutive47(h.slice(0,6).reverse(),g),'近六期开奖有缺失')
 const u=h.slice(3,6).reverse(),v=h.slice(0,3).reverse()
 return box(g+'trip','01　/　'+(g==='ssq'?'双色球':'大乐透')+'　·　截至 '+asIssue(g,h[0].issue)+' 期','往前移三期，图形还成立吗？',
 p('只用每组前两期预测第三期。相差 1 或 2 的点，只能按同一步长继续斜走或原路折返。不同路径指向同一个号只算一次。')+
 table(['组别','前两期 → 验证期',...fields55.map(s=>labels(g,s)+'中 / 圈')],[u,v].map((a,i)=>[i?'最近':'更早',a[0].issue.slice(-3)+'、'+a[1].issue.slice(-3)+' → '+a[2].issue.slice(-3),...fields55.map(s=>{const t=triple55(a,g,s);return t.pick.length?t.correct.length+' / '+t.pick.length:'无候选'})]))+
 note('表中分子是命中数，分母是去重后的候选数。下方深绿色为命中的候选。')+trio(g,u,true)+trio(g,v,false)+reviewSources55(g,h))
}
function tiers(x,d){
 return x.map((q,i)=>{
  let loss=''
  if(d){
   const prev=i?x[i-1]:d
   const v=fields55.map((s,j)=>{const a=d[s].filter(n=>prev[s].includes(n)&&!q[s].includes(n));return a.length?(j?'副区 ':'主区 ')+ns(a):''}).filter(Boolean)
   loss='<small>'+(v.length?((i?'此层漏掉 ':'未入大底 ')+v.join('，')):'无新增漏号')+'</small>'
  }
  return '<div class="numbers"><div><b>'+levels[i]+' '+q.main.length+'+'+q.extra.length+'</b>'+(d?'<strong>'+hits(d,q)+'</strong>':'')+'</div>'+pretty(q)+loss+'</div>'
 }).join('')
}
function why(g,s,z,n){
 const q=z.info[s].by[n],tags=q.p.map(a=>arrow(a)+'　'+shape(a)+(a.h?'，前组同形':'')+(a.l?'，正延续三期':''))
 const r=q.trace.map(([x,h,t,j,u])=>[no(x)+' → '+no(n),h+' / '+t,pct(h,t),j+' / '+u])
 return fold(labels(g,s)+' '+no(n)+'　'+(q.flags.C?'短图和频次均入选':q.flags.G?'有短图':q.flags.F?'频次入选':'两项均未入选'),
 p('近 10、20、30 期分别开出 '+q.freq.join('、')+' 次。')+(tags.length?tags.map(t=>note(t)).join(''):note('没有符合固定规则的短图。'))+
 table(['上期到下期','全历史','比例','近30次转移'],r)+
 note('分母为该前号出现且已有下期记录的次数，分子为随后开出 '+no(n)+' 的次数。同一期可含多个前号，不能把各行相加。')+
 p('后号历史频率 '+pct(q.baseline,1)+'。平滑后相对历史频率的平均差为 '+(q.edge*100).toFixed(3)+' 个百分点，排第 '+q.rank+'。')+
 table(['原方案','短图','频次','均满足','任一'],[['A','G','F','C','O'].map(k=>stage(z.plans[k],s,n))]))
}
function look(g,j,z,s){
 const a=z.info[s],b=j.exclusions[s].map(t=>t.number),list=k=>ns(a.lists[k].filter(n=>!b.includes(n)))
 const table0=table(['观测条件','通过排除后的号码'],[['仅按短图筛',list('G')],['仅按跨期频次筛',list('F')],['两项都满足',list('C')],['至少一项',list('O')],['再要求前组同形',list('R')],['两组同形＋频次',list('I')]],2)
 return '<h3>'+labels(g,s)+'</h3>'+table0+note('正式排除 '+ns(b)+'。仅供观察，未强制进大底。')+
 fold('逐号查 '+labels(g,s)+' 的图形和转移次数',a.by.slice(1).map(t=>why(g,s,z,t.n)).join(''))
}
function realLock(g,rec){
 if(!rec?.joint?.review?.panel)return note('未取得本期的公开锁定单。')
 const j=rec.joint,s=j.review.panel.map(q=>q[3]),t=j.stages[2],ss=g==='ssq'
 if(!valid47(t,g,ss?8:7,ss?2:3)||s.length!==3||!s.every(a=>valid47(a,g,ss?6:5,ss?1:2)))return warn('公开记录格式不符合当前四层标准。')
 const c=compact52(g,t,s)
 return fold('查看公开锁定的原单',p('主复式　'+pretty(t))+s.map((q,i)=>p('ABC'[i]+' 单式　'+pretty(q))).join('')+note('原档展开共 '+c.total+' 注，去重后 '+c.unique+' 种。以后复盘以此为准。'))
}
export function live55(g,h,log,health,now=new Date()){
 const c=issueContext(g,h,log,now),r=c.record
 const stop=()=>box(g+'next','02　/　开奖前核对','等待开奖同步',warn('开奖时间已过，或数据不完整。先同步最近开奖，本页暂不显示下期试算。'))
 if(!c.canRecommend||!c.targetIssue||h.length<60||health?.games?.[g]?.latestIssue>c.baseIssue||h[0].date>c.day||now.getTime()<drawDeadline(g,h[0].date)||c.targetDate!==nextRegularDate(g,h[0].date)||log.records.some(t=>t.game===g&&(t.baseIssue>c.baseIssue||t.actual?.issue>c.baseIssue))||log.records.filter(t=>t.game===g&&t.status==='pending'&&t.baseIssue===c.baseIssue).length>1)return stop()
 const run=r?.joint?.rule===RULE56?verify56(r,h)?.old:r?.joint?.rule===RULE54?verify54(r,h):decide54(h,g,{records:log.records})
 if(!run||r?.study55&&!verify55(r,h,false))return stop()
 const j=run.joint,z=withJoint55(h,g,j),plan=z.plans,tag=r?.study55?'随新方案存档':'独立试算'
 const cover=z.cover,ans=cover.via?('用「'+names[cover.via]+'」自然产生的 '+pretty(plan[cover.via][3])+' 替代重复的 A 单式，去重后可由 '+cover.before+' 种增至 '+cover.after+' 种。'):'本次没有符合条件的新整注，保留原样。'
 const content=p('基准 '+asIssue(g,c.baseIssue)+' 期，预计 '+c.targetDate+' 开奖。'+(r?.study55?'本期试验随主方案在开奖前存档。':r?'本期已有旧版锁定记录，以下模拟不改原单。':'没有提前锁定的新记录。'))+realLock(g,r)+
 fields55.map(s=>look(g,j,z,s)).join('')+
 note('频次筛选以历史上“前号出现后，下一期开出该后号”的比例为依据。只取综合差值为正且排在前 1/3 的后号，名额向上取整。前组指更早的三期。')+
 '<h3>试验怎样影响具体号码</h3>'+
 p('基准为 V18.54 的 A 方案。同一级别每区最多换一个号码，严格遵守排除和上层范围。下列方案互为对照，请勿相加。')+
 keys55.map(m=>fold(names[m]+'　'+(m==='A'?'基准':JSON.stringify(plan[m])===JSON.stringify(plan.A)?'与基准相同':'展开逐层变化'),(m!=='A'?p(z.changes[m].flatMap((q,i)=>fields55.filter(s=>q[s]).map(s=>levels[i]+labels(g,s)+' '+q[s].map(no).join(' → '))).join('，')||'没有换号。'):'')+tiers(plan[m]))).join('')+
 '<h3>同注数的完整组合覆盖</h3>'+p('基准模拟展开 '+cover.total+' 注，A 单式已含在主复式里。'+ans,'call')+note('仅在模拟里使用未被覆盖的新整注。实际原单单独核对。取消重复会减少重复中奖的倍数。')
 return box(g+'next','02　/　'+tag,'第 '+asIssue(g,c.targetIssue)+' 期 · 两种筛法对照',content)
}
export function history55(g){
 const u=stats55[g],a=u.plans,ss=g==='ssq'
 const limits=ss?'23＋6 → 15＋4 → 8＋2 → 6＋1':'23＋6 → 15＋4 → 7＋3 → 5＋2'
 const evals=fields55.map(s=>{
  const v=u.signals[s]
  return '<h3>'+labels(g,s)+'　·　单号基准 '+pct(v.G.base,1)+'</h3>'+table(['规则','命中 / 候选','开出率','校正 P'],tests55.map(k=>[names[k],v[k].hit+' / '+v[k].mark,pct(v[k].hit,v[k].mark),v[k].adj==null?'—':v[k].adj.toFixed(3)]))+
  fold('分三段检查'+labels(g,s)+'开出率',table(['规则','前段','中段','后段'],tests55.map(k=>[names[k],...v[k].split.map(([h,n])=>pct(h,n))])))
 }).join('')
 const special=ss?call('短图方案在 2022110 期把复式红球 11 换为 13，8＋2 覆盖了 6＋1，单式只中 4＋1。事后回放只有这 1 期，不是实际中奖记录。')+fold('复核第 2022110 期',p('开奖　09 13 15 18 20 28 ＋ 15')+p('基准　06 09 11 15 18 20 28 31 ＋ 01 15')+p('短图　06 09 13 15 18 20 28 31 ＋ 01 15')+note('输入到 2022109 期为止。此前红球 13 → 11，折返候选为 13。')):call('前区短图候选的历史开出率为 15.02%，公平基准为 14.29%。多重比较校正后证据不足。短图方案大底多中 3 期，精选少 1 期。')
 const detail=keys55.map(k=>[names[k],...a[k].slice(0,2).flatMap(t=>[t.add,t.loss])])
 const c=u.covers,delta=c.after-c.before
 return box(g+'test','03　/　固定历史样本　·　'+u.n+' 期','能让整组号码保到哪一层？',
 p(asIssue(g,u.start)+' 至 '+asIssue(g,u.end)+' 期，另用早期 60 期初始化。每层同时包含两个区全部开奖号码才计一次，表内单位为期。')+
 note(limits)+table(['模拟规则',...levels],keys55.map(k=>[names[k],...a[k].map(x=>x.all)]),0)+special+mergedHistory55(g,u)+
 fold('原本没有全中的期次，换回了多少',table(['相对原方案','大底增','大底失','精选增','精选失'],detail)+note('增为换号后新增，失为原全中而换号后未全中。'))+
 fold('按前、中、后三段核对',levels.slice(0,2).map((s,i)=>'<h4>'+s+'两区全中</h4>'+table(['规则','前段','中段','后段'],keys55.map(m=>[names[m],...a[m][i].split]))).join(''))+
 fold('分区全中与换号期数',levels.map((s,i)=>'<h4>'+s+'</h4>'+table(['规则','主区全中','副区全中','改动期数'],keys55.map(m=>[names[m],...a[m][i].bySide.map(z=>z[1]),a[m][i].changed]))).join(''))+
 '<h3>同注数下只处理已重复的整注</h3>'+p('在 '+delta+' 期可以保住已有组合并多覆盖一种整注。平均每期不同组合数从 '+(c.before/u.n).toFixed(2)+' 增至 '+(c.after/u.n).toFixed(2)+'，新增整注在这批开奖中全中 '+c.extra+' 期。')+
 note('只比较 V18.54 主复式和 A、B、C 三注单式。若 A 已被主复式覆盖，依次检查“前组同形＋频次”和“短图＋频次”独立产生的单式是否真的新增了组合。没有就不改。'))+
 box(g+'data','04　/　按候选次数统计','一种图形能筛出多少号码？',p('同一号码被多条路径圈中时，当期只计一次。分母是各期被圈出的候选次数合计。')+evals+
 (ss?warn('双色球红球已连续三期成形再追第四期，命中 749 / 4615，约 16.23%，低于 18.18%。本轮调整后仍偏低。看到结果后再试“不追第四期”，大底全中由基准 131 期变成 127 期，不据此剔除号码。'):'')+
 note('共检验 8 种信号 × 4 个区域。累计方差至少 25 的 '+stats55.checked+' 项一并做 Holm 校正，其余只作描述。追加的合并试验和更早的其他研究没有计入本轮校正，历史数据已反复使用，仍须未来检验。'))
}
function block(g,d,z,t){
 return fold(asIssue(g,d.issue)+' 期　'+t.A.map(a=>a.join('+')).join(' → '),p('开奖　'+pretty(d))+table(['两区命中',...levels],keys55.map(m=>[names[m],...t[m].map(a=>a.join('+'))]),0)+
 keys55.map(m=>fold(names[m]+'的四层号码',tiers(z[m],d))).join(''))
}
export function track55(g,rows,log,now=Date.now()){
 const all=log.records.filter(r=>r.game===g&&r.study55&&r.status==='settled')
 const view=all.slice().sort((a,b)=>b.targetDate.localeCompare(a.targetDate)).slice(0,30)
 const kept=view.filter(t=>all.filter(r=>r.targetDate===t.targetDate).length===1&&drawDeadline(g,t.targetDate)<now&&verify55(t,rows)&&verifyAny56(t,rows))
 return {kept,invalid:view.length-kept.length}
}
export function forward55(g,rows,log){
 const {kept,invalid}=track55(g,rows,log)
 const summary=kept.length?table(['两区全中',...levels],keys55.map(m=>[names[m],...levels.map((l,i)=>kept.filter(r=>r.hits55[m][i][0]+r.hits55[m][i][1]===7).length)])):''
 return box(g+'future','05　/　只记安装后新锁定的记录','已核对 '+kept.length+' 期',p('最近 30 份新版结算记录中有 '+invalid+' 份未通过核对。此前锁定的记录保留原样，不事后补填试验。')+summary+kept.map(r=>block(g,r.actual,r.study55.plans,r.hits55)).join(''))
}
export function replay55(g,d,j,past){
 const z=withJoint55(past,g,j,false)
 return block(g,d,z.plans,tally52(d,z.plans))
}
export function policy55(g){
 const ss=g==='ssq'
 return box(g+'method','07　/　如何计算','规则、频次和一等奖覆盖',fold('前后三期如何对照',
 p('两组三期互不重叠，每组只用前两期，在同一区逐对找相差 1 或 2 的号码。延续步长为斜连，原路返回为折返。越界作废，不隔期、不循环、不跳过没中的路径。重号和一般邻号在此不算图形。')+
 p('预测下一期时，短图来自最近两期。“三期延续”要求最近三个点已经走成同一条线或折返，并再延续一步。“前组同形”要求更早的三期里也出现同类型、同绝对步长，不要求同一号码或方向。“两组同形”要求同一条候选路径同时满足两项。'))+
 fold('如何统计上期开出 X，下一期开出 Y',
 p('只使用已有结果的相邻两期，逐个计算每一个 X 与 Y 的组合。设 X 有 n 次出现后接着已知开奖，其中 Y 出现 h 次。以 Y 的后期历史频率 p 为参照，差值为 (h − np) / (n + 60)。分母加 60 让小样本更接近总体。对上期同区所有 X 取平均，差值必须为正，且排名进入前 1/3，人数向上取整。近 30 次仅辅助观察。')+
 p('平均差和排名只帮助比较候选，没有把同期开奖中的几个前号当成独立证据。'))+
 fold('如何由信号生成四层试验',
 p('基准从 V18.54 主方案读取。其余每层每区最多换一个号。“短图＋频次”要求两项都满足，“任一条件”只需满足一项。换入必须已在上层并通过对应条件，换出不符合条件且原方案下一层没保留。按近 10、20、30 期频次的平均名次比较，换入最多落后 2 名。优先选名次改善最多的换法，主区单式同分时优先少改变五项形态，再按号码排序。')+
 p('每层都独立核对，前一步入选不会自动保送到下一层。“不追第四期”是看到结果后追加的探索，仅取消已经走完三期的号码在短图规则里的优先权，不作排除。'))+
 fold('如何理解统计证据',
 p('在公平独立假设下，候选数为 m，总号码数为 N，开奖取 k 个。命中期望为 km/N，方差为 k(m/N)(1−m/N)(N−k)/(N−1)。按每期实际候选数量累加，再用双侧正态近似与 Holm 多重校正。固定历史回放只用于发现问题。')+
 p('单号检验与整组命中是两个问题。八套方案在同一批历史上做过比较，偶然出现一次整注覆盖不能视为预测能力。'))+
 '<h3>复式能覆盖多少种完整号码</h3>'+table(['玩法','完整组合数','每期全部可能'],ss?[['双色球 8＋1','28','17,721,088'],['双色球 7＋2','14','17,721,088'],['双色球 8＋2','56','17,721,088'],['双色球 9＋2','168','17,721,088']]:[['大乐透 7＋2','21','21,425,712'],['大乐透 7＋3','63','21,425,712'],['大乐透 9＋2','126','21,425,712']])+
 note('公平独立开奖时，一等奖概率等于当期不重复的完整组合数除以所有可能组合数。自选、机选描述号码来源。单式、复式描述票面结构。自选中奖者人数不能代替自选售出总注数。'))
}

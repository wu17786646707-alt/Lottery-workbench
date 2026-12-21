import {names53,lab53,rank53,kinds53,sides53,fixed53,checkArchive53} from './lab53.js'
import {metrics53} from './metrics53.js'
import {shapeNames} from './global-shapes.js'
import {hash,escapeHTML as esc} from './core.js?v=18.0'
import {fair52} from './gate52.js'
import {board50,issue50,moves50} from './board54.js?v=18.54'
import {consecutive47} from './combo47.js?v=18.48'
import {drawDeadline} from './issue-context.js'
const nm=n=>String(n).padStart(2,'0'),ns=a=>a.map(nm).join(' ')
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const full=(d,t)=>sides53.every(k=>d[k].every(x=>t[k].includes(x)))
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const tag=(s,a='')=>'<div class="eyebrow">'+s+'</div><h2>'+a+'</h2>'
const fold=(head,body,open=false)=>'<details'+(open?' open':'')+'><summary>'+head+'</summary><div class="inner">'+body+'</div></details>'
const ticket=(t)=>'<div class="ticket"><b>'+ns(t.main)+'</b> <b>＋ '+ns(t.extra)+'</b></div>'
const pc=(a,b,d=2)=>b?(100*a/b).toFixed(d)+'%':'—'
const levels=['大底','精选','复式','单式'],stages=['未入',...levels]
const stage=(q,s,n)=>stages[q.filter(t=>t[s].includes(n)).length]
const intro={A:'沿用 V18.52 的 A 对照。30 期频次名次占 55%，最近与此前两个 10 期的增减名次占 45%，另计短图加分。主区用五项形态和跨期图形缩水。',W:'把频次的 55% 均分给 10、20、30 期三个名次，增减项仍占 45%。三个窗口相互重叠。',K:'若近 30 期最低频号在近 10 期超过理论平均，且多于此前 10 期，就让它重新参与排名。大底名额不变。',P:'大底与 A 完全相同。精选保住主区前 8 名（双色球）或前 7 名（大乐透），复式保住前三名，同时保留原保护号。各层其余位置最多做两次单号替换，综合五项形态、评分和图形。副区沿用 A。',J:'同时启用三段频次、回升再评与优先保留，用来检查三项叠加后的结果。',D:'与 A 取相同大底，之后直接按原始综合排名缩小，没有主区保护、五项形态或跨期额外加分。',N:'移除初始排序和缩水阶段的全部图形加分，仍保留五项形态。',T:'只给 30 期内图形加排序分，移除缩水时 8 至 60 期的图形项。',L:'关闭短图排序加分，仅保留主区缩水时 8 至 60 期的跨期图形项。两类图形窗口有重叠。'}
function checkRows(rows,g){
 if(!Array.isArray(rows)||rows.length<60||!consecutive47(rows.slice().reverse(),g))throw Error('开奖历史存在缺期、重复或越界，请先在数据中心核对。')
}
export function prospective53(g,rows,records,now=new Date()){
 const source=records.filter(r=>r.game===g&&r.status==='settled'&&(r.study53||r.studyError53))
 const seen=new Map()
 for(const r of source)seen.set(r.targetDate,(seen.get(r.targetDate)||0)+1)
 const valid=[]
 for(const r of source){
  if(seen.get(r.targetDate)!==1||r.studyError53||!(drawDeadline(g,r.targetDate)<now.getTime()))continue
  try{
   checkArchive53(r,rows,g,true)
   valid.push({base:r.baseIssue,d:r.actual,plans:r.study53.plans})
  }catch{}
 }
 return {items:valid.sort((a,b)=>b.d.issue.localeCompare(a.d.issue)),omitted:source.length-valid.length}
}
function archiveMatches(g,rows){
 const frozen=rows.filter(d=>d.issue<=metrics53[g].all.last)
 return hash(JSON.stringify(frozen.map(x=>[x.issue,x.date,x.main,x.extra])))===(g==='ssq'?'83958c04':'ecd3fd08')
}
export function prepare53(g,rows,log,health,now=new Date()){
 checkRows(rows,g)
 const past=metrics53[g],board=board50(g,rows,log,health,now)
 const a=lab53(rows,g)
 if(!board.pause&&!same(board.j.lab52.plans.A,a.plans.A))throw Error('基准与实验数据不一致，请刷新后再试。')
 const archive=prospective53(g,rows,log.records,now)
 const pending=log.records.find(r=>r.game===g&&r.status==='pending'&&r.baseIssue===rows[0].issue)
 let posted=false
 if(pending?.study53&&!board.pause)posted=checkArchive53(pending,rows,g,false)
 return {g,ss:g==='ssq',rows,past,matched:archiveMatches(g,rows),board,a,archive,posted,num:i=>issue50(g,i),areas:g==='ssq'?['红球','蓝球']:['前区','后区']}
}
export function recent53(g,rows){
 checkRows(rows,g)
 const m=metrics53[g],cache=new Map(m.recentDraws.map(r=>[r.d.issue,r]))
 const count=Math.min(30,rows.length-60),sameCut=rows.findIndex(r=>r.issue===m.all.last)
 const raw=rows.slice(0,count),matches=archiveMatches(g,rows)
 // A cached entry must reference the exact pre-draw row, target and versioned study.
 return raw.map((d,i)=>{
  const base=rows[i+1].issue,old=cache.get(d.issue)
  if(matches&&sameCut>=0&&old?.base===base&&d.date===old.d.date&&sides53.every(k=>same(old.d[k],d[k]))&&m.recentDraws.every((r,j)=>{
   const q=rows[sameCut+j];return q&&q.issue===r.d.issue&&q.date===r.d.date&&sides53.every(s=>same(q[s],r.d[s]))
  }))return old
  return {d,base,plans:lab53(rows.slice(i+1),g,{modes:fixed53}).plans}
 })
}
function compareRow(r,g){
 const {plans,d}=r
 const keep=t=>sides53.map(s=>d[s].filter(n=>t[s].includes(n)).length).join('＋')
 const head=issue50(g,d.issue)+' 期　'+keep(plans.A[1])+' → '+keep(plans.P[1])
 const explain=(a,s)=>sides53.map((k,j)=>{
  const was=s?a[s-1][k]:d[k],drop=d[k].filter(n=>was.includes(n)&&!a[s][k].includes(n))
  return drop.length?(j?'副区 ':'主区 ')+ns(drop):''
 }).filter(Boolean).join('，')||'无'
 let inner='<div class="cap">开奖 '+esc(d.date)+'　·　计算截至 '+issue50(g,r.base)+' 期</div>'+ticket(d)
 inner+=table(['环节','原规则 A','优先保留','三项合用'],levels.map((l,i)=>[l,...['A','P','J'].map(k=>keep(plans[k][i]))]))
 inner+='<p>每行依次显示主区和副区命中数。展开方案可看实际号码和该层新丢的开奖号。</p>'
 for(const id of fixed53)inner+=fold(names53[id]+'　精选 '+keep(plans[id][1]),plans[id].map((t,i)=>'<div class="linecard"><strong>'+levels[i]+'　'+keep(t)+'</strong>'+ticket(t)+'<p>'+(i?'本层丢号　':'大底未收　')+explain(plans[id],i)+'</p></div>').join(''))
 return '<div data-draw53="'+d.issue+'">'+fold(head,inner)+'</div>'
}
export function recentHTML53(g,items){
 return '<p>下方先列期号，再列原规则 → 优先保留的精选命中数。逐期模拟与开奖前锁定记录分开统计。</p>'+items.map(x=>compareRow(x,g)).join('')
}
function current({g,ss,a,board:b,areas,posted,num,rows}){
 const id=ss?'双色球':'大乐透'
 if(b.pause)return '<section class="paper"><h2>本期试算暂停</h2><p>'+esc(b.pause)+'</p><p>历史验证仍可查看。下方逐号走势截至 '+num(rows[0].issue)+' 期。</p></section>'
 const q=a.plans,cmp=moves50(q.A[2],q.P[2],g),real=b.lock?.panel[0]
 const rowsOf=t=>t.map((x,i)=>'<div class="linecard"><strong>'+levels[i]+' · '+x.main.length+'＋'+x.extra.length+'</strong>'+ticket(x)+'</div>').join('')
 const primary=b.b.panel[0]
 let top=`<section class="paper" id="${g}now"><div class="flex"><span class="eyebrow">${id}　${esc(b.date)}</span><span class="badge">${posted?'试验已提前记录':'试验为同数据复算'}</span></div><h2>预计 ${esc(b.id)} 期 · 方案核对</h2>`
 if(real)top+='<div class="linecard"><strong>开奖前锁定的主复式 · '+esc(b.lock.version)+'</strong>'+ticket(real[2])+'</div>'
 top+='<div class="linecard"><strong>主规则试算 · V18.54 A 方案</strong>'+ticket(primary[2])+'</div>'
 top+='<div class="linecard"><strong>优先保留试验 · P 方案</strong>'+ticket(q.P[2])+'</div>'
 top+='<p class="note">P 与 V18.53 原规则 A 对比，复式'+(cmp==='不变'?'不变。':'变动为 '+cmp+'。')+'两个方案用同一份大底。'+(real?'已锁定的原号码照旧。':'这一期还没有公开锁定。')+'</p>'
 top+=fold('展开主规则与三位研究员单式',rowsOf(primary.slice(0,3))+b.b.panel.map((p,i)=>'<div class="linecard"><strong>'+['A 数据','B 经验','C 走势'][i]+'</strong>'+ticket(p[3])+'</div>').join('')+'<p>三位研究员共享历史数据和部分规则。即使选中相同的'+areas[1]+'，也不能当作三份独立证据。</p>')
 top+=fold('对照各层号码与替换原因',Object.keys(names53).map(k=>fold(k+' · '+names53[k],'<p>'+intro[k]+'</p>'+q[k].map((t,i)=>'<div class="linecard"><strong>'+levels[i]+'</strong>'+ticket(t)+(k==='A'?'':'<p>相对 A　'+moves50(q.A[i],t,g)+'</p>')+'</div>').join(''))).join('')+'<p>K、J 只在试验中允许回升号重新竞争，正式排除清单照旧生效。这些对照不合并成额外方案。</p>')
 return top+'</section>'
}
function archiveView({g,archive,posted}){
 const {items,omitted}=archive
 let body='<p>自动同步任务只对安装后新建的开奖前记录保存 A、W、K、P、J 五套方案。旧单不补录，试验不会自动替换主方案。</p>'
 if(items.length)body+=table(['规则',...levels],fixed53.map(k=>[names53[k],...levels.map((_,i)=>items.filter(x=>full(x.d,x.plans[k][i])).length)]))+fold('逐期核对提前记录',items.map(x=>compareRow(x,g)).join(''))
 else body+='<p class="note">暂时没有已结算的新试验。还没有可以用于判断提升的前瞻结果。</p>'
 if(omitted)body+='<p>有 '+omitted+' 份记录重复、缺失或未通过时间与复算校验，未计入。</p>'
 return '<section class="paper">'+tag('独立存档　/　'+(posted?'本期有试验存档':'等新期次锁定'),'开奖前已记录，已核对 '+items.length+' 期')+body+'</section>'
}
function review(ctx){
 const {g,ss,past:p,areas,num}=ctx
 const rules=p.all.rules,A=rules.A,P=rules.P,ids=Object.keys(names53),n=p.all.n,a=A[1],b=P[1]
 const width=ss?'8＋2':'7＋3'
 const ratio=fair52(g,1)/fair52(g,0)
 let out=`<section class="hero" id="${g}summary"><div class="eyebrow">历史模拟　/　${n} 期　·　截至 ${num(p.all.last)}</div><h2>同一份大底，精选留住了几期？</h2><div class="heroGrid"><div><small>大底收齐</small><b>${A[0].both}<i> 期</i></b></div><div><small>原规则 A</small><b>${a.both}<i> 期</i></b></div><div><small>优先保留 P</small><b>${b.both}<i> 期</i></b></div></div><p>${ss?'双色球':'大乐透'}的 23＋6 大底同时包含全部开奖号后，缩成 15＋4。P 相对 A 多救回 ${b.won} 期，也损失了 ${b.lost} 期。</p></section>`
 out+='<section class="paper">'+tag('01　/　同样的选号规模','缩水规则的实际得失')+'<p>两区要在同一期收齐。每列都是满足条件的期数。前 60 期用于初始化，每次只看目标期之前的开奖。</p>'
 const t=v=>table(['规则','23＋6','15＋4',width,'单式'],ids.map(k=>[names53[k],...v.rules[k].map(z=>z.both)]))
 out+=t(p.all)+'<p class="note">只有 A、P、只看排名、只留短图四行使用完全相同的 A 大底。其余方案可能从第一层就选了不同号码。</p>'
 out+='<h3>大底全中后，精选保留率</h3>'
 const bars=[['原规则 A',a.both/A[0].both],['优先保留 P',b.both/A[0].both],['随机缩水',ratio]]
 out+='<svg role="img" aria-label="大底收齐后的精选保留率" class="bars" viewBox="0 0 330 101">'+bars.map(([title,val],j)=>`<text x="0" y="${j*33+19}" font-size="12" fill="#1a4545">${title}</text><rect x="89" y="${j*33+9}" width="180" height="11" fill="#edf3f1" rx="5"/><rect x="89" y="${j*33+9}" width="${180*val/.08}" height="11" fill="${['#206058','#c5752d','#849793'][j]}" rx="5"/><text x="326" y="${j*33+19}" text-anchor="end" font-size="12" fill="#153b39">${pc(val,1)}</text>`).join('')+'</svg>'
 out+=`<p>随机缩水的基准按组合数精确计算。把这 ${A[0].both} 期等规模随机缩到 15＋4，平均能保住 ${(A[0].both*ratio).toFixed(1)} 期。这么少的全中样本，还不足以证明哪套规则更优。</p>`
 out+=fold('看主副区、缩水丢号与随机基准',table(['层级',areas[0]+'全中',areas[1]+'全中','两区全中','随机预期'],A.map((z,i)=>[levels[i],z.main,z.extra,z.both,(n*fair52(g,i)).toFixed(i<2?1:3)]))+'<p>上表为 A 的全历史结果。随机预期指同规模、均匀独立开奖下的平均期数。复式和单式样本中出现 0 期全中很常见。</p>'+table(['大底→精选','仅丢'+areas[0],'仅丢'+areas[1],'两区都丢'],ids.map(k=>[names53[k],...p.loss[k]])))
 out+=fold('看每种规则救回和损失了多少期',table(['相对 A','大底救回','大底损失','精选救回','精选损失'],ids.slice(1).map(k=>[names53[k],...rules[k].slice(0,2).flatMap(y=>[y.won,y.lost])]))+'<p>救回指该方案两区收齐、A 没收齐。损失指 A 收齐、该方案没收齐。同一期逐一比较。</p>')
 out+=fold('拆开早期、晚期和最近 30 期',[[p.first,'前半段'],[p.second,'后半段'],[p.last,'末三分之一'],[p.recent,'发布前 30 期']].map(([part,name])=>'<h3>'+name+' · '+num(part.first)+' 至 '+num(part.last)+'</h3>'+t(part)).join('')+'<p>这段历史曾用于研究，拆段结果也属于历史模拟。新一期的独立验证单列。</p>')
 out+=fold('看九套规则具体怎么算',ids.map(k=>'<h3>'+k+'　'+names53[k]+'</h3><p>'+intro[k]+'</p>').join(''))
 out+=fold('追查精选曾收齐两区的 '+p.examples.length+' 期','<p>收入 A、W、K、P、J 中至少一组收齐的所有期次。标题为原规则 A → 优先保留 P 的精选命中数。</p>'+p.examples.slice().reverse().map(x=>compareRow(x,g)).join(''))
 return out+'</section>'
}

function patterns(ctx){
 const {g,ss,past:p,areas}=ctx,v=p.all.rules,f=p.patterns
 const [t,z,d,y]=p.agreement
 const rows=kinds53.map(k=>[shapeNames[k],f[k].changed,f[k].wins,f[k].losses,f[k].both])
 let s='<section class="paper" id="'+g+'graph">'+tag('02　/　图形、回升与研究员','哪些走势图形真正改变了大底？')
 s+='<p>先关掉所有图形，再只打开一类。比较两个区同一期全中的变化。无图基准为 '+v.N[0].both+' 期。变动指大底号码有变化的期数。</p>'+table(['图形','变动','救回','损失','全中'],rows)
 s+='<p class="note">两彩合计 20 次比较，校正后没有单一图形通过 5% 的筛选标准。图形仍可用于观察，未据此调整正式权重。</p>'
 s+=fold('分区看图形覆盖和检验方法',table(['图形',areas[0]+'命中/落点',areas[1]+'命中/落点','校正 p'],kinds53.map(k=>[shapeNames[k],...f[k].projection.map(([n,h])=>n?h+'/'+n:'—'),f[k].holm.toFixed(3)]))+'<p>同一期同一图形同一号码只算一次。落点为图形指向的候选号码，命中指实际开出。主表用同规模大底比较，按每类的救回与损失做双侧配对符号检验，再用 Holm 方法校正两彩 20 项比较。历史重复使用，这项检验仅作筛选参考。</p>')
 s+='<h3>低频号回升后，有多少重新入围？</h3>'+table(['区域','触发','下期出现','重回大底','重回且中'],p.bans.map((v,i)=>[areas[i],...v]))+'<p>每区只复评原本会被排除的一个号。近 10 期超过该区理论平均且高于此前 10 期才触发。重新参加排名后仍可能落选。</p>'
 s+='<h3>三位研究员都选了同一组'+areas[1]+'</h3>'
 s+=table(['情况','期数','A 全中','占比'],[['三人相同',t,z,pc(z,t)],['有分歧',d,y,pc(y,d)]])
 s+='<p>按三人单式的'+areas[1]+'是否完全相同分组。这里仅统计 A 的'+areas[1]+'全中。公平开奖的单组理论值为 '+pc(1,ss?16:66)+'。共用数据与规则会造成趋同。</p>'
 return s+'</section>'
}
function moving(rows,key,f,number){
 const n=f.n,seq=rows.slice(0,50).map(d=>Number(d[key].includes(n)))
 const curves=[10,20,30].map(w=>Array.from({length:20},(_,i)=>seq.slice(19-i,19-i+w).reduce((u,v)=>u+v,0)/w))
 const max=Math.max(.2,Math.ceil(10*Math.max(...curves.flat()))/10),x=i=>35+260*i/19,y=n=>98-82*n/max
 let out='<div class="trend">'+seq.slice(0,20).reverse().map(n=>'<i class="'+(n?'hit':'')+'"></i>').join('')+'</div>'
 out+='<div class="flex"><small>此前 10 期　'+(f.twenty-f.ten)+' 次</small><small>近 10 期　'+f.ten+' 次</small></div>'
 out+='<svg class="curve" role="img" aria-label="过去二十期的三条滚动均线" viewBox="0 0 314 124">'
 for(const p of [0,max/2,max])out+=`<path d="M35 ${y(p)}h260" stroke="#d4e1df" stroke-dasharray="3 2"/><text x="1" y="${y(p)+3}" font-size="10" fill="#526660">${pc(p,1,0)}</text>`
 for(let i=0;i<3;i++){
  const color=['#006e62','#cc6832','#7462a7'][i]
  const points=curves[i].map((n,j)=>x(j).toFixed(1)+','+y(n).toFixed(1)).join(' ')
  out+=`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="${['none','5 3','2 2'][i]}" stroke-linejoin="round"/><circle cx="295" cy="${y(curves[i][19])}" fill="${color}" r="2.7"/>`
 }
 for(const i of [0,9,19])out+=`<text x="${x(i)}" text-anchor="${i===0?'start':i===9?'middle':'end'}" font-size="10" y="116" fill="#536967">${number(rows[19-i].issue)}</text>`
 return out+'</svg><div class="legend">'+[10,20,30].map((w,i)=>'<strong>'+w+' 期　'+pc(curves[i][19],1,1)+'</strong>').join('')+'</div>'
}
function perBall({g,areas,rows,a,board,num},key,side){
 const candidates=a.geo[key].all,ordered=candidates.slice().sort((x,y)=>x.n-y.n)
 const ranks=Object.fromEntries(['A','W','K','J','N'].map(m=>[m,rank53(candidates,m)]))
 const remaining=key==='main'?23:6
 const slot=(m,n)=>ranks[m].findIndex(q=>q.n===n)+1
 let text='<section class="paper" id="'+g+key+'">'+tag('03　/　截至 '+num(rows[0].issue)+' 期',areas[side]+' · '+ordered.length+' 个号码')
 text+='<p>展开看两段频次、均线和图形。最近 20 格从左到右由早到晚，实色表示开出。均线为截至当期的窗口出现率，纵轴随本号调整。</p>'
 if(board.pause)text+='<p class="note">目前只显示历史表现，待同步后再开放本期试算。</p>'
 text+='<div class="matrix head"><span>号</span><span>10期</span><span>20期</span><span>30期</span><span>遗漏</span><span>A层级</span><span>P层级</span></div>'
 for(const f of ordered){
  const n=f.n,q=a.plans
  const status=id=>board.pause?'—':stage(q[id],key,n)
  const title='<span class="matrix"><span class="ball '+key+'">'+nm(n)+'</span><span>'+f.ten+'</span><span>'+f.twenty+'</span><span>'+f.thirty+'</span><span>'+f.miss+'</span><b>'+status('A')+'</b><b>'+status('P')+'</b></span>'
  let desc=moving(rows,key,f,num)+'<p>相邻 10 期相差 '+(f.change>0?'+':'')+f.change+' 次。10、20、30 期频次名次分别为 '+[f.tenRank,f.twentyRank,f.frequencyRank].join('、')+'。增减排第 '+f.trendRank+'。遗漏供观察。</p>'
  if(!board.pause){
   const r=slot('A',n),u=slot('N',n),enter=r>0&&r<=remaining
   if(f.ban)desc+='<p class="note">本区 30 期低频排除号，同频取较小号码。'+(f.recover?'符合回升复评。K 排第 '+slot('K',n)+'，J 排第 '+slot('J',n)+'，大底有 '+remaining+' 个位置。':'未满足回升复评条件。')+'</p>'
   else desc+='<p class="note">短图加分前后，第 '+u+' → '+r+' 位。'+(enter?(u>remaining?'图形使它进入 A 大底。':'位于 A 大底名额内。'):(u<=remaining?'计入图形后移出 A 大底。':'超出 A 大底的 '+remaining+' 个名额。'))+'</p>'
   desc+=table(['试验','顺位','大底','精选','复式','单式'],fixed53.map(id=>[id,id==='P'?(r||'排除'):(slot(id,n)||'排除'),...q[id].map(t=>t[key].includes(n)?'留':'—')]))
   desc+='<p>A 原规则，W 三段频次，K 回升再评，P 优先保留，J 三项合用。P 与 A 的大底顺位相同。</p>'
   if(f.patterns.length){
    desc+=fold('近 30 期图形 · '+f.patterns.length+' 类',f.patterns.map(z=>'<p><strong>'+shapeNames[z.kind]+'</strong>　'+z.points.map(([k,t])=>(t===0?'推演':num(rows[-t-1].issue)+'期')+'·'+nm(k)).join(' → ')+'</p>').join('')+'<p>图形只表示可能的延伸位置。同类只加一次，每类加 0.5 ÷（本区号码总数 − 1），至多计四类。</p>')
   }else desc+='<p>本号没有符合条件的短图。</p>'
   if(key==='main'&&f.cross.length)desc+='<p>跨期参考　'+f.cross.map(x=>shapeNames[x.kind]+'（'+x.span+' 期）').join('、')+'。</p>'
  }
  text+='<details class="entry" data-ball53="'+key+nm(n)+'"><summary>'+title+'</summary><div class="inner">'+desc+'</div></details>'
 }
 return text+'</section>'
}
export function html53(ctx,recent){
 const {g,areas}=ctx
 const nav=[['summary','验证结果'],[ctx.board.pause?'graph':'now',ctx.board.pause?'图形':'本期号码'],['main',areas[0]+'均线'],['extra',areas[1]+'均线'],['draws','逐期复盘']]
 return '<nav class="jump">'+nav.map(([id,label])=>'<a href="#'+g+id+'">'+label+'</a>').join('')+'</nav>'+(ctx.matched?'':'<p class="note">开奖历史已修订。下列全期汇总保留发布时的数据快照，最近逐期表使用修订后的历史重新计算。</p>')+review(ctx)+current(ctx)+archiveView(ctx)+patterns(ctx)+
 '<section class="paper" id="'+g+'draws">'+tag('历史模拟　/　逐层核对','最近 '+recent.length+' 期 · 在哪一步丢号')+recentHTML53(g,recent)+'</section>'+perBall(ctx,'main',0)+perBall(ctx,'extra',1)+
 '<footer><a href="#top">返回顶部 ↑</a><p>数据来自双彩研究室历史开奖和公开锁定存档。公平且独立开奖时，每注合法单式头奖概率相同。模拟结果不能保证下期表现。</p></footer>'
}


import {consecutive47} from './combo47.js?v=18.48'
import {measure62,bins62,captions62,titles62,dims62,sizes62,scorePlan62,singleHits62} from './shape62.js'
import {forecast62,grade62,hit62,order62,peak62,query62,table62,verify62,pairKey62} from './model62.js'
import {match62} from './match62.js'
import {ticketShape62} from './trend62.js'
import {escapeHTML,pad} from './core.js?v=18.0'
import {issueContext} from './issue-context.js'
import {evidence62,bias62} from './stats62.js'
const esc=x=>escapeHTML(String(x))
const num=(g,id)=>g==='dlt'&&/^20\d{5}$/.test(id)?id.slice(2):id
const sides=['main','extra']
const pc=x=>x==null?'—':(100*x).toFixed(2)+'%'
const marks=(x,yes='命中',no='未中')=>x==null?'<span class="q62-nil">不计</span>':x?'<b class="q62-good">✓ '+yes+'</b>':'<span class="q62-miss">'+no+'</span>'
const pack=(title,inner,open=false)=>'<details class="q62-fold"'+(open?' open':'')+'><summary>'+title+'</summary>'+inner+'</details>'
const line=t=>'<span class="q62-balls">'+t.main.map(pad).join(' ')+' <b>+ '+t.extra.map(pad).join(' ')+'</b></span>'
const label=(g,s,f)=>f==='sum'&&s==='extra'&&g==='ssq'?'蓝球值':f==='prime'?'质合·01':captions62[f]
const cap=(s,g)=>titles62[g][s]
const getCount=c=>Object.values(c).reduce((a,b)=>a+b,0)
const scoreText=hits=>Object.values(hits).filter(v=>v===true).length+' / '+Object.values(hits).filter(v=>v!==null).length
const table=(head,rows)=>'<div class="q62-scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const box=(head,body)=>'<div class="q62-card"><h3>'+head+'</h3>'+body+'</div>'
const note=text=>'<p class="q62-note">'+text+'</p>'
const body=text=>'<p>'+text+'</p>'
const headline=(tag,title)=>'<div class="q62-tag">'+tag+'</div><h2>'+title+'</h2>'
const groups=['main','extra']
function leader(c,limit=2){
 const a=peak62(c)
 return a.length?a.slice(0,limit).join('、')+(a.length>limit?' 等 '+a.length+' 项':'')+(a.length>1?' 并列':''):'无样本'
}
function fraction(c){
 const a=peak62(c)
 return a.length?(a.length>1?'各 ':'')+c.counts[a[0]]+'/'+c.n+' · '+pc(c.counts[a[0]]/c.n):'不估计'
}
const stamp=c=>c.n>0&&c.n<50?' · 少于 50 次':''
function descriptor(g,s,f,q,b){
 if(f==='span'||f==='sum'&&!(s==='extra'&&g==='ssq'))return q[f]+'<small>'+b[f]+'</small>'
 return b[f]
}
function one(g,s,key,forecast,d){
 const c=forecast.single[key],actual=d?measure62(g,s,d[s]):null,truth=d?bins62(g,s,d[s]):null
 const values=table62(g,s,key,c),total=getCount(c.recent)
 const detail=table(['下期形态','次数','条件频率','理论','平滑后','近 30 期'],values.map(x=>[
  (d&&truth[key]===x.label?'<b class="q62-real">'+x.label+' ✓</b>':x.label),x.count,pc(x.raw),pc(x.fair),pc(x.smooth),total?x.recent+'/'+total:'—'
 ]))
 const current=values[0],runner=values.filter(x=>x.count>0&&x.count<current.count)
 const nextBest=runner.length&&peak62(c).length===1?'<small class="q62-next">次位 '+runner[0].label+(runner[1]?.count===runner[0].count?' 等':'')+' · '+pc(runner[0].raw)+'</small>':''
 const row='<summary class="q62-grid"><span><strong>'+label(g,s,key)+'</strong><small>上期 '+forecast.prev[key]+'</small></span>'+
  '<span><strong>'+leader(c)+'</strong><small>'+fraction(c)+'</small>'+nextBest+'</span><span>'+
  (d?descriptor(g,s,key,actual,truth)+'<small>'+marks(hit62(c,truth[key]))+'</small>':(c.n?pc(current.raw-current.fair).replace(/^([1-9]|0\.)/,'+$1').replace('%','')+'<small>百分点</small>':'—'))+'</span></summary>'
 const source='<p>此前有 '+c.n+' 次上期为 '+c.from+'，且已有下一期开奖'+stamp(c)+'。'+(c.n?'近期 30 次相邻转移中有 '+total+' 次符合。':'无可用转移，理论值单独列出。')+'</p>'
 const tail=c.last.length?note('最近符合的下期期号与形态　'+c.last.map(([issue,x])=>num(g,issue)+' → '+x).join('　')):''
 return '<details class="q62-row">'+row+source+detail+tail+'</details>'
}
function list(g,s,f,draw){
 const titles=['上期','下一期条件首位',draw?'实际开奖':'较理论']
 return '<div class="q62-grid q62-label">'+titles.map(x=>'<span>'+x+'</span>').join('')+'</div>'+dims62(g,s).map(k=>one(g,s,k,f,draw)).join('')
}
function orderRow(c){
 return order62(c.counts).map(x=>[x,c.counts[x]+'/'+c.n,pc(c.counts[x]/c.n)])
}
function pairBlock(g,s,cross,d){
 const c=cross.both,a=peak62(c)
 const truth=d?pairKey62(bins62(g,s,d[s])):null
 const h=orderRow(c)
 return '<div class="q62-joint"><b>大小与奇偶一起看</b>'+
 body('上期大小 / 奇偶　'+c.from+'，相同条件共 '+c.n+' 次。')+
 (a.length?'<p>下期联合首位　<strong>'+leader(c)+'</strong><br>'+fraction(c)+'</p>':note('没有相同条件的已完成转移，不作推断。'))+
 (truth?body('实开　'+truth+'　'+marks(hit62(c,truth))):'')+
 (h.length?pack('查看联合分布与分开计算的差别',body('在这 '+c.n+' 次里，单看下期大小，首位为 '+leader(cross.big)+'（'+fraction(cross.big)+'）。单看下期奇偶，首位为 '+leader(cross.odd)+'（'+fraction(cross.odd)+'）。两列首位未必同时出现。')+
 table(['下期大小 / 奇偶','出现次数','条件频率'],h)):'')+'</div>'
}
const options=(k,x)=>Array.from({length:k+1},(_,i)=>i+':'+(k-i)).map(t=>'<option'+(t===x?' selected':'')+'>'+t+'</option>').join('')
function explorer(g,s,f){
 return pack('换一个上期形态试查',note('仅查询截至基期的历史，查询结果不参加计分。')+
 '<div data-explore62="'+s+'"><div class="q62-input"><label>上期大小<select data-big62>'+options(sizes62[g][s],f.prev.big)+'</select></label>'+
 '<label>上期奇偶<select data-odd62>'+options(sizes62[g][s],f.prev.odd)+'</select></label><button type="button" data-query62>查询</button></div><div data-result62 aria-live="polite"></div></div>')
}
function explain(g){
 return pack('统计口径、区间与评分办法',body('奇比偶、大比小。质合·01 依次为质数、合数和 01 个数。012 路为除以 3 余 0、1、2 的个数。'+(g==='ssq'?'红球 17 起为大，三区止于 11、22、33。蓝球 09 起为大，三区止于 06、11、16。单蓝按具体值计，不计跨度。':'前区 18 起为大，三区止于 12、24、35。后区 07 起为大，三区止于 04、08、12。后区和值从 1 起每 4 个值一档，跨度从 1 起每 3 个值一档。'))+
 body('主区和值以 '+(g==='ssq'?'92–111':'80–99')+' 为中间档，每 20 个值一档，跨度从 0 起每 5 个值一档。形态估计按区间核对，单注另列精确值。主区跨度和后区分档的末档止于有效上限。')+
 body('每行单独筛选上期该项相同的历史，只取已经有下一期结果的相邻两期。条件频率 = 其中下期出现该形态的次数 ÷ 相同条件样本数。首位并列时展示并列项，无唯一首位或无样本的项目不计分。')+
 body('理论值按所有合法组合等可能计算。平滑值 =（次数 + 100 × 理论值）÷（样本数 + 100），用于检查小样本对频率的影响。少于 50 次作提醒，不会强行改成理论峰值。')+
 body('这里的历史频率用于形态评估。原单仍按锁定时的规则选号，未通过检验的变化不强制改号。这里采用正式开奖数据，未引入单独的开机试号。出现频率不等于下一期的中奖概率。'))
}
function research(g,s,group){
 const r=evidence62[g][group][s]
 return table(['形态','有效期','条件命中','理论命中','条件误差','理论误差'],Object.entries(r).map(([k,y])=>[k==='joint'?'大小×奇偶':label(g,s,k),y.evaluable,y.hit,y.fairHit??'并列',y.brier.toFixed(4),y.baseBrier.toFixed(4)]))
}
function biasReport(g){
 const ss=g==='ssq',band=ss?'92–111':'80–99',ratio=ss?'3:3':'3:2',N=ss?'3,485':'2,905'
 const show=n=>table(['主区','奇偶 '+ratio,'1 奇或 1 偶','大小 '+ratio,'1 大或 1 小','和值 '+band],
  bias62[g].filter(x=>x[1]===n).map(([p,count,...a])=>[p,...a.map(x=>x+'/'+count)]))
 const ablation=ss?[
  ['单式 B 和值中段',3404,1652],['单式 C 和值中段',3415,1573],['至少 4 红',111,116],['同注至少 4 红 + 蓝',12,11],
  ['至少 5 红',7,7],['同注至少 5 红 + 蓝',2,2],['6 红',0,0],['6 红 + 蓝',0,0]
 ]:[
  ['单式 B 和值中段',2559,1125],['单式 C 和值中段',2593,1128],['至少 3 前',223,224],['同注至少 3 前 + 双后',8,8],
  ['至少 4 前',13,14],['同注至少 4 前 + 双后',3,3],['5 前',0,0],['5 前 + 双后',0,0]
 ]
 return pack('单式是否过度集中 · 近 30 期与全历史',
  note('V18.56 规则逐期重放，截至 '+(ss?'2026148':'26147')+' 期。表中为各形态出现的期数，不是实盘命中。')+
  show(30)+pack('近 300 期',show(300))+pack('全部 '+N+' 期',show(ss?3485:2905))+
  body('单式 B、C 的末步评分给了五项形态贴合度 40% 的权重。单式 A 补位时另给复式未覆盖的形态加分，反而常偏向两端。')+
  pack('去掉 B、C 这项加分后会怎样',
   note('全历史同额回放，每期 '+(ss?'59':'66')+' 注。只取消 B、C 末步形态加分，保留原候选、组合分、A、复式和副区。按方案每期最多计一次，同注须在同一张展开单式达标。')+
   table(['指标 · 期数','原规则','去掉加分'],ablation)+
   body('中段集中的情况减轻，但'+(ss?'至少 5 红加蓝':'至少 4 前加双后')+'的同注达标期数没有增加。原单继续按原规则计分。')) )
}
function historical(g){
 return pack('全历史检验与近 300 期表现',
 body('两区各项的条件分布在全样本的平均概率误差均高于理论分布。保留逐期观察，不作为强制选号条件。')+note('固定样本截至 '+(g==='ssq'?'2026148':'26147')+' 期，与当前所选期次的估计隔离。前 60 期初始化，随后逐期只用当时已开奖的数据。')+
 sides.map(s=>'<h4>'+cap(s,g)+' · '+(g==='ssq'?'3,485':'2,905')+' 期</h4>'+research(g,s,'all')+
 pack('近 300 期 · '+cap(s,g),research(g,s,'n300'))).join('')+
 note('有效期只含条件首位唯一的期次。理论法在同一批期次比较，若理论首位并列，表中不指定一个答案。误差为每期各类别预测概率与实际指示值之差的平方和取平均，越小越好。误差对全部期次计算，无样本时仅在这项检验中以理论补足。'))
}
function sideBox(g,s,f,actual,grade,interactive){
 return box(cap(s,g)+' · 上期相同，下一期如何分布',
  (actual?'<p class="q62-score">单项首位命中 '+scoreText(grade[s].hits)+'，联合形态单列。</p>':'')+
  note('点开一行查看全部比例、样本和理论值，可横向滑动。'+(actual?'和值、跨度按档计。':'右列为首位频率减去同一形态的理论概率。'))+
  list(g,s,f,actual)+pairBlock(g,s,f.cross,actual)+(interactive?explorer(g,s,f):''))
}
function ticketPanel(g,actual,ticket){
 const {comp,singles}=ticket
 const score=scorePlan62(g,comp,singles,actual)
 const numHit=t=>t.main.filter(v=>actual.main.includes(v)).length+'+'+t.extra.filter(v=>actual.extra.includes(v)).length
 const txt=score.abc.map((r,i)=>'ABC'[i]+' '+r.main.numbers+'+'+r.extra.numbers).join('　')
 const rows=sides.map(s=>{
  const matrix=dims62(g,s).map(f=>{
   const area=score.abc[0][s],v=area.actual[f]
   const ratio=score.dist[s][f]
   const interval=(f==='sum'||f==='span')&&!(s==='extra'&&g==='ssq')
   const cmp=score.abc.map(t=>{
    const r=t[s],k=r.picked[f]
    return '<span class="'+(r.exact[f]?'q62-real':r.match[f]?'q62-band':'')+'">'+k+(r.exact[f]?' ✓':r.match[f]?' ≈':'')+'</span>'
   })
   return [label(g,s,f),v,...cmp,score.n?ratio.exact+'/'+score.n+(interval?'<small>同档 '+ratio.hits+'/'+score.n+'</small>':''):'—']
  })
  return '<h4>'+cap(s,g)+'</h4>'+table(['形态','实开','A','B','C','复式命中'],matrix)
 }).join('')
 const singleDetails=singles.map((t,i)=>pack('单式 '+'ABC'[i]+'　'+numHit(t),line(t)+ticketShape62(g,t,actual))).join('')
 const old=ticket.old?pack('当时另存的联合单式　'+numHit(ticket.old),line(ticket.old)+ticketShape62(g,ticket.old,actual)):''
 const stages=[ticket.big,ticket.mid,ticket.comp].map((t,i)=>t?pack(['主大底','主精选','主复式'][i]+'　覆盖 '+numHit(t),line(t)+ticketShape62(g,t)):'').join('')
 return box('原单逐注核对',
  '<p class="q62-badge">'+esc(ticket.id)+' · V'+esc(ticket.version)+'</p>'+
  (ticket.early?note('旧档的联合复式和 A、B、C 分属独立观察记录，逐行核对，不合计。'):'')+
  body('开奖　'+line(actual))+
  '<p class="q62-score">'+txt+'</p>'+
  (comp?body('复式展开 '+score.n+' 注。最佳单注 '+score.best.join(' 或 ')+'。'+(score.best.length>1?'不同注各有优势，分别列出。':'')+'其中两区各项形态同注相符 '+score.joint+' 注（和值和跨度按档）。'):note('当期没有可确认的主复式，只核对三张单式。'))+
  note('✓ 表示精确相同，≈ 表示同档但数值不同。复式列为逐项命中注数，不能把不同行拼成一注。横向滑动查看完整表格。蓝球或后区单独列出。')+rows+
  '<h4>原始号码与逐球属性</h4>'+stages+singleDetails+old)
}
function lockState(ticket,rows){
 if(!ticket?.rec?.shape62)return false
 verify62(ticket.rec,rows)
 return true
}
function block(g,i,rows,log,health,now){
 const nowCtx=i===0?issueContext(g,rows,log,now):null
 if(nowCtx?.publication68?.hold&&nowCtx.stage!=='overdue')throw Error('已暂停本期自动方案。'+nowCtx.publication68.reasons.join(' '))
 if(nowCtx&&(!nowCtx.canRecommend||health?.games?.[g]?.latestIssue>rows[0]?.issue))throw Error('已到开奖时间或本机数据滞后，请同步。')
 const t=match62(g,rows,log,health,i,now),past=rows.slice(i),a=i?rows[i-1]:null
 if(i===0&&!t)throw Error('等待本期公开原单。可查看已开奖期次。')
 if(a&&(!consecutive47([past[0],a],g)))throw Error('上期与目标期开奖不相邻，暂停核对。')
 const target=a?.issue||t.target,f=forecast62(g,t?.rec?.shape62?past.slice(0,t.rec.shape62.size):past)
 const saved=lockState(t,rows)
 const grade=a?grade62(f,a):null
 const status=saved?'开奖前形态档已核对':a?'按当时历史补算 · 不计原档预测':'当前条件统计 · 未写入旧原单'
 return {t,a,target,grade,status,f}
}
export function report62(g,rows,log,health,i,{now=new Date(),interactive=true,review=false}={}){
 try{
  if(!Number.isInteger(i)||i<0||i>=rows.length-1)throw Error('上期数据不足，请检查期号。')
  const {t,a,target,grade,status,f}=block(g,i,rows,log,health,now)
  const head=headline(status,(g==='ssq'?'双色球':'大乐透')+' '+num(g,target)+' 期 · '+(a?'形态复盘':'形态估计'))+
   note('仅使用 '+num(g,f.start)+' 至 '+num(g,f.base)+' 期，共 '+f.size+' 期。'+(t?'原单 '+esc(t.id)+'。':'无可复核的选号原档。'))+
   body('上期　'+line(rows[i]))+(a?body('实开　'+line(a)):body('主复式　'+line(t.comp)))+
   explain(g)
  const score=a&&t?ticketPanel(g,a,t):a?box('当期原单',note('找不到与本期开奖、日期和基期一致的原单，未用历史模拟代替。')):''
  const sidesHTML=sides.map(s=>sideBox(g,s,f[s],a,grade,interactive)).join('')
  const tickets=a?'':box('本期锁定号码与两区形态',note('复式按整个号码池描述。开奖后按每一注逐项计分。')+[t.big,t.mid,t.comp,...t.singles].map((z,k)=>z?pack(['主大底','主精选','主复式','单式 A','单式 B','单式 C'][k],line(z)+ticketShape62(g,z)):'').join(''))
  return '<section class="q62" data-shape62="'+g+'" data-base62="'+f.base+'" data-target62="'+target+'"><div class="q62-intro">'+head+'</div>'+
   (review?score+sidesHTML:sidesHTML+score)+tickets+box('检验结果',biasReport(g)+historical(g))+'</section>'
 }catch(e){return '<section class="q62" data-paused62><div class="q62-card">'+note(esc(e.message))+'</div></section>'}
}
export function preview62(g,rows,rec){
 try{
  const f=forecast62(g,rows),q=f.main.cross.both
  if(rec?.shape62)verify62(rec,rows)
  return '<div class="q62 q62-mini">'+body('上期'+cap('main',g)+'大小 / 奇偶为 '+q.from+'，历史相同条件 '+q.n+' 次。下期联合首位 '+leader(q)+'（'+fraction(q)+'）。')+
   note('单项首位可能相同，条件频率随上期变化。此处不改变锁定号码。')+sides.map(s=>pack(cap(s,g)+'的条件分布',list(g,s,f[s],null))).join('')+
   '<a href="./five.html?game='+g+'">查看样本、联合形态与逐期复盘 ›</a></div>'
 }catch{return note('形态档暂未核实，请在五层页核对。')}
}
export function bindQuery62(root,getState){
 if(!root||root.dataset.setup62)return
 root.dataset.setup62='1'
 const update=el=>{
  const node=el.closest('[data-explore62]')
  if(!node)return
  const result=node.querySelector('[data-result62]')
  try{
   const {g,rows,i}=getState(),base=node.closest('[data-base62]')?.dataset.base62,s=node.dataset.explore62
   if(rows[i].issue!==base||(!i&&!issueContext(g,rows,null).canRecommend))throw Error()
   const q=query62(g,s,rows.slice(i),node.querySelector('[data-big62]').value,node.querySelector('[data-odd62]').value)
   result.innerHTML=note('自主查询 · 不计入本期命中')+pairBlock(g,s,q,null)
  }catch{result.textContent='期次或历史已变化，请刷新。'}
 }
 root.addEventListener('click',e=>{const el=e.target.closest('[data-query62]');if(el)update(el)})
 root.addEventListener('change',e=>{if(e.target.closest('[data-explore62]'))update(e.target)})
}

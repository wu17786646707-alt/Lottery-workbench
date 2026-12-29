// Read-only checks on the original plan. Use the exact archive window; actuals
// are used solely for grading after both the plan and the shape archive verify.
import {verify69} from './records69.js'
import {RULE75,verify75} from './records75.js'
import {verify62,peak62} from './model62.js'
import {bins62,captions62,dims62,limits62,measure62,sizes62,titles62} from './shape62.js'
import {combinations47} from './combo47.js'

const sides=['main','extra'],stages=['big','mid','comp']
const pad=n=>String(n).padStart(2,'0'),fmt=a=>a.map(pad).join(' '),digits=x=>x.toFixed(3)
const includes=(pool,a)=>a.every(n=>pool.includes(n))
const hits=(a,b)=>a.filter(n=>b.includes(n))
const one=(a,f)=>a.filter(f).length
const mark=b=>b?'✓':'—'
const tr=(values,k='td')=>'<tr>'+values.map(v=>'<'+k+'>'+v+'</'+k+'>').join('')+'</tr>'
const table=(fields,rows)=>'<div class="scroll"><table><thead>'+tr(fields,'th')+'</thead><tbody>'+rows.map(row=>tr(row)).join('')+'</tbody></table></div>'
const fold=(title,html)=>'<details><summary>'+title+'</summary>'+html+'</details>'
const sidesOf=f=>Object.fromEntries(sides.map(k=>[k,f(k)]))
const firstLabel=(f,s)=>f.ban?'杀号排除':!f.big?'未进大底':!f.mid?'未进精选':f.comp?'主复式':s==='main'&&f.streak>=3?'连续轮休':'未进复式'
const fmtShape=(s,k,v)=>s==='extra'&&k==='sum'&&typeof v==='number'?pad(v):v
function shapeAudit(g,s,plan,snapshot,actual) {
 const picked=combinations47(plan.comp[s],sizes62[g][s]).map(a=>bins62(g,s,a))
 const obs=actual?measure62(g,s,actual[s]):null,tags=actual?bins62(g,s,actual[s]):null
 return Object.fromEntries(dims62(g,s).map(k=>{
  const [from,n,counts]=snapshot[s].single[k]
  const lead=peak62({n,counts})
  const coverage=lead.map(label=>one(picked,b=>b[k]===label))
  return [k,{from,n,lead,frequency:lead.length?counts[lead[0]]:0,coverage,
   covered:lead.length===1?coverage[0]:null,total:picked.length,
   actual:obs?.[k]??null,hit:tags&&lead.length===1?tags[k]===lead[0]:null}]
 }))
}
function numberAudit(facts,past,s,plan,actual) {
 const raw=f=>+(f.base+(f.ray?0.04:0)).toFixed(9)
 const order=facts.filter(f=>!f.ban).sort((x,y)=>raw(y)-raw(x)||x.tie-y.tie||x.n-y.n)
 return facts.map(f=>{
  const row={...f,before:raw(f),beforeRank:f.ban?null:order.indexOf(f)+1,previous:past[0][s].includes(f.n),
   big:plan.big[s].includes(f.n),mid:plan.mid[s].includes(f.n),comp:plan.comp[s].includes(f.n),
   singles:plan.singles.flatMap((t,i)=>t[s].includes(f.n)?[i+1]:[]),drawn:actual?actual[s].includes(f.n):null}
  row.stage=firstLabel(row,s)
  return row
 })
}
function extraAudit(g,past,plan,actual,shapes) {
 const opts=Array.from({length:limits62[g].extra},(_,i)=>i+1)
 const fields=g==='dlt'?['odd','big','sum','span']:['odd','big','sum']
 const canCheck=fields.every(k=>shapes[k].lead.length===1)
 return combinations47(opts,sizes62[g].extra).map(nums=>{
  const bins=bins62(g,'extra',nums),match=t=>includes(t.extra,nums)
  const big=match(plan.big),mid=match(plan.mid),comp=match(plan.comp)
  const singles=plan.singles.flatMap((t,i)=>match(t)?[i+1]:[])
  const last=past.findIndex(match)
  return {nums,big,mid,comp,singles,covered:comp||singles.length>0,ten:one(past.slice(0,10),match),
   thirty:one(past.slice(0,30),match),miss:last<0?null:last,
   aligned:canCheck?fields.every(k=>bins[k]===shapes[k].lead[0]):null,drawn:actual?match(actual):null}
 })
}
function shapesHtml(name,s,fields,settled) {
 const rows=Object.entries(fields).map(([k,v])=>{
  const unique=v.lead.length===1
  const label=v.lead.length?v.lead.join('、')+(unique?'':'（并列）'):'样本不足'
  const top=unique?v.covered+'/'+v.total:v.coverage.length?v.coverage.map(x=>x+'/'+v.total).join('、'):'—'
  const count=v.n?v.frequency+'/'+v.n:'—'
  return [captions62[k],v.from,label,count,v.covered===0?'<strong>'+top+'</strong>':top,
    ...(settled?[fmtShape(s,k,v.actual)+(v.hit?' ✓':'')]:[])]
 })
 return fold(name+'形态与主复式覆盖',table(['项目','上期','首选','样本中出现','覆盖组数',...(settled?['开奖']:[])],rows))
}
function numbersHtml(name,arr,settled,current) {
 if(current){
  const rows=arr.map(f=>[pad(f.n)+(f.drawn?' ✓':''),mark(f.previous),f.ten+'/'+(f.twenty-f.ten)+'/'+(f.thirty-f.twenty),
   digits(f.base),f.ray?'+0.04':'—',digits(f.score),f.rank??'—',f.stage,f.singles.join('、')||'—'])
  return fold(name+'逐号评分与去向 · '+arr.length+' 个号码',
   '<p>三段频次依次为最近第 1–10、11–20、21–30 期的开奖次数。名次只计未被排除的号码。以往推荐不扣分，也不占名额。'+(settled?'号码旁 ✓ 表示本期开奖。':'')+'</p>'+
   table(['号码','上期开','三段频次','基础','斜连','得分','名次','去向','单式序号'],rows))
 }
 const rows=arr.map(f=>[pad(f.n)+(f.drawn?' ✓':''),mark(f.previous),f.used+' / '+f.streak,
  digits(f.before),digits(f.penalty),digits(f.score),f.ban?'—':f.beforeRank+'→'+f.rank,
  f.stage,f.singles.join('、')||'—'])
 return fold(name+'逐号评分与去向 · '+arr.length+' 个号码',
  '<p>按扣分后分数排序。用过和连用按此前主复式计算，上期开出单独标记。扣前已含走势加分，名次只计未被排除的号码。'+(settled?'号码旁 ✓ 表示本期开奖。':'')+'</p>'+
  table(['号码','上期开','用过 / 连用','扣前','扣分','扣后','名次','去向','单式序号'],rows))
}
function pairHtml(g,pairs,name,settled) {
 const dlt=g==='dlt',unit=dlt?'对':'个',count=k=>one(pairs,p=>p[k])
 const same=pairs.filter(p=>p.aligned),keys=dlt?'奇偶、大小、和值、跨度':'奇偶、大小、号码'
 const labels=arr=>arr.map(p=>p.nums.map(pad).join('+')).join('、')||'无'
 const note=pairs[0].aligned===null?'有并列或无样本的形态，未合并判断。':
  '同时符合'+keys+'各自首选的'+(dlt?'配对':'蓝球')+'共 '+same.length+unit+'（'+labels(same)+'），主复式覆盖 '+one(same,p=>p.comp)+unit+'，计入三单式后共覆盖 '+one(same,p=>p.covered)+unit+'。'
 const row=p=>[p.nums.map(pad).join('+')+(p.drawn?' ✓':''),mark(p.big),mark(p.mid),mark(p.comp),
  p.singles.join('、')||'—',p.aligned===null?'未评':mark(p.aligned),p.ten+' / '+p.thirty,p.miss??'未见']
 const used=count('covered')
 return '<h3>'+name+'覆盖 '+used+' / '+pairs.length+'</h3><p>大底可组成 '+count('big')+unit+'，精选 '+count('mid')+unit+'，主复式 '+count('comp')+unit+'，另有单式补充 '+(used-count('comp'))+unit+'。'+(dlt?'同在一个号码池里，只有同时出现在一注里才计入实际覆盖。':'')+'</p><p>'+note+'</p>'+
  fold('查看全部 '+pairs.length+unit+name+(dlt?'配对':'号码'),
   '<small>近 10 / 30 和遗漏均截至基期。'+(dlt?'后区按同期开奖的一整对计算。':'')+(settled?'号码旁 ✓ 为本期开奖。':'')+'“符合”指同时满足上述各项首选。</small>'+
   table(['号码','大底','精选','复式','单式序号','符合','近 10 / 30','遗漏'],pairs.map(row)))
}
export function diag74(g,H,record){
 if(!['dlt','ssq'].includes(g)||!Array.isArray(H)||record?.game!==g)throw Error('缺少本彩种的有效原档')
 const current=record.policy===RULE75
 const run=current?verify75(record,H):verify69(record,H)
 if(!run)throw Error('原档与基期数据不一致，暂停覆盖核对')
 verify62(record,H)
 const {plan,facts}=run,i=H.findIndex(t=>t.issue===record.baseIssue),past=H.slice(i,i+record.window)
 const settled=record.status==='settled',actual=settled?H[i-1]:null
 const names=titles62[g]
 const shapes=sidesOf(s=>shapeAudit(g,s,plan,record.shape62,actual))
 const zeros=sides.flatMap(s=>Object.keys(shapes[s]).filter(k=>shapes[s][k].covered===0).map(k=>names[s]+captions62[k]+' '+shapes[s][k].lead[0]))
 const numbers=sidesOf(s=>numberAudit(facts[s],past,s,plan,actual))
 const pairs=extraAudit(g,past,plan,actual,shapes.extra)
 const hit=t=>sidesOf(s=>hits(t[s],actual[s]))
 const match=settled?[plan.big,plan.mid,plan.comp,...plan.singles].map(hit):null
 const summary={plan,settled,zeros,shapes,numbers,pairs,hits:match}
 const fmtHit=t=>t.main.length+'+'+t.extra.length
 let html='<h2>原单覆盖核对</h2><p>以 '+record.baseIssue+' 期为基期，按开奖前的原始评分和号码核对。'+(settled?'已结算 '+actual.issue+' 期。':'尚未结算。')+'</p>'
 if(settled){
  const tally=match.map((t,j)=>[['大底','精选','主复式','单式 1','单式 2','单式 3'][j],fmt(t.main)||'—',fmt(t.extra)||'—',fmtHit(t)])
  const loss=sides.flatMap(s=>numbers[s].filter(f=>f.drawn).map(f=>[names[s]+pad(f.n),f.stage,f.rank??'—',digits(current?f.score:f.penalty),f.singles.join('、')||'—']))
  html+='<p><strong>大底 '+fmtHit(match[0])+' → 精选 '+fmtHit(match[1])+' → 主复式 '+fmtHit(match[2])+'</strong></p>'+
   fold('查看命中与每个开奖号的去向',table(['层级',names.main,names.extra,'命中'],tally)+
   '<p>大底和精选按号码交集计数，只有主复式展开的单注与三组单式参与核奖。</p>'+
   table(['开奖','去向','排名',current?'得分':'旧版扣分','单式序号'],loss))
 }
 html+='<h3>形态与实际组合</h3><p>'+(zeros.length?'<strong>主复式没有覆盖</strong>　'+zeros.join('、')+'。':'有唯一首选的形态，主复式各有至少一组覆盖。')+'</p>'+
  '<small>按与上期同形态的历史转移分别取出现次数最多的一项。覆盖按各区独立组合计数，非整张票注数。并列时按顺序列出，未计入缺口。质合比依次统计质数、合数和 1。'+(settled?'开奖列 ✓ 表示符合唯一首选。':'')+'</small>'+
  sides.map(s=>shapesHtml(names[s],s,shapes[s],settled)).join('')+pairHtml(g,pairs,names.extra,settled)
 const high=sides.flatMap(s=>numbers[s].filter(f=>f.rank&&f.rank<=plan.comp[s].length&&!f.comp).map(f=>names[s]+pad(f.n)+'（第 '+f.rank+'）'))
 html+=(current?
  '<h3>按开奖评分</h3><p>历史推荐不参与评分或筛选。主复式最多选取 2 个上期开出的'+names.main+'，'+names.extra+'保留奇偶搭配。同一期三组单式分散覆盖。</p><a href="./explain75.html?game='+g+'">本期评分与缩水细节 ›</a>':
  '<h3>历史轮换规则 · 推荐复用与上期开奖</h3><p>最近 '+record.memory69.length+' 份主复式每用一次扣 0.12 分，连续使用从第 2 次起再各扣 0.06 分。'+names.main+'还受分区、奇偶、大小、冷热和重号限制。'+names.extra+'另有奇偶与复用限制。</p>')+
  (high.length?'<p>评分进入相应区名额以内、仍未进入主复式的号码有 '+high.join('、')+'。</p>':'')+
  sides.map(s=>numbersHtml(names[s],numbers[s],settled,current)).join('')+
  '<small>评分不代表开奖概率。覆盖核对不会改写原单，也不会自动补号。</small>'
 return {html:'<div class="diag74">'+html+'</div>',summary}
}

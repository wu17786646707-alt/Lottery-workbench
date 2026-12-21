import {stats54} from './stats54.js'
import {fair52} from './gate52.js'
import {verify54,RULE54} from './live54.js'
import {drawDeadline} from './issue-context.js'
const modes=['A','G','X','M','O','R']
const names={A:'V18.53 主方案',G:'A 取消锁胆',X:'B 冷热分组',M:'C 只改缩水',O:'仅改大底',R:'仅改副区'}
const labels=['大底','精选','复式','单式']
const pct=(x,n)=>n?(100*x/n).toFixed(2)+'%':'—'
const ns=a=>a.map(n=>String(n).padStart(2,'0')).join(' ')
const table=(h,b)=>'<div class="sc54"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+b.map(q=>'<tr>'+q.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const fold=(t,b)=>'<details><summary>'+t+'</summary>'+b+'</details>'
const ticket=t=>'<span class="r54">'+ns(t.main)+'</span>　<span class="b54">+ '+ns(t.extra)+'</span>'
const hits=(t,d)=>['main','extra'].map(k=>t[k].filter(n=>d[k].includes(n)).length).join('+')
const deduce=(t,d)=>[d,...t.slice(0,3)].map((p,i)=>['main','extra'].map(s=>p[s].filter(n=>d[s].includes(n)&&!t[i][s].includes(n))))
export function tracker54(g,records,rows,now=Date.now()){
 const raw=records.filter(r=>r.game===g&&r.joint?.rule===RULE54&&r.status==='settled')
 const count=new Map()
 for(const r of raw)count.set(r.targetDate,(count.get(r.targetDate)||0)+1)
 const view=raw.sort((a,b)=>b.targetDate.localeCompare(a.targetDate)).slice(0,30)
 const valid=view.filter(r=>count.get(r.targetDate)===1&&drawDeadline(g,r.targetDate)<now&&verify54(r,rows))
 return {valid,invalid:view.length-valid.length}
}
function future(g,records,rows){
 const {valid,invalid}=tracker54(g,records,rows)
 const k=g==='ssq'?6:5
 let text='<h3>安装后的真实记录</h3><p>最近 30 份新版结算记录中，已复核 '+valid.length+' 期。'+(invalid?'未通过核对 '+invalid+' 份，均未计入。':'')+'</p>'
 if(!valid.length)return text+'<p>首份新方案在开奖前锁定、开奖后核对。此前已锁定的方案沿用原档，不用回测补成绩。</p>'
 const totals=modes.slice(0,4).map(key=>[names[key],...labels.map((_,i)=>valid.filter(r=>r.hits54[key][i].join('+')===k+'+'+(7-k)).length)])
 return text+table(['两区全中',...labels],totals)+valid.map(r=>fold(r.actual.issue+' 期 · '+r.hits54.G.map(x=>x.join('+')).join(' → '),'<p>开奖　'+ticket(r.actual)+'</p>'+modes.slice(0,4).map(n=>fold(names[n],stages54(r.joint.lab54.sets[n],r.actual))).join(''))).join('')
}
export function stages54(chain,d){
 const loss=deduce(chain,d)
 return chain.map((t,i)=>{
  const lost=loss[i].map((q,j)=>q.length?(j?'副区 ':'主区 ')+ns(q):'').filter(Boolean)
  return '<div class="leg54"><div><b>'+labels[i]+' '+t.main.length+'+'+t.extra.length+'</b><strong>'+hits(t,d)+'</strong></div>'+ticket(t)+'<small>'+(lost.length?(i?'此步丢掉 ':'未进大底 ')+lost.join('，'):'无新增漏号')+'</small></div>'
 }).join('')
}
export function replay54(z){
 const q={A:z.a,G:z.g,X:z.x,M:z.m}
 return '<p>开奖　'+ticket(z.d)+'</p>'+table(['命中数',...labels],modes.slice(0,4).map(k=>[names[k],...q[k].map(t=>hits(t,z.d))]))+modes.slice(0,4).map(k=>fold(names[k]+' · 每层号码和漏号',stages54(q[k],z.d))).join('')
}
export function report54(g,records=null,rows=null){
 const s=stats54[g],base=s.stats.A,a=s.stats.G,ss=g==='ssq',tag=ss?'蓝球':'后区两码'
 const area=ss?'红球':'前区'
 const tally=z=>table(['两区全中',...labels],modes.map(key=>[names[key],...z[key].map(t=>t.all)]))
 const first='<div class="caps54">V18.54　/　'+(ss?'双色球':'大乐透')+'　·　同规模对照</div><h2>大底命中后，精选还留下多少</h2>'+
 '<div class="rate54">'+['G','X','M'].map(k=>'<div><em>'+names[k]+'</em><b>'+s.stats[k][1].all+' / '+s.stats[k][0].all+'</b><small>'+pct(s.stats[k][1].all,s.stats[k][0].all)+'</small></div>').join('')+'</div>'+
 '<p>分母为大底同时覆盖全部'+(ss?'红球和蓝球':'前区和后区')+'的期数，分子为精选仍全覆盖的期数。各组大底可能不同。</p>'+
 '<p>初始 60 期后，从 '+s.start+' 至 '+s.until+' 共 '+s.n+' 期。每期只用更早的开奖。下表为历史模拟，未计入公开战绩。</p>'+tally(s.stats)+
 '<p class="point54">A 主复式两区全中 '+a[2].all+' 期。'+(ss?'C 的小池仅在 2014071 期覆盖 6+1，那是事后模拟，未作为主复式。':'C 的精选从 2 期增加到 6 期，最后约三分之一的样本中为 0 期。')+'没有证据表明头奖概率已提高。</p>'
 const rules='<h3>三组怎样选</h3><p>A 沿用 V18.53 主方案的大底和副区。删去金胆保护，强号可被替换。B 先在两区按近 10 期冷热人数比例分配大底和精选，C 从 A 的大底开始，采用 B 的缩水。只展示 A 主复式和三人各一注，B、C 小池仅用于研究。三人可以重号。</p>'+
 '<p>B、C 对 10、20、30 期频次排名分别给 20%、25%、35%，两段 10 期变化与图形各占 10%。三个窗口重叠。分组取整后，剩余名额先分给余数最大的组。同分按组内候选分数与号码处理。正式排除在分组前执行。</p>'+
 '<p>三组均参考奇偶、大小、和值、跨度与分区。B、C 的精选在组内换号，复式放开冷热配额，展开全部红球或前区子组合比较形态。组合共现须通过增强及多重检验，才参与加分。</p>'+
 '<p>另设两项对照。只改大底后按原规则缩号，或只替换副区、主区保持不变。各项都用相同名额，统计中不合并不同方案的命中。</p>'
 const detail=fold('哪些期被救回，哪些期被换丢',table(['相较前版','大底增','大底失','精选增','精选失'],modes.slice(1).map(k=>[names[k],...s.stats[k].slice(0,2).flatMap(t=>[t.add,t.lost])]))+'<p>同一期间，前版没有全中而新版全中计入新增，反向计入损失。以下只看时间靠后的 '+Math.ceil(s.n/3)+' 期，仍属于开发样本。</p>'+tally(s.late))
 const bySide=fold('分别核对两区全中与同规模理论期望',labels.map((l,i)=>'<h4>'+l+'　随机两区全中期望 '+(s.n*fair52(g,i)).toFixed(4)+' 期</h4>'+table(['规则',area+'全中',tag+'全中','同时'],modes.slice(0,4).map(k=>{const t=s.stats[k][i];return [names[k],t.main,t.extra,t.all]}))).join('')+'<p>假设各期独立且抽取均匀，两区全中概率是两区可覆盖组合数的乘积除以全部合法组合数。精选在大底已全中时的随机保全率约为 '+pct(fair52(g,1),fair52(g,0))+'。</p>')
 const bands=['main','extra'].map((k,i)=>{
  const labels=i&&ss?['0 次','1 次','至少 2 次']:['0 次','1 至 2 次','至少 3 次']
  return '<h4>'+(i?tag:area)+' · 近 10 期</h4>'+table(['出现','A 入池','B 入池','下期开出'],s.bands[k].map(([n,a,b,d],i)=>[labels[i],pct(a,n),pct(b,n),pct(d,n)]))
 }).join('')
 const [old,latest]=s.singles
 const blue='<h3>三组单式能否保住'+tag+'</h3>'+table(['三单合看','副区全同','至少一注副区全中','整注全中'],[old,latest].map((q,i)=>[i?'V18.54':'V18.53',q.same,q.blue,q.full]))+
 '<p>统计单位为期。'+(ss?'三注至少一注选中蓝球计一次。':'要求同一注里两个后区都中，不能跨注拼接。')+'副区覆盖变化不代表整注更准。在列出的注数相同时，前后版本平均每期去重后覆盖 '+(old.unique/s.n).toFixed(2)+' 和 '+(latest.unique/s.n).toFixed(2)+' 种完整组合，包含主复式。</p>'
 return '<section class="report54" data-ver54="'+g+'">'+first+detail+bySide+fold('查看分组配额与缩水规则',rules)+'<h3>冷热分组改变了哪些入池机会</h3>'+bands+'<p>分母是该组所有号码在每个待测期出现的候选次数，包含被正式排除的号码。C 和 A 大底一致。</p>'+blue+(records?future(g,records,rows):'')+'</section>'
}

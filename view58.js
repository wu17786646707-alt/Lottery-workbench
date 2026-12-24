import {escapeHTML as esc,pad} from './core.js'
import {score47} from './combo47.js?v=18.48'
import {variants58,diff,parts} from './retain58.js'
import {tentativeIssue} from './issue-context.js'
import {stats58} from './stats58.js'
const code=i=>'ABC'[i]
export const showIssue=(g,i)=>g==='dlt'?String(i).slice(-5):String(i)
const fmt=a=>a?.length?a.map(pad).join(' '):'—'
const num=x=>x.toLocaleString('zh-CN')
const sides=g=>g==='dlt'?['前区','后区']:['红球','蓝球']
const kOf=g=>g==='ssq'?6:5
const target=g=>g==='ssq'?'6+1':'5+2'
const kinds=['主大底','主精选','主复式','单式 A','单式 B','单式 C']
const grid=items=>'<div class="grid">'+items.map(([title,n])=>'<div><small>'+title+'</small><b>'+n+'</b></div>').join('')+'</div>'
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.split('|').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const fold=(s,b)=>'<details><summary>'+s+'</summary>'+b+'</details>'
export const article=(k,t,b)=>'<article><span class="kicker">'+k+'</span><h2>'+t+'</h2>'+b+'</article>'
const note=(s,a=false)=>'<aside'+(a?' class="amber"':'')+'>'+s+'</aside>'
const balls=(q,d)=>'<span class="nums">'+parts.map((s,i)=>q[s].map(n=>'<i class="'+(i?'rear':'front')+(d?(d[s].includes(n)?' hit':' dim'):'')+'">'+pad(n)+'</i>').join('')).join('<u>+</u>')+'</span>'
const ticket=(txt,t,d)=>'<div class="ticket"><div>'+txt+(d?'<em>'+score47(t,d).join('+')+'</em>':'')+'</div>'+balls(t,d)+'</div>'
const full=(z,i)=>z.met[i]?'是':'否'
const pct=(x,y)=>y?(100*x/y).toFixed(2)+'%':'—'
const sub=(a,b)=>a.length&&b.length?fmt(a)+' → '+fmt(b):'不变'
const delta=(v,t,g)=>parts.map((s,i)=>{const a=diff(v[s],t[s]),b=diff(t[s],v[s]);return a.length?sides(g)[i]+' '+sub(a,b):''}).filter(Boolean).join('，')||'不变'
function repairCard(g,z,d){
 const u=z.repair,v=z.plans.V.plan,orig=[v[3],...z.bc]
 const desc=u.after-u.before
 const msg=u.skipped.length?'原单 '+u.skipped.map(code).join('、')+' 与已有整注完全相同。':'原单已无整注重复。'
 const changed=u.edits.map(e=>ticket('原单 '+code(e.i)+(e.inside?' · 已包含在主复式中':' · 与已有单式相同'),orig[e.i],d)+ticket('独立试算 '+code(e.i)+' · '+sides(g)[Number(e.s==='extra')]+' '+pad(e.out)+' → '+pad(e.add),u.slots[e.i],d)+fold('核对 '+code(e.i)+' 的候选来源','<p>原单所属的精选池中可用的'+sides(g)[Number(e.s==='extra')]+'为 '+fmt(e.pool)+'。只在原单重复时，比较替换一个号码后得到的整注，排除已有组合并优先选择排序分增量最大的候选。</p>')).join('')
 return article('01　同注核验 · 独立试算',desc?'原有 '+u.before+' 种全部保留，另覆盖 '+desc+' 种':'整注覆盖未变化',
 grid([['每套注数',u.total],['原单种数',u.before],['试算种数',u.after]])+
 note(msg+(desc?' 只动重复的单式。主复式和其他不同整注全部保留。':' 没有为拉开差异而改号。'))+changed+
 fold('展开同注核验后的完整一套',ticket('主复式 · 不变',v[2],d)+u.slots.map((t,i)=>ticket('单式 '+code(i),t,d)).join(''))+
 '<p>只看前后区完全相同的整注。相同前区搭配不同副区会分别核对。两套互为对照，不叠加。减少重复会改变重复中奖时的倍数。</p>')
}
function reasons(g,z){
 const f=(s,n)=>z.facts[Number(s==='extra')][n-1]
 const facts=(s,n)=>{const a=f(s,n);return [pad(n),...a.slice(0,4),(a[4]/10000).toFixed(4)]}
 const txt=z.tied.length>1?'最低频并列 '+fmt(z.tied)+'。原规则按号码排序排除 '+pad(z.old)+'，并列复选让它重新参与竞争。':'本期没有最低频并列，沿用原筛选。'
 const b=z.moves.J.map(m=>{
  const label=sides(g)[Number(m.s==='extra')]
  return '<h3>'+kinds[m.i]+' · '+label+'　'+(m.take?'换出 '+pad(m.out)+'，换入 '+pad(m.add):'保留 '+pad(m.out))+'</h3>'+
   table('号码|10期|20期|30期|遗漏|排序分',[facts(m.s,m.out),facts(m.s,m.add)])+
   (m.carried?'<p>被替换号码也在原复式中，新候选同时通过复式评分检查。</p>':'')+
   (m.inherit?'<p>上一层已失去原号码，子池同步调整。</p>':'')
 }).join('')
 return '<p>'+txt+'</p>'+table('副区号|10期|20期|30期|遗漏|排序分',z.tied.map(n=>facts('extra',n)))+b+'<p>上表记录尝试过程，分数仅供排序。若整注种数变化，三项试算退回原单。'+(z.blocked.includes('J')?'本期已退回。':'本期无此回退。')+'</p>'
}
export function compare58(g,z,d){
 const v=z.plans.V.plan,w=z.plans.J
 const changes=table('层级|相对原主线的变化',w.plan.map((t,i)=>[kinds[i],delta(v[i],t,g)]))
 const metrics=fold('查看每项独立试算',Object.keys(variants58).map(id=>{
  const a=z.plans[id]
  return '<h3>'+variants58[id]+(z.blocked.includes(id)?' · 已退回原单':'')+'</h3>'+a.plan.map((p,i)=>ticket(kinds[i],p,d)).join('')
 }).join('')+'<p>所有对照均沿用原单 B、C。强制补频次只作为旧规则对照。</p>')
 return article('02　独立检验 · 固定 '+z.count+' 种整注','副区、精选、补位分开看',
 '<p>本组和上方的整注核验分开计算。每套都与原主线有相同的整注种数，使用原单 B、C。</p>'+changes+
 fold('查看三项合用的全部号码',w.plan.map((p,i)=>ticket(kinds[i],p,d)).join('')+z.bc.map((p,i)=>ticket(kinds[i+4],p,d)).join('')+w.branch.map((p,i)=>ticket(i?'补位精选':'补位大底',p,d)).join(''))+
 fold('逐个核对换号依据',reasons(g,z))+metrics+
 '<p>三项合用未证明可提高同注全中率，保留为单独试算。上版的强制补频次不参与本组新算法。</p>')
}
export function now58(g,r,p,source){
 const z=p.data,v=z.plans.V.plan
 const issue=showIssue(g,tentativeIssue(r.baseIssue,r.targetDate)),time=new Date(Date.parse(p.stamp)+28800000).toISOString().slice(0,16).replace('T',' ')
 return article('原单 '+esc(r.id)+' · 试算 '+esc(p.ref),'预计第 '+esc(issue)+' 期 · '+esc(r.targetDate),
 ticket('锁定主复式',v[2])+[v[3],...z.bc].map((t,i)=>ticket('原单 '+code(i),t)).join('')+fold('查看原单的两条选号路径',ticket('主大底',v[0])+ticket('主精选',v[1])+ticket('补位大底',z.plans.V.branch[0])+ticket('补位精选',z.plans.V.branch[1]))+
 '<p>基于第 '+esc(showIssue(g,r.baseIssue))+' 期及以前。'+(source==='cross-checked'?'基期已交叉核对。':'基期在网站中标注为单源，待复核。')+'试算记录时间为北京时间 '+time+'。开奖后按原单与各组分别复核。</p>')+repairCard(g,z)+compare58(g,z)
}
function losses(g,a){
 const labels=['大底已漏','精选缩掉','复式缩掉','主精选共漏','补位精选接住','最终 A 留下','A 再丢失']
 const keys=['outside','cut','toSmall','missed','caught','kept','lost']
 return table('阶段|'+sides(g).join('|'),keys.map((q,i)=>[labels[i],...a.loss.map(l=>fmt(l[q]))]))
}
export function case58(g,d,z,out,mode){
 const a=out.V,j=out.J
 const body=balls(d)+table('层级|原主线|三项合用',kinds.map((s,i)=>[s,a.hits[i].join('+'),j.hits[i].join('+')]))+
 table('同注检验|原主线|仅去整注重复|三项合用',[0,1,2].map(n=>[(n?'至少 ':'')+(kOf(g)-n)+'+'+(7-kOf(g)),...[a,out.D,j].map(v=>full(v,n))]))+
 '<h3>原主线漏号去向</h3>'+losses(g,a)+fold('三项合用的漏号去向',losses(g,j))+
 fold('查看原主线和补位号码',a.hits.map((h,i)=>ticket(kinds[i],[...z.plans.V.plan,...z.bc][i],d)).join('')+z.plans.V.branch.map((p,i)=>ticket(i?'补位精选':'补位大底',p,d)).join(''))+
 '<p>大底、精选仅计池内覆盖。补位接住的球未必同注命中，后两行只跟踪主精选遗漏且由补位精选接住的号码。</p>'
 return article(mode,'第 '+esc(showIssue(g,d.issue))+' 期 · '+esc(d.date),body)+fold('展开整注与三项独立对照',repairCard(g,z,d)+compare58(g,z,d))
}
const actual=(g,i)=>i+'+'+(7-kOf(g))
export function study58(g){
 const data=stats58[g],a=data.all,k=kOf(g),q=a.repair,v=a.variants.V,j=a.variants.J
 const stage=(i,t)=>t.pair[i][0]
 const row=(name,r)=>[name,...r.pair.slice(0,6).map(p=>p[0])]
 const first=article('从第 '+showIssue(g,a.start)+' 期至第 '+showIssue(g,a.end)+' 期','逐期回算 '+num(a.n)+' 期',
 '<p>前 60 期用于准备数据。按每个目标期之前的全部开奖分别重算。历史回算与开奖前留档分栏统计。</p>'+
 grid([['重复期数',q.changed],['新增组合累计',q.added],['全中期数',q.met[0]]])+
 '<p>仅处理整注重复时，'+q.changed+' 期共补入 '+q.added+' 种，原来每期已覆盖的组合全部保留。按期累计的不同整注数从 '+num(a.distinct)+' 到 '+num(q.after)+'。不跨期合并。</p>'+
 table('同注覆盖|原主线|只去整注重复',[0,1,2].map(i=>[(i?'至少 ':'')+actual(g,k-i),v.pair[i+3][0],q.met[i]]))+
 note('在公平独立开奖下，覆盖概率取决于不同整注数。每增加一种，只多覆盖全部 '+(g==='ssq'?'17,721,088':'21,425,712')+' 种可能中的一种。'))
 const main=article('所有方案均展开到同一注','相同注数、相同去重数的对照',
 table('方案|大底全齐|精选全齐|复式全齐|'+target(g)+'|≥'+actual(g,k-1)+'|≥'+actual(g,k-2),Object.entries(variants58).map(([id,name])=>row(name,a.variants[id])))+
 '<p>单位为期。后三列核对主复式展开及 A、B、C。其中“≥”表示主区至少达到该数且副区全中。没有把不同单注拼在一起。</p>'+
 '<h3>三项合用与原主线逐期比较</h3>'+table('指标|新增期数|失去期数|相同',[['大底全齐',0],['精选全齐',1],['同注全中',3],['≥'+actual(g,k-1),4],['≥'+actual(g,k-2),5]].map(([t,i])=>[t,j.pair[i][1],j.pair[i][2],a.n-j.pair[i][1]-j.pair[i][2]]))+
 '<p>三项合用有 '+j.blocked+' 期因会改变整注种数而回退到原主线，保留在分母中。</p>'+
 fold('按时间分成三段，再看最近 30 期',[...data.periods,data.recent].map((w,i)=>'<h3>'+(i===3?'最近 30 期':showIssue(g,w.start)+' 至 '+showIssue(g,w.end))+'</h3>'+table('方案|大底全齐|精选全齐|复式全齐|'+target(g)+'|≥'+actual(g,k-1)+'|≥'+actual(g,k-2),[row('原主线',w.variants.V),row('三项合用',w.variants.J)])).join('')))
 const audit=article('各环节实测','副区并列复选，能否接住漏号？',
 '<p>最低频并列共 '+a.ties+' 期。原先因号码较小被排除的候选，在复选中进入 6、4、'+(8-k)+' 码的期数依次为 '+a.trials.join('、')+'。</p>'+
 table('副区全齐|原主线|只改副区',[0,1,2].map(i=>[kinds[i],stage(i+9,v),stage(i+9,a.variants.R)]))+
 '<h3>从大底缩到精选</h3>'+table('指标|原主线|只改主区',[[sides(g)[0]+'全齐',7],['两区全齐',1]].map(([s,i])=>[s,stage(i,v),stage(i,a.variants.M)]))+
 '<h3>补位从主精选接回多少球</h3>'+table('按球累计|漏号|接住|A 留下|保留占漏号',['V','A','J'].flatMap(id=>a.variants[id].loss.map(([b,c,r],i)=>[variants58[id]+' · '+sides(g)[i],b,c,r,pct(r,b)])))+
 note('补回更多单个号码不能直接说明同注全中更容易。正式原单保留，未经验证的选号调整均单独记分。',true))
 return first+main+audit+article('复算口径','每一步按什么规则处理',
 '<p>① 原主线沿用 V18.56，原单不改。只去整注重复组只对已重复的单式，在原所属精选内逐一尝试替换一个号码，保留所有原来的不同组合。</p><p>② 副区最低频并列时，让原先被排除的并列球以近 10、20、30 期及原综合分，再和每层的末位竞争。若没有并列则沿用原规则。</p><p>③ 精选和复式各尝试至多一次换位。新候选分必须更高，且组合平均分扣除五项形态偏差的 10% 后加上已通过检验的共现加分必须改善。牵动复式时还要核对复式得分。权重是待检验的设计选择。</p><p>④ 补位 A 在主精选以外查找分数更高的候选，只与 A 中已在主精选的号码竞争，并同步调整补位池。所有同去重数对照都保留原 B、C。</p><p>回算只用于比较规则。选取方法已经看过历史案例，后续验证应以独立留档为准。</p>')
}

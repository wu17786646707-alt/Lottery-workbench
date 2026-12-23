import {stats57} from './stats57.js'
import {names57} from './experiment57.js'
import {tentativeIssue} from './issue-context.js'
import {escapeHTML as esc,pad} from './core.js'
import {key47,score47} from './combo47.js?v=18.48'
import {compact52} from './gate52.js'
const stages=['主大底','主精选','主复式','单式 A','单式 B','单式 C']
const keys=['V','T','S','Q','W','N','J']
const issue=(g,s)=>esc(g==='ssq'?s:String(s).slice(2))
const values=a=>a.map(pad).join(' ')||'无'
const line=t=>'<span class="num">'+values(t.main)+' <b>+ '+values(t.extra)+'</b></span>'
const pick=(name,t,style='')=>'<div class="pick '+style+'"><small>'+name+'</small>'+line(t)+'</div>'
const note=(message,style='note')=>'<div class="'+style+'">'+message+'</div>'
const article=(tag,title,body)=>'<article><div class="label">'+tag+'</div><h2>'+title+'</h2>'+body+'</article>'
const detail=(title,content)=>'<details><summary>'+title+'</summary>'+content+'</details>'
const table=(head,rows,at=-1)=>'<div class="table"><table><thead><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,i)=>'<tr'+(i===at?' class="active"':'')+'>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const metrics=items=>'<div class="kpis">'+items.map(([t,v])=>'<div><small>'+t+'</small><b>'+v+'</b></div>').join('')+'</div>'
const diff=(a,b)=>a.filter(n=>!b.includes(n))
const swap=(a,b)=>key47(a)===key47(b)?'未变化':values(diff(a.main,b.main))+' → '+values(diff(b.main,a.main))
const rate=(a,n)=>(a*100/n).toFixed(2)+'%'
const hit=x=>x.join('+')
const thresh=g=>g==='ssq'?['6+1','≥5+1','≥4+1']:['5+2','≥4+2','≥3+2']
const title=g=>g==='ssq'?'双色球':'大乐透'
export function current57(g,r,s,source){
 const {plans,branch,bc,diag:d}=s.data,{V,J}=plans
 const label=g==='ssq'?'红球':'前区'
 const real=r.joint.stages,abc=r.joint.review.panel.map(p=>p[3])
 const n=compact52(g,real[2],abc).unique
 const time=new Date(Date.parse(s.stamp)+28800000).toISOString().slice(0,16).replace('T',' ')
 const is56=r.policy.includes('v18.56')
 const moves=d.moves.map(([i,a,b])=>stages[i]+' '+pad(a)+' → '+pad(b))
 const version=is56?'V18.56':'V18.54'
 const paired=article(title(g)+'　预计 '+issue(g,tentativeIssue(r.baseIssue,r.targetDate))+' 期　·　'+esc(r.targetDate),
  moves.length?'复式与单式 A 分开核对':'主复式未变，核对单式 A',
  '<div class="split"><strong>'+version+' 已锁原单</strong><span class="pill">'+esc(r.id)+'</span></div>'+
  pick('原单复式',real[2])+pick('原单 A',real[3])+
  detail('查看原单大底、精选和 B / C',pick(stages[0],real[0])+pick(stages[1],real[1])+pick('原单 B',abc[1])+pick('原单 C',abc[2])+'<p>原单完整去重 '+n+' 种。</p>')+
  (!is56?note('本期锁定时间早于 V18.56。下面的基线和四项合用均为另行留档的试算。','warn'):'')+
  '<h3>V18.57 独立试验</h3><p>对照基线为 V18.56。每套完整去重 '+d.size+' 种，副区与 B、C 相同。</p>'+
  (is56?'':pick('V18.56 基线 A',V[3]))+pick('四项合用 · 复式',J[2])+pick('四项合用 · A',J[3],'focus')+
  note((moves.length?moves.join('，'):'主大底、主精选、主复式均未变化')+'。A 的'+label+'换号为 '+swap(V[3],J[3])+'。')+
  '<div class="muted">独立编号 '+esc(s.ref)+'　·　北京时间 '+time+'<br>依据 '+issue(g,r.baseIssue)+' 期及以前的记录。'+(source==='cross-checked'?'基期开奖已交叉核对。':'基期数据尚未完成独立交叉核对。')+'</div>')
 const method=article('近 10 期频次','主线各层保住了哪些号？',
  '<p>按近 10 期出现次数分组。每一对数字均为基线 → 试验，列内是保留的'+label+'个数。</p>'+
  table(['主区','0 次','1 次','2 次','≥3 次'],[['可选',...d.bins[0]],...stages.slice(0,3).map((m,i)=>[m,...d.bins[1+i].map((t,j)=>t+'→'+d.bins[4+i][j])])])+
  '<p>只有 1 次组低于按可选占比分配名额的一半（向下取整）才尝试补位。每层最多换一位，保护下一层已有号码。</p>'+
  detail('查看逐层号码',J.slice(0,3).map((t,i)=>pick('试验'+stages[i]+'　'+swap(V[i],t),t)).join('')+bc.map((t,i)=>pick('共用 '+['B','C'][i],t)).join('')))
 const active=d.active&&!d.fallback.includes('J')
 const retained=active?note('计划至少保留 '+d.quota+' 个。实际保留 '+values(d.retained[1])+'，舍去 '+values(diff(d.exclusive,d.retained[1]))+'。') :note('本期未启用候选 A，沿用基线。','warn')
 const a=article('补位与形态','补位精选里的独有号码',
  '<p>独有号指补位精选有、对应主精选没有的'+label+'。补位 A 直接从补位精选中选出，对照小池不计入注数。</p>'+
  pick('补位精选',branch[1])+
  '<p>基线独有 '+values(d.before)+'<br>试验独有 '+values(d.exclusive)+'</p>'+
  metrics([['基线 A 留下',d.retained[0].length+' / '+d.before.length],['试验 A 留下',d.retained[1].length+' / '+d.exclusive.length]])+
  '<p>基线 A 保留 '+values(d.retained[0])+'。</p>'+retained+
  '<h3>信号是否影响了排序？</h3><p>共比较 '+d.combos.toLocaleString('en-US')+' 个主区组合。基线信号分'+(d.flat[0]?'全部相同':'有区分度')+'，分级后'+(d.flat[1]?'仍相同':'有区分度')+'。</p>'+
  '<p>加入五项形态分之前，基线候选 A 排第 '+d.rank[0]+'。试验候选 A 在符合独有号下限的组中排第 '+d.rank[1]+'。两者的评分与候选范围不同。</p>'+
  detail('逐号看图形、跨期和强度',table(['号码','近10期','跨期排名','图形','强度','试验 A'],d.signals.map(([n,c,r,g,h,l,f,v])=>[pad(n),c,r+(f?' ✓':''),[g?'短':'',h?'同':'',l?'延':''].join('')||'—',v.toFixed(2),J[3].main.includes(n)?'✓':'—']))+'<p>短为近两期投射，同为前组三期有同类图形，延为近期三期延续。跨期栏打勾表示正向且进入前 1/3。强度仅作排序，未校准为概率。</p>')+
  detail('拆开看各项的候选 A',keys.map(id=>pick(names57[id],plans[id][3])).join('')+'<p>仅补频次组可能更换主复式。其他单项保持基线复式。每套独立核对。</p>')+
  ((d.fallback.length||d.protected)?note('为保持完整去重数相同，本期部分调整已回退。','warn'):''))
 return paired+method+a
}
export function historical57(g){
 const s=stats57[g],v=s.a.V,j=s.a.J,t=thresh(g)
 const list=['大底全包','精选全包','复式全包','整注 '+t[0],t[1],t[2]]
 const same=s.a.V[3][0]===s.a.J[3][0]
 const text='同一期出现多注达标只计 1 期。后两行要求副区全中，主区至少中给定个数。大底和精选只看覆盖。'
 const overview=article('历史模拟　/　'+issue(g,s.beg)+' 至 '+issue(g,s.end),'回放 '+s.n.toLocaleString('en-US')+' 期，'+(same?'全中期数未增加':'观察同注全中'),
  '<p>两彩共用相同检验方式，先观察 60 期，再逐期用开奖前的数据重算。每一期均用 V18.56 作为基线。</p>'+
  table(['指标','基线','合用','新增','损失'],list.map((l,i)=>[l,v[i][0],...j[i]]),4)+
  '<p>'+text+'</p>'+note('四项合用没有显示出稳定的整注优势。保留正式规则，试验独立留档。','warn')+
  (g==='ssq'?'<p class="muted">第 2026147 期提供了研究线索。剔除该期后，三档整注结果均不变。</p>':''))
 const loss=g==='ssq'?'2022110 期主精选已包含全部开奖号码。试验复式把 28 换成 32，最佳单注从 5+1 变成 4+1。2023124 期大底用 12 换下 17，少覆盖一个红球。':'21054 期试验 A 留下了 06，同时舍去了 17、25，后区不变。原 A 为 3+2，试验 A 为 1+2。'
 const retained=article('投入与产出','多留下号码，单个位置有变准吗？',
  metrics([['基线每个独有位置命中',rate(v[9][0],v[10][0])],['合用每个独有位置命中',rate(j[9][0],j[10][0])]])+
  table(['A 中的独有号','基线','合用'],[['累计保留数',v[10][0],j[10][0]],['累计命中数',v[9][0],j[9][0]],['未留任何独有号的期数',...s.miss],['信号分恒定的期数',...s.flat],['复式未留近10期1次号',s.empty[2],s.empty[5]]])+
  '<p>逐球核对，试验比基线多留 '+s.loss[0]+' 个命中的独有号，也失去 '+s.loss[1]+' 个。累计命中增加时，分母也随之增加。</p>'+note(loss,'warn'))
 return overview+retained+article('逐项对照','哪一步改变了同注结果？',
  table(['单独启用',...t,'A 主区≥3'],keys.map(k=>[names57[k],...[3,4,5,7].map(i=>s.a[k][i][0])]),6)+
  '<p>表中单位为期。最后一列单独看 A 的主区，不要求副区。整注三档均在每套复式、A、B、C 内逐注核对。</p>'+
  '<h3>按时间分成三段</h3>'+table(['截至期号',t[0],t[1],t[2]],s.seg.map(b=>[issue(g,b.end),...[3,4,5].map(i=>b.a.V[i][0]+' → '+b.a.J[i][0])]))+
  '<p>各列为基线 → 四项合用。各段回放使用同一套参数，历史检验仍属探索。</p>'+
  detail('评分、边界和判定口径','<p>主区基础分与近 10、20、30 期频次合成号码分。补位 A 组合保留 40% 号码分、40% 信号分和 20% 冷热结构分，另加五项形态缺口奖励。</p><p>原信号项只判断有没有。分级后短图给 0.20，前组同形与近期延续各给 0.15。跨期频次只取正向且排在前 1/3 的号码，从 0.50 按名次递减。组合取均值。</p><p>独有号下限按单式主区宽度乘独有数再除以 15，四舍五入。形态奖励系数由 0.25 降到 0.05，另设无奖励组。奇偶、大小、和值、跨度与分区均保留。</p><p>四项合用同时调整主区频次、信号、独有号下限和奖励系数。补位池与 B、C 及全部副区保持不变。若完整去重数变化，该步回退。不同注之间不能拼号。没有把历史模拟计为提前锁定记录。</p>'))
}
export function recent57(g){
 const s=stats57[g]
 return article('历史模拟　/　固定样本末 30 期','逐层查看基线与试验',
  '<p>这里的 30 期截至 '+issue(g,s.end)+' 期。之后提前留档的结果单列在上方。点击期号展开。</p>'+
  s.recent.map(([id,date,draw,a,b,u,w,n,x,y])=>detail(issue(g,id)+' 期 <span> A　'+a[3]+' → '+b[3]+'</span>',
   '<p>'+date+'　开奖 '+draw+'</p>'+table(['层级','V18.56','四项合用'],stages.map((v,i)=>[v,a[i],b[i]]))+
   '<p>基线 A　'+x+'<br>合用 A　'+y+'<br>独有命中　'+u+' → '+w+'<br>各组完整去重 '+n+' 种。</p>')).join(''))
}
export function settled57(g,rows,bad,n){
 const t=thresh(g)
 const count=(id,i)=>rows.reduce((s,x)=>s+x.r.hits57[id].met[i],0)
 return article('开奖前独立留档　/　已开奖 '+n+' 份','前瞻核对 · 有效 '+rows.length+' 期',
  (rows.length?table(['同注期数',...t],keys.map(k=>[names57[k],...[0,1,2].map(i=>count(k,i))]),6):'<p>暂时没有可核对的已开奖试验。待开奖记录不计分。</p>')+
  (bad?note('有 '+bad+' 份未通过时间、复现或完整性校验，已排除。','warn'):'')+
  rows.map(({r,source})=>{
   const a=r.hits57.V,b=r.hits57.J,real=[...r.joint.stages,...r.joint.review.panel.slice(1).map(q=>q[3])]
   return detail(issue(g,r.actual.issue)+' 期 <span>A　'+hit(a.hits[3])+' → '+hit(b.hits[3])+'</span>',
    '<p>开奖 '+line(r.actual)+'<br>原档 '+esc(r.id)+'　'+(source==='cross-checked'?'已交叉核对':'仅单一来源，结果暂记')+'</p>'+
    table(['层级','原档','基线','合用'],stages.map((l,i)=>[l,hit(score47(real[i],r.actual)),hit(a.hits[i]),hit(b.hits[i])]))+
    '<p>独有命中　'+values(a.kept)+' → '+values(b.kept)+'</p>'+
    table(['单项','复式','A'],keys.map(k=>[names57[k],hit(r.hits57[k].hits[2]),hit(r.hits57[k].hits[3])])))
  }).join(''))
}

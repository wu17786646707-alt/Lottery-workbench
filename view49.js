import {profile49} from './spread49.js'
import {similar49} from './history49.js'
import {nums47 as nums,pad47 as pad,score47,esc47 as esc} from './combo47.js?v=18.48'
import {shapeLabels,binLabel,encode,fair48} from './dist48.js'

const rate=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
const fold=(name,text)=>'<details><summary>'+name+'</summary>'+text+'</details>'
const tab=(h,data)=>'<div class="f48scroll"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
 data.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const line=(n,v)=>'<div class="f48line"><span>'+n+'</span><b>'+v+'</b></div>'
const show=q=>q.length?nums(q):'无'
const diff=(a,b)=>a.filter(n=>!b.includes(n))
const count=v=>v.gaps.reduce((a,b)=>a+b.miss.length,0)
const top=(hist)=>Object.entries(hist).sort((a,b)=>b[1]-a[1]||a[0]-b[0])
const bands=['纯排名','均衡三区','低频补位']
const bar=(name,val,limit)=>'<div class="meter49"><b>'+name+'</b><span><i style="width:'+rate(val,limit)+'"></i></span><strong>'+val+' 注</strong></div>'
const sets=(q)=>q.map(x=>x.join(' ')).join(' / ')
const grade=(g,t,d)=>{const [x,y]=score47(t,d);return g==='ssq'?y===1||x>=4:y===2||x+y>=3}
const pack=(j,g)=>[j.stages[2],...j.review.panel.map(c=>c[3])]
export function summary49(j,g,d){
 const [comp,...singles]=pack(j,g),sp=j.five.spread,q=profile49(comp,singles,g),old=profile49(comp,sp.before,g)
 const newPair=g==='ssq'?'蓝球':'后区配对'
 const cells=[['不同'+newPair,old.pairs,q.pairs],['三人共选主号',old.shared.length,q.shared.length],['未覆盖形态档',count(old),count(q)]]
 return '<div class="sum49">'+cells.map(([title,a,b])=>'<div><small>'+title+'</small><b>'+a+' → '+b+'</b></div>').join('')+'</div>'+
 '<small>左为同基准 V18.48 试算，右为 V18.49。主复式相同，共 '+q.tickets+' 注。形态档数分五项相加，不能换算成胜率。</small>'+
 (d?line('整套至少一注达到奖级',[[comp,...sp.before],[comp,...singles]].map(a=>a.some(t=>grade(g,t,d))?'有':'无').join(' → ')):'')
}
export function panels49(j,g,rows,d){
 const [comp,...singles]=pack(j,g),s=g==='ssq',x=j.five.spread,panel=j.review.panel
 const q=profile49(comp,singles,g),old=profile49(comp,x.before,g),arms=[x.arms.pure,x.arms.band,x.arms.mixed]
 const shape=fair48(g),event=d?encode(d.main,g):null
 const choices=arms.map((pool,i)=>fold(bands[i]+' · 23 码'+(d?'　命中 '+pool.filter(n=>d.main.includes(n)).length+' 个':''),
 '<p>'+nums(pool)+'</p>'+(i?'<small>较纯排名补入 '+show(diff(pool,arms[0]))+'，移出 '+show(diff(arms[0],pool))+'。</small>':''))).join('')
 const people=panel.map((c,i)=>fold('ABC'[i]+' · '+bands[i]+'　'+(d?c.map(t=>score47(t,d).join('+')).join(' → '):'查看四步取舍'),
  c.map((t,k)=>'<p><b>'+['大底','精选',i?'个人小池':'主复式','单式'][k]+'</b>　'+nums(t.main)+' ＋ '+nums(t.extra)+'</p>').join('')+
  (i?'<small>较个人纯排名大底补入 '+show(diff(c[0].main,x.roles[i].ranked))+'，移出 '+show(diff(x.roles[i].ranked,c[0].main))+'。</small>':'')+
  (i===2?'<p>本次避开 A、B 已共同选取的 '+show(j.five.notes[2].blocked)+'。</p>':'')
 )).join('')
 const roles='<section id="outer49"><div class="kicker49">大底选择</div><h2>用同一份排名比较三种筛法</h2>'+
 '<p>固定 A 的评分和排除号，只改变 23 码的取法。均衡分区按三区轮流取，低频补位留两席给近 30 期次数最少的未排除号，同频先看遗漏。</p>'+
 line('三区名额',x.arms.count.join(' ∶ '))+line('低频观察',nums(x.arms.cold))+choices+
 '<h3>实际进入选号的三条路径</h3><p>三人分别按自己的分数选取。A 负责主复式，B 大底兼顾三区，C 保留 '+nums(x.roles[2].reserve)+' 到精选，单式不强制带入。</p>'+people+'</section>'
 const pairRows=top(q.rear).map(([key,val])=>[nums(key.split('.').map(Number)),val,rate(val,q.tickets),
  d?key.split('.').filter(n=>d.extra.includes(+n)).length:'—'])
 const rear='<section id="rear49"><div class="kicker49">副区分散</div><h2>'+q.pairs+' 种'+(s?'蓝球':'后区配对')+' · 三注各补一种</h2>'+
 '<p>主复式先占 '+(s?2:3)+' 种，三人依次避开已用结果。优先避免三人共用同一球，再兼顾奇偶和候选排名。</p>'+
 tab([s?'蓝球':'后区','注数','占整套','实际命中'],pairRows)+
 line(s?'偶号 / 奇号':'双偶 / 一奇一偶 / 双奇',q.parity.slice(0,s?2:3).join(' / '))+
 (Math.max(...q.parity)/q.tickets>.8?'<p class="alert49">超过八成注数集中在同一奇偶形态。复式保留原排序，三注补位无法消除这一集中。</p>':'')+
 fold('查看副区原选与补位',tab(['研究员','原选','本版','补至精选'],x.extra.map((t,i)=>['ABC'[i],nums(t.before),nums(t.extra),show(t.added)]))+
 '<small>A 从 4 码分支。B、C 必要时从各自 6 码大底补至 4 码，同步个人小池。所有方案避开正式排除号。</small>')+'</section>'
 const concentration='<section id="team49"><div class="kicker49">研究员独立性</div><h2>三注单式共同选择的主号</h2>'+
 line('V18.48 → V18.49',show(old.shared)+' → '+show(q.shared))+
 '<p>A 保留自己的保护号。B 与 A 最多重合三枚，C 避开两人共同选取的号码。三人分别从自己的精选分支，各自最多补入一个个人小池外主号。</p>'+
 tab(['单式','与 A 重合','与 B 重合','与 C 重合'],singles.map((t,i)=>['ABC'[i],...singles.map((u,k)=>k===i?'—':t.main.filter(n=>u.main.includes(n)).length)]))+
 '<h3>整套中出现最多的主号</h3>'+top(q.main).slice(0,5).map(([n,v])=>bar(pad(+n),v,q.tickets)).join('')+
 '<small>分母为 '+q.tickets+' 注。复式自身会重复使用同一球，单式去重不能消除复式内部的集中。</small>'+
 fold('查看所有主号与副区使用次数',['main','extra'].map((part,i)=>'<h3>'+(i?'副区':'主区')+'</h3>'+top(q[part]).map(([n,v])=>bar(pad(+n),v,q.tickets)).join('')).join(''))+'</section>'
 const tag=(i,v)=>binLabel(g,i,v)
 const gaps=q.gaps.map((z,i)=>{
  const labels=v=>v.map(b=>tag(i,b)).join('、')||'无'
  const cur=event?'<p>当期 '+tag(i,event[i])+'　'+(z.miss.includes(event[i])?'整套未覆盖':z.filled.includes(event[i])?'单式补到':'复式已含')+'</p>':''
  return fold(shapeLabels[i]+'　复式缺 '+z.zero.length+' 档 · 补 '+z.filled.length+' 档',
   cur+'<p>单式新增　'+labels(z.filled)+'</p><p>整套未覆盖　'+labels(z.miss)+'</p>')
 }).join('')
 const zone=q.gaps[4],breaks=shape[4].map((v,i)=>i).filter(v=>shape[4][v]>0&&tag(4,v).split(':').includes('0'))
 const small=shape[3].map((v,i)=>i).filter(i=>shape[3][i]>0&&i<=2)
 const biased=shape[0].map((v,i)=>i).filter(i=>shape[0][i]>0&&Math.min(i,(s?6:5)-i)<=1)
 const missed=(i,a)=>a.filter(v=>q.gaps[i].miss.includes(v)).length+' / '+a.length+' 档'
 const missing='<section id="gaps49"><div class="kicker49">形态缺口</div><h2>主复式之外，单式补到了哪些档？</h2>'+
 '<p>逐组展开 '+q.groups+' 种主区组合，再加入三注单式。只列理论上存在的档位。B、C 评分中各有 14% 用来补充此前尚未覆盖的形态。</p>'+
 line('断区 · 仍缺',missed(4,breaks))+line('至多一奇或一偶 · 仍缺',missed(0,biased))+line('跨度小于 15 · 仍缺',missed(3,small))+gaps+
 '<small>同一注可以补多个维度。覆盖某个档位，不代表覆盖该档的全部号码。</small></section>'
 return roles+rear+concentration+missing+follow49(rows,g)
}
function follow49(rows,g){
 let h
 try{h=similar49(rows,g)}catch(e){return '<section><h2>历史相似期</h2><p>'+esc(e.message)+'</p></section>'}
 const results=[h.early,h.late,h.all].map((x,i)=>[['较早样本','最近三分之一','全量'][i],x.hit+'/'+x.n,x.matches,x.kept+'/'+x.balls,rate(x.kept,x.balls)])
 return '<section id="follow49"><div class="kicker49">历史相似期 · 只观察</div><h2>与此前六期至少重合三个主号</h2>'+
 line('历史出现',h.all.hit+' / '+h.all.n+' 期 · '+rate(h.all.hit,h.all.n))+
 '<p>每期只与当时的前六期比。若有多次重合，合并重合号码，每期只计一次。随后一期未开时，不纳入留存分母。</p>'+
 tab(['时段','相似期 / 全部','已跟踪','留存 / 重合号','留存率'],results)+
 '<small>单号均匀入选基准 '+rate(h.rate,1)+'。先按时间分段，再比较相似号下一期的实际留存率。相近时段互有重叠，统计不参与选号加权。</small>'+
 fold('按间隔查看重复次数',tab(['间隔','相似次数','比例','随机基准'],h.lags.map((x,i)=>[i+1+' 期',x.hit+'/'+x.n,rate(x.hit,x.n),rate(h.ref,1)])))+
 fold('最近的相似期与随后一期',h.recent.map(x=>'<p><b>'+esc(x.issue)+'</b>　'+x.matches.map(t=>'与 '+esc(t.prior)+' 重合 '+nums(t.shared)).join('，')+'<br><small>'+(x.follow?esc(x.follow.issue)+' 留下 '+show(x.follow.kept):'尚无下一期结果')+'</small></p>').join('')||'无')+
 fold('基准期全部三数组合 · '+h.triples.length+' 组','<p>从基准期 '+esc(h.basis)+' 枚举全部三数组合，查此前共同出现记录。随后一期至少保留一个记一次。事后筛选仅供描述。</p>'+tab(['三数组合','此前同出','最近同出','随后留 ≥1'],h.triples.map(t=>[nums(t.ns),t.count,esc(t.last||'—'),t.count?t.follow+'/'+t.count:'—'])))+'</section>'
}
export function report49(data,g){
 const m=(a,n)=>(a/n).toFixed(2)
 const subset=b=>{
  const rows=[['平均副区结果数','pairs',true],['平均三人共用主号','shared',true],
   ['整套副区全空期数','blank'],['至少一注副区全中','both'],['至少一注达到奖级','won'],
   ['单式累计有奖注数','singleWins'],['平均缺失形态档','missing',true],['整套头奖命中','first']]
  return tab(['指标','V18.48','V18.49'],rows.map(([label,key,avg])=>[label,...[b.old,b.current].map(v=>avg?m(v[key],b.n):v[key])]))+
   tab(['同分大底','主号平均命中','主号全含期数'],bands.map((name,i)=>[name,m(b.arms[i],b.n),b.full[i]]))
 }
 return '<h2>发布前全历史回测</h2><p>第 '+esc(data.start)+' 至 '+esc(data.end)+' 期，共 '+data.all.n+' 期。每轮仅使用当时已知开奖，前 60 期用于初始化，以上次模拟为跨期基准。主复式和注数固定，比较整套结果。</p>'+subset(data.all)+
 fold('最近三分之一 · '+data.lastThird.n+' 期',subset(data.lastThird))+
 fold('本次发布前最后 30 期',subset(data.recent))+
 '<small>按达到奖级的号码条件回算，不计奖金和收益。大底只核对主区。历史参与规则设计，分段结果仍属探索，不能据此推断中奖优势。每期 '+(g==='ssq'?59:66)+' 种不同整注，公平独立开奖下头奖覆盖不变。</small>'
}

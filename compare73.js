const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const name=g=>g==='ssq'?'双色球':'大乐透'
const pad=n=>('0'+n).slice(-2)
const stamp=t=>new Date(Date.parse(t)+8*3600000).toISOString().slice(0,16).replace('T',' ')
const when=z=>Date.parse(z.targetDate+'T'+(z.game==='ssq'?'21:15':'21:25')+':00+08:00')
const lines=p=>[p.big,p.mid,p.comp,...p.singles]
const tags=['大底','15 码精选','主复式','单式一','单式二','单式三']
const part=(a,b)=>a.filter(x=>!b.includes(x))
const pair=t=>t.main.map(pad).join(' ')+' + '+t.extra.map(pad).join(' ')
const diff=(p,q,g)=>['main','extra'].map(s=>{
 const a=part(p[s],q[s]),b=part(q[s],p[s])
 return !a.length&&!b.length?'':(s==='main'?(g==='ssq'?'红':'前'):(g==='ssq'?'蓝':'后'))+'　'+a.map(pad).join(' ')+' → '+b.map(pad).join(' ')
}).filter(Boolean).join('　')||'相同'
const row=(a,cols='td')=>'<tr>'+a.map(c=>'<'+cols+'>'+esc(c)+'</'+cols+'>').join('')+'</tr>'
const table=(head,body)=>'<div class="scroll"><table><thead>'+row(head,'th')+'</thead><tbody>'+body.map(t=>row(t)).join('')+'</tbody></table></div>'
const balls=p=>'<div class="balls">'+p.main.map(n=>'<i>'+pad(n)+'</i>').join('')+'<span>+</span>'+p.extra.map(n=>'<i class="blue">'+pad(n)+'</i>').join('')+'</div>'
const changes=z=>lines(z.original.plan).map((q,i)=>[tags[i],diff(q,lines(z.candidate.plan)[i],z.game)])
const memo=t=>t.memory.map(m=>[m.issue,pair(m)])
function audit(t,g){
 const q=t.plan
 const list=k=>table(['号','基础','斜连','扣分','大底','精选','末层','去向'],t.scores[k].map(a=>{
  const dest=a[13]?'已排除':q.comp[k].includes(a[0])?'主复式':q.mid[k].includes(a[0])?'精选':q.big[k].includes(a[0])?'大底':'池外'
  return [pad(a[0]),...a.slice(7,13).map(n=>n.toFixed(3)),dest]
 }))
 return '<details><summary>此前三份主复式与分数</summary>'+table(['期号','计算记忆'],memo(t))+'<p class="small">扣分列为原始复用扣分。各层分数已计入当层实际扣分。末层分数只参与入围号码排序。单式副区另从大底补位，去向显示主复式路径。</p><h4>'+(g==='ssq'?'红球':'前区')+'</h4>'+list('main')+'<h4>'+(g==='ssq'?'蓝球':'后区')+'</h4>'+list('extra')+'</details>'
}
export function card73(item,preview=false,hide=false){
 const z=item.frozen,o=item.outcome,g=z.game,orig=z.original,alt=z.candidate,delta=changes(z)
 const same=delta[2][1]==='相同'
 const label=o?'已核对':preview?'离线留档':Date.now()>=when(z)?'待核对':'已登记'
 const heading='<div class="line"><strong>'+name(g)+' · '+esc(z.targetIssue)+'</strong><em>'+label+'</em></div>'
 if(hide&&!o)return '<section>'+heading+'<p>当前数据与公开状态未对齐，暂停展示待开奖明细。请刷新后查看。</p></section>'
 let detail='<div class="sub">'+esc(z.targetDate)+'　·　基于 '+esc(z.base.issue)+' 期　·　原单 '+esc(z.reference)+'</div>'
 detail+='<h2>'+(same?'主复式相同':'主复式有变化')+'</h2>'
 detail+='<div class="small">'+(same?'两组共用以下主复式':'开奖前原方案')+'</div>'+balls(orig.plan.comp)
 if(!same)detail+='<div class="small">模拟方案 · 仅作比较</div>'+balls(alt.plan.comp)
 detail+='<p class="muted">'+(g==='ssq'?'只在红球选取 23 码大底时取消复用扣分。精选和主复式继续按原标准扣分。':'只在后区最后一步取消复用扣分，同时重排三组单式的后区补位。')+'</p>'
 if(o){
  const a=o.original,b=o.candidate
  detail+='<h3>开奖 '+esc(o.actual.issue)+'</h3>'+balls(o.actual)+table(['环节','原单命中','模拟命中'],tags.map((n,i)=>[n,a.pools[i].join('+'),b.pools[i].join('+')]))
  detail+=table(['展开后同注统计','原单','模拟'],[['主复式达标注数',a.compound.goal,b.compound.goal],['主复式更高档',a.compound.higher,b.compound.higher],['整套达标注数',a.whole.goal,b.whole.goal],['整套常规命中注数',a.whole.basic,b.whole.basic],['整套头奖注数',a.whole.jackpot,b.whole.jackpot]])
 }
 detail+='<h3>从原单到模拟</h3>'+table(['环节','调出 → 调入'],delta)
 for(const [n,t] of [['原单',orig],['模拟',alt]]){
  detail+='<details><summary>'+n+' · 全部号码与评分</summary>'+table(['环节','号码'],lines(t.plan).map((p,i)=>[tags[i],pair(p)]))+audit(t,g)+'</details>'
 }
 detail+='<details><summary>查看登记依据</summary><p class="small">原单生成于 '+stamp(z.originalAt)+'<br>对照登记于 '+stamp(z.at)+'，北京时间<br>规则 '+esc(alt.code)+' · V18.73<br>基期 '+esc(z.base.issue)+' · 开奖 '+esc(pair(z.base))+'<br>历史 '+esc(z.window)+' 期<br>原单算法标识 '+esc(z.policy)+'<br>历史数据摘要 '+esc(z.historyDigest)+'<br>登记摘要 '+esc(item.id)+'</p></details>'
 return '<section>'+heading+detail+'</section>'
}
export function report73(entries,g,preview=false,hide=false){
 const settled=entries.filter(z=>z.outcome),count=(key,set,stat)=>settled.filter(t=>t.outcome[key][set][stat]>0).length
 const history=entries.slice().reverse()
 const size=g==='ssq'?'8+2 与三组单式，59 注共 118 元':'7+3 与三组单式，66 注共 132 元'
 let out='<section><div class="line"><strong>'+name(g)+' · 同额对照</strong><em>'+settled.length+' 期已核对</em></div><p>'+size+'。<br>模拟只作记录，无需增加一份支出。</p>'
 if(settled.length){
  out+=table(['按期统计','原单','模拟'],[['主复式达标','compound','goal'],['主复式更高档','compound','higher'],['整套达标','whole','goal'],['整套常规命中','whole','basic'],['整套头奖','whole','jackpot']].map(([n,set,k])=>[n,count('original',set,k),count('candidate',set,k)]))
  const only=(x,y)=>settled.filter(t=>t.outcome[x].compound.goal&&!t.outcome[y].compound.goal).length
  out+='<p class="small">主复式仅模拟达标 '+only('candidate','original')+' 期，仅原单达标 '+only('original','candidate')+' 期。不同方案命中不能拼接。</p>'
 }else out+='<p class="small">暂无开奖前登记并完成核对的期次。历史回测单独存放，不计入这里。</p>'
 out+='</section>'
 if(!entries.length)return out+'<section>本彩种暂无登记。只在原单通过核验且仍未开奖时登记，不补录已开奖期次。</section>'
 if(!entries.some(t=>!t.outcome))out+='<section>当前暂无待开奖的登记。下方为已核对记录。</section>'
 return out+history.map((t,i)=>i?'<details class="archive"><summary>'+esc(t.frozen.targetDate)+' · '+esc(t.frozen.targetIssue)+' 期</summary>'+card73(t,preview,hide)+'</details>':card73(t,preview,hide)).join('')
}

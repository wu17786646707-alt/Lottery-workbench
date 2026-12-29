import {draw75,current69,evidence69,link69,method69,summary69} from './view69.js'
// The current screen reads a single published record. Candidate pools are not entries.
import {home63} from './state63.js'
import {reasons61} from './reason61.js'
import {escapeHTML as escape,pad} from './core.js?v=18.0'
import {review68,card68,summary68} from './guard68.js'
import {ticketShape62} from './trend62.js'
import {preview62} from './widget62.js?v=18.68'
const h=x=>escape(String(x))
const keys=['main','extra']
const display=(g,id)=>g==='dlt'&&/^20\d{5}$/.test(id)?id.slice(2):id
const words={ssq:['双色球','红球','蓝球'],dlt:['大乐透','前区','后区']}
const list=a=>a.map(pad).join(' ')
const plain=t=>list(t.main)+' + '+list(t.extra)
const primes=new Set([2,3,5,7,11,13,17,19,23,29,31])
const kind=n=>n===1?'01 单列':primes.has(n)?'质数':'合数'
const titleOf=t=>t.main.length+' + '+t.extra.length
const card=(name,meta,body)=>'<section class="tile61"><header><h3>'+name+'</h3><span>'+meta+'</span></header>'+body+'</section>'
function notePrime(g,t,rows){
 const red=words[g][1],count=a=>a.filter(n=>primes.has(n)).length
 const items=[...t].map((a,i)=>'<p><b>'+['主大底','主精选','主复式','单式 A','单式 B','单式 C'][i]+'</b>　'+count(a.main)+' 质 · '+a.main.filter(n=>n>1&&!primes.has(n)).length+' 合'+(a.main.includes(1)?' · 另含 01':'')+'</p>')
 const q=rows.slice(0,10).map(x=>count(x.main))
 return '<details class="fold61"><summary>'+red+'质合分布与近 10 期</summary><div>'+items.join('')+
 '<p>近 10 期由近到远，每期质数个数为 '+q.join('、')+'。01 单独计数。大底、精选和复式统计整个池，只有单式与一次开奖的个数相同。</p>'+
 '<p>质合分布供对照，未按质数个数设置硬门槛。'+(g==='ssq'?'历史 3,545 期中有 3,034 期含 1 至 3 个质数，占 85.59%，理论占比 85.42%。':'历史 2,965 期中，前区 1 至 3 个质数占 84.96%，理论占比 84.33%。')+'样本截至 2026 年 12 月 24 日。</p></div></details>'
}
const dest=(g,s,n)=>'why61-'+g+'-'+s+'-'+n
function chips(g,s,arr,style=''){
 const title=words[g][s==='main'?1:2]
 return '<span class="chips61 '+s+' '+style+'">'+arr.map(n=>'<a href="#'+dest(g,s,n)+'" data-see61 aria-label="查看'+title+' '+pad(n)+' 的选号依据">'+pad(n)+'</a>').join('')+'</span>'
}
function pool(g,t){
 return '<div class="pool61">'+keys.map((s,i)=>'<div><b>'+words[g][i+1]+'</b>'+chips(g,s,t[s])+'</div>').join('')+'</div>'+ticketShape62(g,t)
}
function line(g,t){
 return '<div class="line61">'+chips(g,'main',t.main)+'<i>+</i>'+chips(g,'extra',t.extra)+'</div>'
}
export function auditCoverage67(g,comp,singles,last){
 const k=g==='dlt'?5:6
 function expand(nums,n){
  const set=[]
  function step(arr,start){
   if(arr.length===n){set.push(arr);return}
   for(let i=start;i<nums.length;i++)step(arr.concat(nums[i]),i+1)
  }
  step([],0)
  return set
 }
 const mains=expand(comp.main,k),rears=expand(comp.extra,g==='dlt'?2:1)
 const counts=Array(k+1).fill(0),parity=Array(g==='dlt'?3:2).fill(0),seen=new Set()
 const nrep=ns=>ns.filter(n=>last.main.includes(n)).length
 const min=Math.min(...mains.map(nrep)),max=Math.max(...mains.map(nrep))
 for(const {main,extra} of [...mains.flatMap(main=>rears.map(extra=>({main,extra}))),...singles]){
  counts[nrep(main)]++
  parity[extra.filter(n=>n%2).length]++
  seen.add([...extra].sort((a,b)=>a-b).join(','))
 }
 return {min,max,counts,parity,distinct:seen.size,total:counts.reduce((a,b)=>a+b,0)}
}
function warning67(g,comp,singles,last,rotating){
 const q=auditCoverage67(g,comp,singles,last)
 const label=g==='dlt'?'后区号码对':'蓝球',desc=g==='dlt'?['双偶','一奇一偶','双奇']:['偶数','奇数']
 const all=q.parity.findIndex(n=>n===q.total)
 const a=q.min>1?'主复式每注至少带 '+q.min+' 个上期'+(g==='dlt'?'前区号':'红球')+'。':''
 const b=all>=0?q.total+' 注'+(g==='dlt'?'后区':'蓝球')+'全为'+desc[all]+'。':''
 return (a||b?'<p class="warn61">组合集中提醒　'+a+b+'</p>':'')+
 '<details class="fold61"><summary>整注覆盖 · '+q.distinct+' 种'+label+'</summary><div><p>主复式拆开后，每注含 '+q.min+' 至 '+q.max+' 个上期主区号。</p>'+
 '<p>含三张单式，按付费注数计。与上期主区重合的个数分布</p><p>'+q.counts.map((n,i)=>i+' 个重号 '+n+' 注').join(' · ')+'</p><p>'+q.parity.map((n,i)=>desc[i]+' '+n+' 注').join(' · ')+'</p><p>这里只核对组合覆盖，不改锁单。'+(rotating?link69(g):'<a href="./equal65.html?game='+g+'">查看同额调整</a>')+'</p></div></details>'
}

function slotInfo(g,p,r){
 const repeat=p.duplicates
 const caption=repeat.length?'<p class="warn61">'+repeat.map(q=>q+(p.inside.includes(q)?' 已包含在主复式中':' 与另一单式相同')).join('，')+'。重复部分未增加不同组合数。</p>':''
 const source=r.joint.lab56?.meta?.replace?'A 来自补位精选':'A 来自主复式'
 const root=p.panel[0][1],outside=p.singles[0]
 const delta=keys.map((k,i)=>{const aa=outside[k].filter(n=>!root[k].includes(n));return aa.length?words[g][i+1]+' '+list(aa):''}).filter(Boolean)
 const tip=current69(r)?'三张单式共用主区精选和副区大底，补充主复式未覆盖的'+(g==='ssq'?'蓝球。':'后区组合。'):source+(delta.length?'，其中'+delta.join('、')+' 未进主精选':'')+'。B、C 分别沿用自己的候选池。三张单式按各自号码核对。'
 return '<div class="tip61">'+tip+'</div>'+
 p.singles.map((t,i)=>'<div class="slot61"><b>单式 '+('ABC'[i])+'</b>'+line(g,t)+'</div>'+ticketShape62(g,t)).join('')+caption+
 '<p class="fine61">按原档展开 '+p.tickets+' 注，去重后共 '+p.unique+' 种。大底与精选只展示过程，不计入注数。</p>'
}
function oneReason(g,s,f){
 const side=words[g][s==='main'?1:2]
 const tag=f.ban?'规则排除':!f.big?'未进大底':!f.mid?'止于大底':!f.comp?'止于精选':'进入复式'
 return '<details class="reason61 '+s+'" id="'+dest(g,s,f.n)+'"><summary><span>'+pad(f.n)+'</span><b>'+tag+'</b><small>'+(f.rank?'第 '+f.rank+' 名':'不排名')+(f.slots?' · '+f.slots:'')+'</small></summary>'+
 '<div class="analysis61" data-title="'+side+' '+pad(f.n)+' · '+tag+'"><div class="facts61">'+
 [['近 10 期',f.ten+' 次'],['近 20 期',f.twenty+' 次'],['近 30 期',f.thirty+' 次'],['当前遗漏',f.miss+' 期']].map(([k,v])=>'<div>'+k+'<strong>'+h(v)+'</strong></div>').join('')+'</div>'+
 '<p class="summary61">'+kind(f.n)+'　'+(f.rank?'排序分 '+Number(f.score).toFixed(4)+' · 区内第 '+f.rank+' 名':'按规则先排除，不计入排序')+'</p>'+
 [['大底',f.bigWhy],['精选',f.midWhy],['复式',f.compWhy],['单式',f.slotWhy],['评分',f.scoreWhy]].map(([k,a])=>'<p><b>'+k+'</b>'+h(a)+'</p>').join('')+'</div></details>'
}
function why(g,r){
 const groups=[['未进大底',f=>!f.big],['大底中未进精选',f=>f.big&&!f.mid],['精选中未进复式',f=>f.mid&&!f.comp],['已进主复式',f=>f.comp]]
 return '<section class="tile61 index61"><header><h3>逐号查原因</h3><span>含两区全部 '+(r.main.length+r.extra.length)+' 个号</span></header>'+
 '<p class="hint61">点上方任意号码可直接看解释。下方按主线最后所在层级分组，右边的字母表示它也进入了对应单式。</p>'+
 groups.map(([name,filter],i)=>'<section class="group61"><h4>'+name+'</h4>'+keys.map((s,j)=>{
  const a=r[s].filter(filter)
  return '<div class="zone61"><b>'+words[g][j+1]+' · '+a.length+'</b>'+chips(g,s,a.map(f=>f.n),i<2?'soft61':'')+'</div>'
 }).join('')+'</section>').join('')+
 '<div class="all61"><h4>全部号码的详细依据</h4>'+keys.map((s,i)=>'<h5>'+words[g][i+1]+'</h5>'+r[s].map(f=>oneReason(g,s,f)).join('')).join('')+'</div></section>'
}
function version70(d,rec){
 const clock=new Date(Date.parse(rec.createdAt)+8*3600000).toISOString().slice(5,16).replace('T',' ')
 const prev=d.former,rep=rec.replaces,modern=draw75(rec)
 const oldTitle=['大底','精选','主复式','单式 A','单式 B','单式 C']
 const current=[...d.lock.panel[0].slice(0,3),...d.lock.singles]
 const diff=(old,nw)=>keys.map((k,j)=>{
  const gone=old[k].filter(n=>!nw[k].includes(n)),added=nw[k].filter(n=>!old[k].includes(n))
  return gone.length||added.length?words[d.g][j+1]+' '+(list(gone)||'无')+' → '+(list(added)||'无'):''
 }).filter(Boolean).join('，')||'号码相同'
 const archived=rep&&prev?'<details class="fold61" data-archive70><summary>升级前的记录 · '+h(prev.version)+' · 仅供核对</summary><div>'+
  '<p>旧编号 '+h(rep.id)+' 已归档，不再计入当期统计。已保存或已购买的号码不会改变。</p>'+
  [...prev.panel[0].slice(0,3),...prev.singles].map((t,i)=>'<p><b>原'+oldTitle[i]+'</b>　'+h(plain(t))+'<br>本期变化　'+h(diff(t,current[i]))+'</p>').join('')+'</div></details>':rep?'<p class="fine61">升级前记录尚未通过核对，请同步后再查看差异。</p>':''
 return '<section class="tile61 version70" data-policy70="'+h(rec.policy)+'"><header><h3>选号规则 '+h(d.lock.version)+'</h3><span>'+(rep?'升级后已重算':'本期已生成')+'</span></header>'+
  '<p class="fine61">基于 '+h(display(d.g,rec.baseIssue))+' 期 · 北京时间 '+h(clock)+' 生成 · 编号 '+h(rec.id)+'</p>'+
  (rep?'<p class="fine61">升级前的原单另存，已购票以票面为准。</p>':'')+archived+'<details data-origin71><summary>查看选号规则与版本</summary><p>工作台 V18.75 · 选号引擎 '+h(d.lock.version)+'。'+(modern?'正式选号只读取开奖数据，同一套号码可以连续入选。':'这里按当期原单核对，保留原有轮换规则。')+'独立试验不改变原单。</p></details></section>'
}
function current61(d,rows,rec,report){
 const g=d.g,p=d.lock,rotating=current69(rec),name=words[g][0]
 const v=rotating?evidence69(rec,rows):null
 if(rotating&&(!v||JSON.stringify(p.panel)!==JSON.stringify(rec.joint.review.panel)))return '<section class="focus61" data-ready50="paused"><p>本期记录未通过核验，请同步原档。</p></section>'
 const r=rotating?{ok:true,...v,...method69(rec)}:reasons61(rows,g,rec)
 if(!r.ok)return '<div class="tile61"><h2>等待核对</h2><p>'+h(r.error)+'</p></div>'
 const [big,mid,c]=p.panel[0]
 const info=h(name)+' · '+h(d.id)+' 期'
 const text=[info+(rotating?'　'+h(p.version):'')+'　原单 '+h(d.ref),'主复式  '+plain(c),...p.singles.map((t,i)=>'单式 '+'ABC'[i]+'  '+plain(t))].join('\n')
 const desc='<p class="hint61">'+h(r.intro)+'</p><details class="fold61"><summary>评分权重、分区和同注覆盖</summary><div>'+r.method.map(x=>'<p>'+h(x)+'</p>').join('')+'</div></details>'
 const shapes='<details class="fold61"><summary>上期到下期 · 两区形态估计</summary>'+preview62(g,rows,rec)+'</details>'
 const path='<section class="tile61 path61"><header><h3>选号依据</h3><span>截至 '+h(display(g,d.latest.issue))+' 期</span></header>'+(rotating?'':home63(g,rows,rec))+desc+shapes+notePrime(g,[big,mid,c,...p.singles],rows)+'</section>'
 return '<div class="focus61" data-ready50="locked" data-game50="'+g+'" data-ref61="'+h(d.ref)+'">'+
 '<header class="issue61"><div><div>'+h(d.date)+'　·　'+(rotating?'工作台 V18.75':'原单 '+h(d.ref))+'</div><h2>'+info+'</h2></div><b>'+(rotating?'本期已核验':'研究原档')+'</b></header>'+(rotating?version70(d,rec)+summary69(rec,d.latest,c,p.tickets,p.unique):summary68(report))+
 '<div class="layout61"><div class="main61">'+
 card('主大底',titleOf(big),pool(g,big)+'<p class="fine61">点号码查看入选、落选与评分依据。</p>')+
 card('主精选',titleOf(mid),pool(g,mid))+
 '<article class="tile61 tickets61" data-kind50="record"><header><h3>主复式</h3><span>'+titleOf(c)+'</span></header>'+pool(g,c)+
 '<div class="bottom50"><h4>三张单式</h4>'+slotInfo(g,p,rec)+warning67(g,c,p.singles,d.latest,rotating)+
 '<button type="button" class="copy61" data-copy50>'+(rotating?'复制本期方案':'复制研究原档')+'（复式和三张单式）</button><textarea hidden readonly rows="6" aria-label="原单文本">'+text+'</textarea></div></article>'+path+'</div>'+
 '<div>'+why(g,r)+card('最近收录的开奖',h(display(g,d.latest.issue))+' 期','<p class="last61">'+plain(d.latest)+'</p>'+ticketShape62(g,d.latest))+'</div></div>'+
 '<p class="foot61">名次与评分用于解释这份记录，不代表中奖概率。没有需要跟随购买的试算单。</p></div>'
}
export function render61(d,rows,rec){
 if(d.publication68?.hold)return card68(d.publication68)
 if(d.pause||!d.lock||!rec||d.ref!==rec.id||rec.status!=='pending'||rec.game!==d.g||rec.baseIssue!==rows[0]?.issue){
  return '<section class="focus61" data-ready50="paused"><div class="tile61"><h2>等待核对</h2><p>'+h(d.pause||'尚未取得本期公开锁定的原单。同步完成后再查看，等待期间不生成临时方案。')+'</p></div></section>'
 }
 const report=review68(rec,rows)
 return report.hold?card68(report):current61(d,rows,rec,report)
}
export function wire61(root){
 root.addEventListener('click',e=>{
  const anchor=e.target.closest('a[data-see61]')
  if(!anchor)return
  const source=document.getElementById(anchor.hash.slice(1)),panel=source?.querySelector('.analysis61')
  if(!panel)return
  e.preventDefault()
  const modal=document.getElementById('number61')
  if(!modal?.showModal){source.open=true;source.scrollIntoView({block:'center'});return}
  const area=modal.querySelector('[data-info61]')
  modal.querySelector('h2').textContent=panel.dataset.title
  area.replaceChildren(panel.cloneNode(true));modal.showModal();area.scrollTop=0
 })
}

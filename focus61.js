// The current screen reads a single published record. Candidate pools are not entries.
import {home63} from './state63.js'
import {reasons61} from './reason61.js'
import {escapeHTML as escape,pad} from './core.js?v=18.0'
import {ticketShape62} from './trend62.js'
import {preview62} from './widget62.js'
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
 '<p>原单只记录质合。连续形态试算会比较质合分布。'+(g==='ssq'?'历史 3,545 期中有 3,034 期含 1 至 3 个质数，占 85.59%，理论占比 85.42%。':'历史 2,965 期中，前区 1 至 3 个质数占 84.96%，理论占比 84.33%。')+'样本截至 2026 年 12 月 24 日。</p></div></details>'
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
function slotInfo(g,p,r){
 const repeat=p.duplicates
 const caption=repeat.length?'<p class="warn61">'+repeat.map(q=>q+(p.inside.includes(q)?' 已包含在主复式中':' 与另一单式相同')).join('，')+'。重复部分未增加不同组合数。</p>':''
 const source=r.joint.lab56?.meta?.replace?'A 来自补位精选':'A 来自主复式'
 const root=p.panel[0][1],outside=p.singles[0]
 const delta=keys.map((k,i)=>{const aa=outside[k].filter(n=>!root[k].includes(n));return aa.length?words[g][i+1]+' '+list(aa):''}).filter(Boolean)
 return '<div class="tip61">'+source+(delta.length?'，其中'+delta.join('、')+' 未进主精选':'')+'。B、C 分别沿用自己的候选池。三张单式按各自号码核对。</div>'+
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
function current61(d,rows,rec){
 const g=d.g,p=d.lock,r=reasons61(rows,g,rec),name=words[g][0]
 if(!r.ok)return '<div class="tile61"><h2>等待核对</h2><p>'+h(r.error)+'</p></div>'
 const [big,mid,c]=p.panel[0]
 const info=h(name)+' · '+h(d.id)+' 期'
 const text=[info+'　原单 '+h(d.ref),'主复式  '+plain(c),...p.singles.map((t,i)=>'单式 '+'ABC'[i]+'  '+plain(t))].join('\n')
 const desc='<p class="hint61">'+h(r.intro)+'</p><details class="fold61"><summary>权重、分区和换号规则</summary><div>'+r.method.map(x=>'<p>'+h(x)+'</p>').join('')+'</div></details>'
 const shapes='<details class="fold61"><summary>上期到下期 · 两区形态估计</summary>'+preview62(g,rows,rec)+'</details>'
 const path='<section class="tile61 path61"><header><h3>选号依据</h3><span>截至 '+h(display(g,d.latest.issue))+' 期</span></header>'+home63(g,rows,rec)+desc+shapes+notePrime(g,[big,mid,c,...p.singles],rows)+'</section>'
 return '<div class="focus61" data-ready50="locked" data-game50="'+g+'" data-ref61="'+h(d.ref)+'">'+
 '<header class="issue61"><div><div>'+h(d.date)+'　·　原单 '+h(d.ref)+'</div><h2>'+info+'</h2></div><b>已锁定</b></header>'+
 '<div class="layout61"><div class="main61">'+
 card('主大底',titleOf(big),pool(g,big)+'<p class="fine61">点号码查看入选、落选与评分依据。</p>')+
 card('主精选',titleOf(mid),pool(g,mid))+
 '<article class="tile61 tickets61" data-kind50="record"><header><h3>主复式</h3><span>'+titleOf(c)+'</span></header>'+pool(g,c)+
 '<div class="bottom50"><h4>三张单式</h4>'+slotInfo(g,p,rec)+
 '<button type="button" class="copy61" data-copy50>复制已锁定的复式和三张单式</button><textarea hidden readonly rows="6" aria-label="原单文本">'+text+'</textarea></div></article>'+path+'</div>'+
 '<div>'+why(g,r)+card('最近收录的开奖',h(display(g,d.latest.issue))+' 期','<p class="last61">'+plain(d.latest)+'</p>'+ticketShape62(g,d.latest))+'</div></div>'+
 '<p class="foot61">名次与评分用于解释这份记录，不代表中奖概率。没有需要跟随购买的试算单。</p></div>'
}
export function render61(d,rows,rec){
 if(d.pause||!d.lock||!rec||d.ref!==rec.id||rec.status!=='pending'||rec.game!==d.g||rec.baseIssue!==rows[0]?.issue){
  return '<section class="focus61" data-ready50="paused"><div class="tile61"><h2>等待核对</h2><p>'+h(d.pause||'尚未取得本期公开锁定的原单。同步完成后再查看，等待期间不生成临时方案。')+'</p></div></section>'
 }
 return current61(d,rows,rec)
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

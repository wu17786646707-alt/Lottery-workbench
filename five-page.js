import {decide54,verify54,RULE54} from './live54.js'
import {shapes51} from './audit51.js'
import {summary49,panels49,report49} from './view49.js'
import {metrics49} from './metrics49.js'
import {RULE49,profile49} from './spread49.js'
import {board50} from './board56.js?v=18.56'
import {shapeLabels,encode,binLabel,fair48} from './dist48.js'
import {issueContext} from './issue-context.js'
import {decide49,prior48} from './five48.js'
import {ticketBlock48,analysis48,verify48,game48,moves48} from './view48.js'
import {score47,esc47,ticket47,combinations47,consecutive47} from './combo47.js?v=18.48'
const $=id=>document.getElementById(id)
const args=new URLSearchParams(location.search)
const snapshot=typeof PACK48!=='undefined'
let g=args.get('game')==='dlt'?'dlt':'ssq',history,log,health,rows,ctx,idx,version=0
const cache=new Map()
function refresh(){
 ctx=issueContext(g,rows,log)
 if(!ctx.canRecommend||health?.games?.[g]?.latestIssue>rows[0].issue||ctx.baseIssue!==rows[0].issue)throw Error('已到开奖核对时间或基准滞后，暂停下期方案。请更新数据，仍可查看历史。')
}
// 当前期仅允许查看首页使用的同一份已核验锁档。未锁定时不在旧页面推算第二套。
function pending61(){
 refresh()
 const record=ctx.record
 const back='<a href="./index.html?game='+g+'">返回本期查看完整方案 ›</a>'
 if(!record||!record.joint||record.actual||!(Date.parse(record.createdAt)<=Date.now())){
  $('status48').textContent='等待核对本期原档。'
  $('result48').innerHTML='<section>'+back+'</section>'
  return
 }
 const saved=board50(g,rows,log,health)
 if(saved.pause||!saved.lock||saved.ref!==record.id)throw Error(saved.pause||'原单未通过核对，已停止展示。')
 const comp=saved.lock.comp,dims=record.joint.retention?.dims
 const variants=combinations47(comp.main,g==='ssq'?6:5).map(a=>encode(a,g))
 const prev=encode(rows[0].main,g),fair=fair48(g)
 const details=shapeLabels.map((label,i)=>{
  const counts=fair[i].map(()=>0)
  for(const v of variants)counts[v[i]]++
  const d=dims?.[i],active=d?.active&&d.from===prev[i]
  const dist=fair[i].map((p,t)=>active?(d.counts[t]+100*p)/(100+d.n):p)
  const hi=dist.indexOf(Math.max(...dist)),major=Math.max(...counts)
  const tops=counts.flatMap((n,t)=>n===major?[binLabel(g,i,t)]:[])
  const freq=binLabel(g,i,hi)+' · '+(100*dist[hi]).toFixed(1)+'%'
  return '<tr><th>'+label+'</th><td>'+binLabel(g,i,prev[i])+'</td><td>'+freq+'<br><small>'+(active?'条件转移':'理论分布')+'</small></td><td>'+tops.join('、')+'<br><small>'+(tops.length>1?'各 ':'')+major+' 组</small></td></tr>'
 }).join('')
 $('status48').textContent='依据 '+rows[0].issue+' 期，预计 '+saved.date+' 开奖。'
 $('result48').innerHTML='<section data-ready48 data-locked61><span class="f48badge">原单 '+esc47(saved.ref)+'</span><h2>'+game48(g)+' · 预计 '+esc47(saved.id)+' 期</h2>'+
  '<p>主复式　<b>'+ticket47(comp)+'</b></p><p>'+back+'</p></section>'+
  '<section><h2>主复式的五项形态</h2><p>主区拆为 '+variants.length+' 种组合，每组只计一次。右列是各项最常见的形态，可能分属不同组合。</p>'+
  '<div class="f48scroll"><table><thead><tr><th>形态</th><th>上期</th><th>参考峰值</th><th>主复式中最多</th></tr></thead><tbody>'+details+'</tbody></table></div>'+
  '<p>按奇比偶、大比小统计，'+(g==='ssq'?'17 起为大，三区按 01–11、12–22、23–33 划分。':'18 起为大，三区按 01–12、13–24、25–35 划分。')+
  '未启用条件转移时参考理论分布。参考值只对应单项形态，不代表中头奖的概率。</p></section>'
}
function compute(i){
 if(!Number.isInteger(i)||i<1||!rows[i-1])throw Error('仅回放已开奖期次。')
 const key=g+'-'+i
 if(cache.has(key))return cache.get(key)
 const past=rows.slice(i),base=past[0],d=rows[i-1],id=d.issue
 const lock=log.records.find(r=>r.game===g&&r.baseIssue===base.issue&&r.targetDate===d.date&&r.status==='settled'&&r.joint)
 if(!consecutive47(rows.slice(Math.max(0,i-1),i+60).reverse(),g))throw Error('期次不连续，停止复算。')
 if(lock&&d&&lock.actual&&ticket47(lock.actual)!==ticket47(d))throw Error('锁定记录与开奖不符。')
 const official=lock?.joint?.rule===RULE49
 let run
 if(official)run=verify48(lock,past)
 else run=decide49(past,g,{previous:prior48(log.records,g,base)})
 if(!run)throw Error('形态依据与原始存档未能核对，已停止重算。')
 const j=official?lock.joint:run.joint
 const entry={j,id,d,lock,official,base}
 if(cache.size>=70)cache.clear()
 cache.set(key,entry)
 return entry
}
function render(i){
 if(!Number.isInteger(i)||i<0||i>rows.length-60)return
 idx=i;$('period48').value=String(i)
 $('prev48').disabled=i===rows.length-60;$('next48').disabled=!i
 const result=$('result48')
 result.innerHTML=''
 const oldHeading=result.previousElementSibling
 if(oldHeading?.tagName==='H2')oldHeading.hidden=i===0
 if($('shape51'))$('shape51').innerHTML=''
 try{
  if(i===0)return pending61()
  const {j,id,d,lock,official,base}=compute(i),f=j.five
  if($('shape51')){
   try{
    const saved=lock?.joint?.rule===RULE54
    const run=saved?verify54(lock,rows):decide54(rows.slice(i),g,{records:log.records})
    if(!run)throw Error('记录未通过核对')
    const chain=run.joint.stages
    const state=saved?'开奖前锁定':d?'历史模拟':'本期试算'
    const show=(c,l)=>'<p><strong>'+['大底','15 码','主复式','A 单式'][l]+'</strong>　'+ticket47(c)+(d?'　命中 '+score47(c,d).join('+'):'')+'</p>'
    $('shape51').innerHTML='<section><span class="f48badge">V18.54 · '+state+'</span><h2>主方案的五项形态</h2>'+shapes51(g,run.joint)+
     '<details><summary>查看 A 的四层号码</summary>'+chain.map(show).join('')+'</details><a href="./retention.html?game='+g+'">查看逐层漏号 ›</a></section>'
   }catch(error){$('shape51').textContent='当前基准无法核对 V18.54 方案，请同步后重试。'}
  }
  const label=official?'V18.49 公开锁定':d?'历史模拟 · 不计入战绩':'V18.49 历史规则对照'
  const title=game48(g)+' · '+(d?'':'预计 ')+esc47(id||'期次待核')+' 期'
  $('status48').textContent='依据 '+base.issue+' 期　目标 '+(d?.date||ctx.targetDate)+(snapshot?'　离线快照':'')
  const locked=lock&&!official?'<aside class="f48note">保留当期公开记录 · 主复式<br><b>'+ticket47(lock.joint.stages[2])+'</b><br>重算变化　'+moves48(lock.joint.stages[2].main,j.stages[2].main)+'。下列号码为本版单独试算，公开单式按原记录核对。</aside>':''
  const actual=d?'<p>实际　'+ticket47(d)+'</p><small>绿色为命中。主复式原始规则 '+score47(f.old[2],d).join('+')+'，本版 '+score47(j.stages[2],d).join('+')+'。</small>':''
  const stamp=official?'<small>记录 '+esc47(lock.id)+' · '+esc47(lock.createdAt?.slice(0,16))+' UTC</small>':''
  result.innerHTML='<section data-ready48><span class="f48badge'+(official?'':' f48warn')+'">'+label+'</span><h2>'+title+'</h2>'+stamp+actual+locked+
   ticketBlock48(j,d,g)+summary49(j,g,d)+'<p><small>主复式 '+(g==='ssq'?'56':'63')+' 注，另有 3 注单式。主区考察五项形态，副区按完整结果去重。</small></p>'+
   '<nav class="jump49" aria-label="五项检查">'+[['outer','大底对照'],['rear','副区配对'],['team','三人重合'],['gaps','形态缺口'],['follow','历史相似期']].map(([id,label])=>'<a href="#'+id+'49">'+label+'</a>').join('')+'<a href="#roll48">逐期回测</a></nav></section>'+
   panels49(j,g,rows.slice(i),d)+analysis48(j,g,d)
  for(const block of result.querySelectorAll('section[id$="49"]')){
   const title=block.querySelector('.kicker49'),h=block.querySelector('h2')
   if(!title||!h)continue
   const fold=document.createElement('details'),summary=document.createElement('summary')
   summary.textContent=title.textContent+' · '+h.textContent
   title.remove();h.remove();fold.append(summary,...Array.from(block.childNodes));block.append(fold)
   if(location.hash==='#'+block.id)fold.open=true
  }
 }catch(e){
  $('status48').textContent=e.message
  if(i===0)result.innerHTML='<section><a href="./index.html?game='+g+'">返回本期核对数据 ›</a></section>'
 }
}
async function rolling(v){
 let count=0,win=0,loss=0,locks=0,html='',a=0,b=0
 $('roll48').textContent='正在逐期核对近 30 期…'
 for(let i=1;i<=Math.min(30,rows.length-60);i++){
  if(v!==version)return
  try{
   const {id,j,d,official}=compute(i),c=j.stages,old=j.five.old
   const h=q=>score47(q,d).join('+'),x=score47(old[2],d)[0],y=score47(c[2],d)[0]
   const arm=j.five.spread.arms,singles=j.review.panel.map(t=>t[3])
   const profile=profile49(c[2],singles,g)
   const cells=[h(c[0]),h(c[1]),h(old[2]),h(c[2]),...singles.map(h),
    ...[arm.pure,arm.band,arm.mixed].map(pool=>pool.filter(x=>d.main.includes(x)).length),profile.pairs,profile.shared.length]
   count++;locks+=+official;a+=x;b+=y;win+=+(y>x);loss+=+(y<x)
   html+='<tr><td><button data-draw48="'+i+'">'+esc47(id)+(official?' ●':'')+'</button></td>'+cells.map((val,k)=>'<td'+(k===3?' class="f48actual"':'')+'>'+val+'</td>').join('')+'</tr>'
  }catch(e){html+='<tr><td>'+esc47(rows[i-1].issue)+'</td><td colspan="12">'+esc47(e.message)+'</td></tr>'}
  if(i%2===0)await new Promise(r=>setTimeout(r,0))
 }
 if(v!==version)return
 $('roll48').innerHTML='<h2>近 30 期 · 逐期核对</h2><p>有效 '+count+' 期，主复式主号命中合计 '+a+' → '+b+'。改善 '+win+' 期，下降 '+loss+' 期，持平 '+(count-win-loss)+' 期。</p><small>● 为本版公开锁定，共 '+locks+' 期。其余均为模拟，跨期比较仅采用当时已有的上期公开方案。点期号查看该期五层取舍。左右滑动看三注单式和同分大底主号命中。原始复式为五层优化前的规则，V18.48 与本版主复式相同。</small><div class="f48scroll"><table><thead><tr><th>目标期</th><th>大底</th><th>精选</th><th>原始复式</th><th>本版复式</th><th>A</th><th>B</th><th>C</th><th>排名</th><th>三区</th><th>低频</th><th>副区种数</th><th>三人重合</th></tr></thead><tbody>'+html+'</tbody></table></div>'
}
function select(gm,base){
 if($('lossLink51'))$('lossLink51').href='./retention.html?game='+gm
 g=gm;version++;
 if(!snapshot){
  $('home48').href='./index.html?game='+g+'&v=18.61'
  try{const url=new URL(location.href);url.searchParams.set('game',g);if(!base)url.searchParams.delete('base');window.history.replaceState(null,'',url.href)}catch{}
 }
 if($('shape51'))$('shape51').innerHTML=''
 rows=history[g].slice().sort((a,b)=>b.issue.localeCompare(a.issue))
 if(rows.length<61)throw Error('缺少连续历史。')
 for(const t of ['ssq','dlt'])$(t).setAttribute('aria-pressed',String(t===g))
 $('period48').innerHTML='<option value="0">本期原单</option>'+rows.slice(0,-60).map((r,i)=>'<option value="'+(i+1)+'">'+esc47(r.issue)+' 期</option>').join('')
 const jump=base?rows.findIndex(r=>r.issue===base):0
 if(jump<0||jump>rows.length-60){idx=null;$('status48').textContent='所选基准不在可复算范围内。';$('result48').innerHTML=''}
 else render(jump)
 $('full48').innerHTML=report49(metrics49[g],g)
 rolling(version)
}
async function start(){
 if(snapshot){
  ;({history,log,health}=PACK48)
  $('home48').href='#';$('home48').textContent='双彩研究工作台 · 离线核对'
 }else{
  const load=async name=>{const r=await fetch('./'+name+'.json',{cache:'no-store'});if(!r.ok)throw Error('数据读取失败，请刷新。');return r.json()}
  ;[history,log,health]=await Promise.all(['history','research','health'].map(load))
 }
 $('result48').addEventListener('click',e=>{
  const a=e.target.closest('.jump49 a');if(!a)return
  const panel=document.getElementById(a.hash.slice(1))?.querySelector('details')
  if(panel)panel.open=true
 })
 $('ssq').onclick=()=>select('ssq');$('dlt').onclick=()=>select('dlt')
 $('prev48').onclick=()=>render(idx+1);$('next48').onclick=()=>render(idx-1);$('latest48').onclick=()=>render(0)
 $('period48').onchange=e=>render(+e.target.value)
 $('roll48').onclick=e=>{const b=e.target.closest('[data-draw48]');if(b){render(+b.dataset.draw48);$('status48').scrollIntoView({block:'center'})}}
 select(g,args.get('base'))
}
window.addEventListener('pageshow',()=>{if(idx===0)render(0)})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&idx===0)render(0)})
setInterval(()=>{if(idx===0)try{refresh()}catch(e){render(0)}},15000)
start().catch(e=>{$('status48').textContent=e.message})

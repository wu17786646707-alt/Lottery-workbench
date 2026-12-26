import {current69,checked69,link69} from './view69.js'
import {match62} from './match62.js?v=18.69'
import {jointPlan} from './joint-rule.js'
import {issueContext,tentativeIssue} from './issue-context.js?v=18.68'
import {inspect47,expand47,types47,packText47,pad47,nums47,ticket47,score47,esc47,label47,flow47,reason47,consecutive47} from './combo47.js?v=18.48'
const $=id=>document.getElementById(id),title={ssq:'双色球',dlt:'大乐透'},note=(s,w=false)=>'<div class="note'+(w?' warn':'')+'">'+s+'</div>',fold=(s,x)=>'<details><summary>'+s+'</summary>'+x+'</details>'
const table=(header,rows)=>'<div class="tbl"><table><thead><tr>'+header.split(' ').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(v=>'<tr>'+v.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const metrics=rows=>'<div class="metrics">'+rows.map(([n,s])=>'<div><strong>'+n+'</strong>'+s+'</div>').join('')+'</div>'
const params=new URLSearchParams(location.search)
const cache=new Map()
let game=params.get('game')==='dlt'?'dlt':'ssq',H,log,health,seq,idx,ctx,results
const snap=typeof SNAPSHOT!=='undefined'
function get(i){
 if(i===seq.length){
  const rows=seq.slice().reverse(),current=issueContext(game,rows,log)
  if(current.publication68?.hold)throw Error('本期自动方案未通过发布检查。请在首页查看原因，或选择已开奖期次复盘。')
  if(!current.canRecommend)throw Error('已到开奖核对时间，请刷新同步。')
  if((!current.record||current.record!==results.get(current.baseIssue)||!match62(game,rows,log,health,0)))throw Error('暂无可核验的当期原档。可选择已开奖期次复盘。')
 }
 const key=game+'-'+i
 if(cache.has(key))return cache.get(key)
 const h=seq.slice(i-60,i),base=h.at(-1),d=seq[i],r=results.get(base.issue)
 if(!consecutive47(h,game)||h.length!==60)throw Error('缺少连续 60 期，无法复算。')
 if(!d&&(!issueContext(game,seq.slice().reverse(),log).canRecommend||health?.games?.[game]?.latestIssue>base.issue))throw Error('目标开奖已到期或数据滞后，等待同步。')
 const rec=r?.joint?.lead==='analyst'?r:null
 const j=rec?.joint||jointPlan(h.slice().reverse(),game)
 const live69=current69(rec)
 if(live69&&!checked69(rec,seq.slice().reverse(),log.records))throw Error('原始前瞻记录无法核对。')
 const s=live69?{trial:{pool:j.stages[2].main},fixed:j.review.panel.map(p=>p[3])}:inspect47(game,h,j,rec?.combo47)
 const x={h,base,d,j,s,rec,id:d?.issue||ctx.targetIssue||'待确认'}
 if(cache.size>90)cache.clear()
 cache.set(key,x);return x
}
function balls(t,d){
 return ['main','extra'].map((k,i)=>'<span class="zone">'+t[k].map(n=>'<span class="ball '+(i?'blue ':'')+(d?.[k].includes(n)?'yes':'')+'">'+pad47(n)+'</span>').join('')+'</span>').join(' ＋ ')
}
function entry(label,t,d){
 return '<div class="ticket"><div class="row"><b>'+label+'</b><span class="source">'+(d?'中 '+score47(t,d).join('+'):'')+'</span></div>'+balls(t,d)+'</div>'
}
function picks(x){
 const {j,d,s,id,rec}=x,c=j.stages[2],original=j.review.panel.map(c=>c[3])
 let source=rec?.combo47?'开奖前锁定的去重对照':rec?'按原档案补算的对照':'使用当期历史模拟'
 return '<section id="picks"><div class="row"><h2>整注去重</h2><span class="source">'+source+'</span></div>'+
 metrics([[s.count,'复式注数'],[s.changes.length,'原重复注数'],[s.count+3,'去重后不同整注']])+
 note('原方案覆盖 '+(s.count+3-s.changes.length)+' 种结果。'+(s.changes.length?'如三注单式都单独使用，可按下表替换重复注。':'无需替换。')+' 只对比两套，不叠加。')+
 entry('A 主复式 · 沿用原档',c,d)+s.fixed.map((t,i)=>{
 const move=s.changes.find(q=>q[0]===i)
 return entry(['A 数据派','B 经验派','C 走势派'][i]+' · '+(move?pad47(move[1])+' → '+pad47(move[2]):'原样保留'),t,d)
 }).join('')+
 fold('原三注单式及替换依据',original.map((t,i)=>entry('ABC'[i]+' 原单式',t,d)).join('')+'<p>主区、副区均被主复式覆盖才判为重复。替补来自各自 15 码，保留原副区和保护号，优先此前未覆盖的号码，再按 A 的顺序选取。试验单式允许跳出个人小池。</p>')+
 fold('复制整注去重方案','<pre data-c47text>'+esc47(packText47(game,id,j,s))+'</pre><button data-c47copy>复制本套</button><small role="status"></small>')+'</section>'
}
function rise(x){
 const {s,j,d,h}=x,t=s.trial
 const body=s.rising.map(r=>{
  let hits=[]
  for(let i=h.length-30;i<h.length;i++){
   if(r.type>1&&!r.group.slice(0,-1).every(n=>h[i-1].main.includes(n)))continue
   if((r.type<2?r.group:r.group.slice(-1)).every(n=>h[i].main.includes(n)))hits.push(h[i].issue)
  }
  return fold(label47(r)+'　'+flow47(r),'<p><b>'+reason47(r,j,s)+'</b></p><p>初筛尾概率 '+(100*r.q).toFixed(2)+'%，复核尾概率 '+(100*r.c).toFixed(2)+'%。这两项用于判断历史集中程度，不代表下期概率。</p><small>命中期号　'+hits.join('、')+'</small>')
 }).join('')
 return '<section id="rise"><h2>组合增强试验</h2>'+metrics([[s.flags,'偏强'],[s.rising.length,'同时增强'],[s.rising.filter(v=>v.specific).length,'热度复核通过']])+
 note(t.enter?'触发 '+t.source+'，试验中用 '+pad47(t.enter)+' 替换 '+pad47(t.out)+'。'+(t.midOut?'15 码同步移出 '+pad47(t.midOut)+'。':'15 码保持不变。'):'没有需要补入且满足全部条件的号码，主复式不变。')+
 '<small>每段 10 期，从左到右由早到近。同期看次数，跨期看命中数 / 触发数。点开看具体期号。</small>'+body+
 entry('原主复式',j.stages[2],d)+entry('增强对照 · 最多换一个号',{main:t.pool,extra:j.stages[2].extra},d)+
 '<small>保护号 '+nums47(j.gold)+'　排除号 '+nums47(j.exclusions.main.map(q=>q.number))+'。仅做独立对照，不修改原档或去重单式。</small></section>'
}
function shape(x){
 let {j,d,s}=x,original=expand47(j.stages[2],game).shapes,alt=expand47({main:s.trial.pool,extra:j.stages[2].extra},game).shapes,actual=d?types47(d.main,game):[]
 let names=['奇偶比','大小比','和值','跨度','三区']
 const content=names.map((n,i)=>{
  const counts=l=>l.reduce((z,r)=>{z[r[i]]=(z[r[i]]||0)+1;return z},{})
  let a=counts(original),b=counts(alt),labels=[...new Set([...Object.keys(a),...Object.keys(b),...(d?[actual[i]]:[])])].sort((x,y)=>(a[y]||0)-(a[x]||0))
  return '<h3>'+n+'　'+labels[0]+' 占 '+a[labels[0]]+'/'+original.length+'</h3><div class="segment">'+labels.map(v=>'<i style="width:'+100*(a[v]||0)/original.length+'%"></i>').join('')+'</div>'+
  fold('查看分布'+(d?' · 实际 '+actual[i]+' 覆盖 '+(a[actual[i]]||0)+' 组':''),table('形态 原复式 增强对照',labels.map(v=>[v+(v===actual[i]?' ✓':''),a[v]||0,b[v]||0])))
 }).join('')
 const count=q=>q.filter(r=>r.every((x,i)=>x===actual[i])).length
 return '<section id="shape"><h2>复式展开 · 五项形态</h2><small>展开为 '+original.length+' 组主号。每段表示一种形态所占比例，点击查看各档组数。</small>'+content+transitions(idx)+(d?note('五项同时符合本期开奖的组合　原版 '+count(original)+' 组，试验 '+count(alt)+' 组。形态相同不等于号码相同。'):'')+'</section>'
}
function losses({j,d}){
 return '<section id="loss"><h2>原方案 · 逐层缩水</h2><small>仅 A 的第三层是主复式。B、C 的第三层供个人选单式。'+(d?'绿色为开出的号码。':'开奖前只显示每步移除的号码。')+'</small>'+j.review.panel.map((c,i)=>{
 let html=c.map((t,k)=>{
  const diff=['main','extra'].map(key=>(d?d[key]:c[j.five&&k===3?1:k-1]?.[key]||[]).filter(v=>!t[key].includes(v)&&(!k||c[j.five&&k===3?1:k-1][key].includes(v))))
  return entry(['大底','精选',i?'个人小池':'主复式','原单式'][k],t,d)+((d||k)?'<small>'+(d?(k?'本步丢失开奖号':'未进大底的开奖号'):'本步移除')+'　'+diff.map(nums47).join(' ＋ ')+'</small>':'')
 }).join('')
 return fold('ABC'[i]+' 研究员'+(d?'　'+c.map(q=>score47(q,d).join('+')).join(' → '):''),html)
 }).join('')+'</section>'
}
function query(g,k,x,y,z,w){
 const [n,m,b,e]=g==='ssq'?[33,6,16,1]:[35,5,12,2],all=seq.slice(0,idx).map(q=>[q.issue,q.main,q.extra]),p=[(m-1)/(n-1),(m-2)/(n-2),m/n,m/n,m/n,m/n,m*(m-1)/(n*(n-1)),m/n,e/b,e/b,m/n,e/b,(e-1)/(b-1)][k]
 let stats=[[0,0],[0,0],[0,0],[0,0]],log=[]
 for(let i=[0,1,8,12].includes(k)?0:[3,4,7].includes(k)?2:1;i<all.length;i++){
  let [id,t,u]=all[i],a=i?all[i-1][1]:[],c=i>1?all[i-2][1]:[],d=i?all[i-1][2]:[]
  let ok
  switch(k){
  case 0:case 8:ok=t.includes(x);break
  case 1:ok=t.includes(x)&&t.includes(y);break
  case 2:case 6:case 9:ok=a.includes(x);break
  case 3:ok=c.includes(x);break
  case 4:ok=c.includes(x)&&a.includes(x);break
  case 5:ok=a.includes(x)&&a.includes(y);break
  case 7:ok=c.includes(x)&&a.includes(y);break
  case 10:case 11:ok=d.includes(x);break
  case 12:ok=u.includes(x)
  }
  if(!ok)continue
  let good=([8,9,11,12].includes(k)?u:t).includes(z)&&(k!==6||t.includes(w))
  for(let j of [id<'2021001'?0:id<'2024001'?1:2,3]){stats[j][0]+=+good;stats[j][1]++}
  log.push([id,good,nums(t)+' ＋ '+nums(u)])
 }
 return {stats,p,log}
}

const rels=['同期两主号','同期两号带第三号','上期一号带下期一号','隔一期跟随','同号连开两期再跟随','上期两号带下期一号','上期一号带下期两号','前两期依次出不同号','同期主号带副号','上期主号带下期副号','上期副号带下期主号','副区跨期跟随','同期后区两号']
function lookup47(){
 const k=+$('relation').value
 const [x,y,z,w]=[0,1,2,3].map(i=>+($('q'+i)?.value||0))
 if(([0,1,12].includes(k)&&x===z)||([1,5,7].includes(k)&&x===y)||(k===1&&y===z)||(k===6&&z===w)){
  $('answer').textContent='同一区内请选不同号码。两期同号请切换为连开两期。';return
 }
 const {stats,log:matches,p}=query(game,k,x,y,z,w)
 const rows=stats.map(([h,s],i)=>[['至 2020','2021–23','2024 起','可见全段'][i],h+'/'+s,s?(100*h/s).toFixed(2)+'%':'—',s-h])
 $('answer').innerHTML=table('目标期 命中/触发 比例 未中',rows)+
 '<small>公平基准 '+(100*p).toFixed(2)+'%，统计只到当前基准期。历史偏差不直接用于加权。</small>'+
 fold('查看最近 20 次触发和反例',table('目标期 开奖 结果',matches.slice(-20).reverse().map(([id,ok,a])=>[esc47(id),a,ok?'中':'未中'])))
}
function fields(){
 const k=+$('relation').value,n=game==='ssq'?33:35,b=game==='ssq'?16:12
 const lab=[k===7?'上上期':k===4?'连开主号':k>=10?'条件副号':'条件主号',k===7?'上期':'第二主号',k<8||k===10?'目标主号':'目标副号','目标第二号']
 $('ask').innerHTML=[k>=10?b:n,[1,5,7].includes(k)?n:0,k<8||k===10?n:b,k===6?n:0].map((limit,i)=>limit?'<label>'+lab[i]+'<select id="q'+i+'">'+Array.from({length:limit},(_,v)=>'<option value="'+(v+1)+'"'+(v===i?' selected':'')+'>'+pad47(v+1)+'</option>').join('')+'</select></label>':'').join('')
 $('ask').onchange=lookup47;lookup47()
}
function lookupPanel(){
 $('relation').innerHTML=rels.slice(0,game==='ssq'?12:13).map((r,i)=>'<option value="'+i+'">'+r+'</option>').join('')
 $('relation').onchange=fields;fields()
}
function transitions(i){
 const values=seq.slice(0,i).map(r=>types47(r.main,game)),last=values.at(-1)
 const rows=['奇偶','大小','和值','跨度','三区'].map((v,k)=>{
  let counts=new Map(),n=0
  for(let t=1;t<values.length;t++)if(values[t-1][k]===last[k]){
   const z=values[t][k];counts.set(z,(counts.get(z)||0)+1);n++
  }
  const [key,count]=[...counts].sort((a,b)=>b[1]-a[1])[0]||['—',0]
  return [v,last[k],key,count+'/'+n,n?(100*count/n).toFixed(1)+'%':'—']
 })
 return fold('基准期形态相同，后一期通常怎样？',table('指标 基准档 后期首位 次数 占比',rows)+'<small>逐项匹配，首位并列时列最早出现的一档。不将五项首位拼成硬条件。</small>')
}
function paint(i){
 idx=i;$('period').value=String(i);$('older').disabled=i<=60;$('later').disabled=i>=seq.length
 $('display').replaceChildren();$('query47').hidden=true
 try{
  let x=get(i)
  $('date47').innerHTML='<b>'+(x.d?'已开奖 '+x.id+' 期':'预计 '+esc47(x.id)+' 期')+'</b> · 基准 '+x.base.issue+' 期 · '+x.base.date+(x.d?'<br>实际　'+ticket47(x.d):'')+'<br>'+(x.rec?'原版来自工作台存档':'原版为历史规则模拟')+(snap?' · 离线快照，未联网更新':'')+(!log?' · 暂未取得公开档案':'')
  if(current69(x.rec)){
    $('display').innerHTML='<section><h2>V18.69 · 整注核验</h2>'+note('本期主复式与三张单式均已去重。新规则不做第二次替换。')+
     x.j.stages.slice(0,3).map((t,i)=>entry(['主大底','主精选','主复式'][i],t,x.d)).join('')+
     x.s.fixed.map((t,i)=>entry('单式 '+'ABC'[i],t,x.d)).join('')+link69(game)+'</section>'
  }else $('display').innerHTML=picks(x)+rise(x)+shape(x)+losses(x);$('query47').hidden=false;lookupPanel()
 }catch(err){$('date47').innerHTML=note(esc47(err.message),true)}
}
let serial=0
async function rolling(){
 const run=++serial,rows=[]
 $('rolling').innerHTML='<h2>近 30 期复盘</h2>逐期核对中…'
 let changed=0,w=0,l=0,locked=0
 for(let i=seq.length-1;i>=Math.max(60,seq.length-30);i--){
  if(run!==serial)return
  try{
   const {id,j,d,s,rec}=get(i)
   const hit=t=>score47(t,d).join('+'),a=j.stages[2],b={main:s.trial.pool,extra:a.extra},delta=score47(b,d)[0]-score47(a,d)[0]
   if(s.trial.enter)changed++
   if(rec?.combo47)locked++
   if(delta>0)w++;if(delta<0)l++
   rows.push(['<button data-jump="'+i+'">'+id+'</button>',hit(j.stages[0]),hit(j.stages[1]),hit(a),current69(rec)?'已去重':hit(b),s.fixed.map(hit).join(' / ')])
  }catch{rows.push([seq[i].issue,'—','—','—','—','资料待核'])}
  if(i%3===0)await new Promise(r=>setTimeout(r,0))
 }
 if(run===serial)$('rolling').innerHTML='<h2>近 30 期复盘</h2>'+metrics([[changed,'试验换号'],[w,'改善期数'],[l,'下降期数']])+
 '<small>其中 '+locked+' 期有新版开奖前存档，其余可用期为历史对照。横向滑动查看去重后的三注单式，点击期号查看完整路径。</small>'+
 table('目标期 大底 精选 复式 增强 去重A/B/C',rows)
}
function selectGame(g,base){
 game=g
 const link48=document.querySelector('a[href*="five.html"]');if(link48)link48.href='./five.html?game='+game
 for(const k of ['ssq','dlt'])$(k).setAttribute('aria-pressed',String(k===g))
 seq=H[g].slice().sort((a,b)=>a.issue.localeCompare(b.issue))
 if(seq.length<61)throw Error('开奖记录不足，请先同步数据。')
 results=new Map()
 for(const rec of log?.records||[])if(rec.game===g&&rec.joint?.lead==='analyst')results.set(rec.baseIssue,rec)
 ctx=issueContext(g,seq.slice().reverse(),log)
 $('period').innerHTML='<option value="'+seq.length+'">下期观察</option>'+seq.slice(60).map((q,k)=>'<option value="'+(k+60)+'">'+esc47(q.issue)+' 期</option>').reverse().join('')
 const jump=base?seq.findIndex(r=>r.issue===base)+1:seq.length
 if(jump<60){$('date47').textContent='该基准期不在可用范围内。';$('display').replaceChildren();idx=seq.length}
 else paint(jump)
 rolling()
}
async function start(){
 if(snap){
  H=SNAPSHOT.history;log=SNAPSHOT.log;health=SNAPSHOT.health;$('back47').textContent='双彩研究工作台 · 离线验收';$('back47').href='#'
 }else{
  const fetchJSON=async p=>{let r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error('未取得 '+p);return r.json()}
  ;[H,log,health]=await Promise.all([fetchJSON('./history.json'),fetchJSON('./research.json').catch(()=>null),fetchJSON('./health.json').catch(()=>null)])
 }
 $('ssq').onclick=()=>selectGame('ssq');$('dlt').onclick=()=>selectGame('dlt')
 $('period').onchange=e=>paint(+e.target.value)
 $('older').onclick=()=>paint(idx-1);$('later').onclick=()=>paint(idx+1);$('latest').onclick=()=>paint(seq.length)
 $('rolling').onclick=e=>{let b=e.target.closest('[data-jump]');if(b){paint(+b.dataset.jump);$('date47').scrollIntoView({block:'center'})}}
 selectGame(game,params.get('base'))
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&seq&&idx===seq.length)paint(idx)})
start().catch(e=>{$('date47').textContent='无法载入。'+e.message+' 请检查同步状态后重试。'})

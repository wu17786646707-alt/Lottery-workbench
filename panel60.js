import {stats60} from './stats60.js'
import {names60,labels60,dimensions60,design60,score60,verify60,order60,scoreZ60,wheel60} from './method60.js'
import {inputs58} from './inputs58.js'
import {decide56} from './live56.js'
import {consecutive47,esc47 as esc,key47,score47} from './combo47.js?v=18.48'
const el=id=>document.getElementById(id),html=(id,s)=>{el(id).innerHTML=s}
const g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq',ss=g==='ssq'
const [k,e,count]=dimensions60(g),[front,back,near,full]=labels60[g],game=ss?'双色球':'大乐透'
const names={...names60,Z:'纯单式结构对照'},codes=Object.keys(names)
const snapshot=stats60[g],all=snapshot.all
const tag=(id)=>id==='V'?'V 原方案':id+' '+({D:'去重',S:'缩水',B:'补位',G:'组合',C:'副区',F:'主区',J:'联合',Z:'全单式'}[id])
const table=(h,a)=>'<div class="scroll"><table><thead><tr>'+h.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+a.map(row=>'<tr>'+row.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const note=(s,w=false)=>'<aside'+(w?' class="warm"':'')+'>'+s+'</aside>'
const details=(s,body)=>'<details><summary>'+s+'</summary>'+body+'</details>'
const two=n=>String(n).padStart(2,'0')
const bodyNum=(a,w=[])=>a.map(n=>w.includes(n)?'<strong>'+two(n)+'</strong>':two(n)).join(' ')
const ticket=(label,t,d)=>'<div class="ticket"><div class="row"><span>'+label+'</span><b>'+(d?score47(t,d).join('+'):'')+'</b></div><div class="numbers">'+bodyNum(t.main,d?.main)+' <span class="rear">+ '+bodyNum(t.extra,d?.extra)+'</span></div></div>'
const compare=(a,b,title)=>'<div>'+title+'<b>'+a+' → '+b+'</b></div>'
el('home60').href='./index.html?game='+g
el('before60').href='./audit58.html?game='+g+'#review'
el(g).setAttribute('aria-current','page')
el('caption60').textContent=game+' · 每套 '+count+' 注，按一倍 '+count*2+' 元。原方案为 '+(ss?'8+2':'7+3')+' 复式与 3 张单式。'
function metrics(){
 const q=snapshot[el('range60').value]||all,v=q.V,j=q.J
 html('metrics60','<p>'+q.start+' 至 '+q.end+' 期，共 '+q.n+' 期。下方数字为原方案 V → 联合试算 J 的命中期数。</p>'+
 '<div class="pills">'+compare(v.m1,j.m1,'≥'+(k-1)+' 个'+front)+compare(v.j1,j.j1,'同注 ≥'+near)+compare(v.j0,j.j0,'同注 '+full)+'</div>'+
 table(['方案','≥'+(k-1)+front,k+front,ss?'中蓝':'双后','≥'+near,full],codes.map(id=>[tag(id),q[id].m1,q[id].m0,q[id].tail,q[id].j1,q[id].j0]))+
 '<p>'+front+'列不限制'+back+'，'+back+'列不限制'+front+'。“≥”只放宽'+front+'门槛，'+back+'要全中。每档每期最多计一次，不能跨注拼接。表格可横向滑动。</p>'+
 note('同注 ≥'+near+'，联合方案比原方案新增 '+j.Vj1[0]+' 期，失去 '+j.Vj1[1]+' 期。' +
 (ss?'调整缩水和联合方案都曾在 2022110 期回算到同一注 6+1。旧版已研究过这期，不能当作新预测。':'联合方案全历史少了两期 4+2。新规则只做对照，保留主复式和原单。'),true)+
 details('看命中期数、展开注数与整注覆盖',
 table(['方案','≥'+near+' 期','≥'+near+' 注','平均整注种数','平均可中 ≥'+near+' 的结果数'],codes.map(id=>[tag(id),q[id].j1,q[id].gainJ,(q[id].unique/q.n).toFixed(3),(q[id].cov/q.n).toFixed(1)]))+
 '<p>在等概率假设下，每期共有 '+(ss?'17,721,088':'21,425,712')+' 种开奖。不同整注数决定一等奖覆盖。Z 把命中分摊到更多可能结果，同一期可能少中几注。固定主复式时，同注 ≥'+near+' 最多覆盖 '+(ss?'3,345':'3,456')+' 种结果。</p>')+
 details('看缩水与补位过程中丢掉的号码数量',
 table(['方案','大底全中','精选全中','复式全中','补回'+front+'→A','补回'+back+'→A'],['V','S','B','G','C','F','J'].map(id=>{const t=q[id];return [tag(id),t.bigFull,t.midFull,t.compFull,t.caughtR+' → '+t.keepR,t.caughtB+' → '+t.keepB]}))+
 '<p>前三列为两区全部进入该层的期数。最后两列为主精选漏掉且补位精选接住的中奖球个数，以及其中最终被 A 留下的个数。大乐透两个后区号各计一个。</p>')+
 details('九套方案如何比较','<p>V 复算原规则。D 仅替换整注重复项。S、B、G、C、F 均在 D 上单独改一项。S 调整精选和复式的边缘入选号；B 从补位精选重选 A；G 考察近 10 期比此前 20 期更常同出的配对；C 仅在同一副区下出现高档覆盖重叠时重排副区；F 优先以少量替换减少主区组合重叠。</p><p>J 合并五项调整。Z 取消主复式，把相同注数分配给不同单式，使用相同主大底和两个大底中的可用副区号。Z 只作结构比较。九套不能合并计奖。全历史留出最早 60 期作初始化，随后只读各期之前的输入。历史算法回放不等于当时曾推荐或购票。</p>'))
}
el('range60').addEventListener('change',metrics)
metrics()
html('variant60',codes.map(c=>'<option value="'+c+'"'+(c==='J'?' selected':'')+'>'+c+' '+names[c]+'</option>').join(''))
function showPlan(data,control,d,id){
 if(!d?.issue)throw Error('未核验当期开奖结果')
 const p=data.plans[id]
 if(id==='Z'){
  const allZ=wheel60(g,control)
  const h=scoreZ60(g,control,d)
  return '<p>单张最多中 '+h.peak+' 个'+front+'。'+(h.joint<0?'没有一张副区全中。':'副区全中的单张里，最高命中 '+h.joint+' 个'+front+'。')+'</p>'+
   details('逐张核对纯单式结构试验',allZ.map((t,i)=>ticket('Z · '+(i+1),t,d)).join(''))
 }
 const info=[...(p.changes||[]).map(([i,s,a,b])=>(i===1?'精选':'复式')+(s==='main'?front:back)+' '+two(a)+' 换为 '+two(b)),
  ...(p.anchor?.length?['补位 A 优先留 '+bodyNum(p.anchor)]:[]),
  ...(p.pairs||[]).map(([i,a,b])=>'组合试验 '+'ABC'[i]+' '+two(a)+' 换为 '+two(b)),
  ...(p.tails||[]).map(([i,a,b])=>'副区 '+'ABC'[i]+' '+bodyNum(a)+' 换为 '+bodyNum(b)),
  ...(p.fronts||[]).map(([i,a,b])=>'主区 '+'ABC'[i]+' '+bodyNum(a)+' 换为 '+bodyNum(b))]
 const path=details('主大底、主精选和补位精选',ticket('主大底',data.big,d)+ticket('主精选',p.mid,d)+ticket('补位精选 · 单独核对',data.backup,d))
 return '<p>'+id+' '+names[id]+' · 展开 '+count+' 注，合计 '+p.unique+' 种整注。</p>'+path+
  (info.length?'<p>按执行顺序　'+info.join('。')+'。</p>':'')+
  (p.extended?'<p>各自精选内没有满足条件的副区组合，已调用主大底副区。</p>':'')+
  ticket('主复式',p.c,d)+p.slots.map((t,i)=>ticket('单式 '+'ABC'[i],t,d)).join('')+
  (id==='G'||id==='J'?details('组合依据 · 近 10 期 / 此前 20 期','<p>'+(data.links.map(([a,b,n,m])=>two(a)+'、'+two(b)+'　'+n+' / '+m).join('　 · 　')||'没有达到筛选条件的组合')+'</p><p>只作探索性筛选，不能由频次增加断言下期会同时开出。</p>'):'')
}
function board(data,control,d,id){
 const out=score60(data,d),z=scoreZ60(g,control,d)
 return ticket('第 '+esc(d.issue)+' 期　'+esc(d.date),d)+
 table(['方案','复式','A','B','C','≥'+near],Object.keys(names60).map(i=>[tag(i),...out[i].hits.slice(2).map(t=>t.join('+')),out[i].hits.slice(2).some(([a,b])=>a>=k-1&&b===e)?'达标':'—']))+
 '<p>Z 无主复式，达到同注 ≥'+near+' 共 '+z.count+' 注。下方按当前选择列出具体号码。</p>'+showPlan(data,control,d,id)
}
let hist=[],memo,rs
const warn=msg=>note(msg,true)
function loadPick(){
 const i=Number(el('select60').value),d=hist[i]
 if(!d)return
 el('seekResult60').textContent=''
 try{
  if(!memo||memo.i!==i){
   const past=hist.slice(i+1),x=inputs58(past,g,decide56(past,g))
   memo={i,data:design60(x,past),control:order60(x)}
  }
  html('lookup60',board(memo.data,memo.control,d,el('variant60').value||'J'))
 }catch{html('lookup60',warn('本期未能通过复算，请核对历史数据。'))}
}
function initHistory(h){
 const arr=h[g].filter(d=>d.issue<=all.end),last=snapshot.endCheck
 const add=ss&&arr[0]?.issue==='2026147'
 if(add)arr.unshift(last)
 if(arr.length!==all.n+60||arr[0].issue!==all.end||key47(last)!==key47(arr[0])||!consecutive47(arr.slice().reverse(),g))throw Error()
 hist=arr
 el('base60').textContent=(add?'站点仍到第 147 期。这里只为回算补入已核验的第 148 期，原始历史未改。':'已核对回算资料的起止期和连续性。')+'选期后只用上一期及更早的数据重新生成。'
 html('select60',hist.slice(0,all.n).map((d,i)=>'<option value="'+i+'">'+esc(d.issue)+'</option>').join(''))
 el('select60').disabled=false
 el('select60').value='0'
 const seek=()=>{
  const input=String(el('seek60').value).trim()
  const code=!ss&&/^[0-9]{5}$/.test(input)?'20'+input:input
  const pos=hist.slice(0,all.n).findIndex(d=>d.issue===code)
  if(pos<0){el('seekResult60').textContent='期号不在回算范围内，仍显示下方已选期次。';return}
  el('seekResult60').textContent=''
  el('select60').value=String(pos)
  loadPick()
 }
 el('find60').addEventListener('click',seek)
 el('seek60').addEventListener('keydown',ev=>{if(ev.key==='Enter')seek()})
 el('select60').addEventListener('change',loadPick)
 el('variant60').addEventListener('change',loadPick)
 const shortcuts=[all.end,...snapshot.events.slice().reverse()]
 html('jump60',shortcuts.map(n=>'<button type="button" data-issue="'+n+'">'+n+'</button>').join(''))
 el('jump60').addEventListener('click',e=>{
  const n=e.target?.dataset?.issue
  if(!n)return
  el('select60').value=String(hist.findIndex(d=>d.issue===n))
  loadPick()
 })
 loadPick()
}
async function forward(rows){
 const allRows=rs.records.filter(t=>t.game===g)
 const usable=q=>allRows.filter(t=>t.id===q.id||t.targetDate===q.targetDate).length===1
 const ended=allRows.filter(t=>t.status==='settled'&&(t.study60||t.studyError60)).sort((a,b)=>b.targetDate.localeCompare(a.targetDate))
 const now='<p>试验只在开奖后展示。<a href="./index.html?game='+g+'">返回本期查看原单 ›</a></p>'
 const checked=[]
 for(const q of ended){
  try{if(usable(q))checked.push({q,o:verify60(q,rows)})}catch{}
  await new Promise(r=>setTimeout(r,1))
 }
 const met=(o,c,m)=>c==='Z'?o.Z.joint>=m:o[c].hits.slice(2).some(([a,b])=>a>=m&&b===e)
 html('forward60','<div id="pending60">'+now+'</div><p>可复现 '+checked.length+' 期，未通过 '+(ended.length-checked.length)+' 期。只在先生成主单、到开奖前保存了对照、开奖后复算一致时计分。</p>'+
 (checked.length?table(['方案','≥'+near,full],codes.map(c=>[tag(c),...([k-1,k].map(m=>checked.filter(t=>met(t.o,c,m)).length))]))+
 checked.slice(0,12).map(({q})=>details('第 '+esc(q.actual.issue)+' 期 · '+esc(q.study60.ref),board(q.study60.data,q.study60.control,q.actual,'J'))).join(''):''))
}
const fetchJSON=async file=>{const r=await fetch('./'+file+'.json',{cache:'no-store'});if(!r.ok)throw Error();return r.json()}
async function init(){
 try{
  const h=await fetchJSON('history')
  try{initHistory(h)}catch{html('lookup60',warn('历史与回算版本不一致。逐期回放已暂停，汇总保持原统计范围。'))}
  try{rs=await fetchJSON('research');await forward(h[g])}catch{html('forward60',warn('留档暂不可用，不计入成绩。'))}
 }catch{html('lookup60',warn('历史下载失败，请联网后重试。'));html('forward60',warn('尚未读取留档。'))}
 if(hist.length&&memo&&!el('lookup60').innerHTML.includes('未能通过'))document.body.dataset.ready60=g
}
init()

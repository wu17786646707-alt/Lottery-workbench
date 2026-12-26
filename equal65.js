import {current69,link69} from './view69.js'
import {audit68} from './guard68.js'
import {tracker,design,discountedD,combos,omit} from './design65.js'
import {study65} from './summary65.js'
import {decide56,verify56} from './live56.js'
import {match62} from './match62.js?v=18.69'
import {consecutive47} from './combo47.js?v=18.48'
const embedded=globalThis.off65, $=n=>document.getElementById(n)
const menus={sum:'同额结果',plan:'下期验单',review:'逐期复盘'}, games={ssq:'双色球',dlt:'大乐透'}
const methods={V:'原方案',D:'只补重复整注',S:'分散单式副区',R:'只换复式副区',M:'只换复式主区',P:'副区两项合并',J:'主副区一起改'}
const instructions={D:'保留所有原有不同整注。只改与复式或前面单式完全相同的单式副区，保留主区。',S:'保留主复式和三组单式主区。遇到副区重复就优先分配未覆盖的蓝球或后区对子，整组覆盖 5 个蓝球或 6 对后区。',R:'仅当精选副区换一个号后，奇偶、大小混合的维度数增加才换。单式不动。',M:'只在主区精选 15 码中换一号。按历次相同连长后的分布加 30 期公平基准平滑，取七项各自前两位。只在同一子注符合至少五项的组数增加时换。',P:'先平衡复式副区，再分散三注单式副区。主区全部保留。',J:'同时试验主区七项、复式副区平衡和单式副区分散。'}
const windows={all:'全程',late:'后半段',300:'近 300 期',90:'近 90 期',30:'近 30 期',10:'近 10 期',dup:'原单整注重复',even:'复式副区全偶',mono:'复式副区同奇偶'}
const num=x=>String(x).padStart(2,'0'),nums=a=>a.map(num).join(' '),fmt=x=>x.toLocaleString('en-US'),rate=(n,s)=>(100*n/s).toFixed(2)+'%'
const key65=t=>t.main.join(',')+'+'+t.extra.join(',')
const display=t=>nums(t.main)+' + '+nums(t.extra)
const label=(x)=>q.game==='dlt'?x.slice(2):x
const button=(k,v,t,on=false,disabled=false)=>'<button type="button" data-k="'+k+'" data-v="'+v+'" '+(k==='game'?'data-game="'+v+'" ':'')+'aria-pressed="'+on+'"'+(disabled?' disabled':'')+'>'+t+'</button>'
const buttons=(k,d)=>Object.entries(d).map(([v,x])=>button(k,v,x,q[k]===v)).join('')
const select=(k,t,list)=>'<label>'+t+'<select data-k="'+k+'">'+(Array.isArray(list)?list:Object.entries(list)).map(([v,a])=>'<option value="'+v+'"'+(String(v)===String(q[k])?' selected':'')+'>'+a+'</option>').join('')+'</select></label>'
const choices=(a,b)=>'<div class="row">'+a+b+'</div>'
const table=(names,rows)=>'<table><thead><tr>'+names.split(' ').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'
const tr=(a,on=false)=>'<tr'+(on?' class="sel"':'')+'>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
const card=(title,content)=>'<section><h2>'+title+'</h2>'+content+'</section>'
const note=t=>'<p class="muted">'+t+'</p>',box=(t,w=false)=>'<div class="'+(w?'warn':'good')+'">'+t+'</div>'
const more=(t,h)=>'<details><summary>'+t+'</summary>'+h+'</details>'
const dif=(a,b)=>'<span class="'+(a===b?'':b>a?'plus':'minus')+'">'+(b>a?'+':'')+fmt(b-a)+'</span>'
const stats=items=>'<div class="kpis">'+items.map(([t,x])=>'<div><small>'+t+'</small><b>'+x+'</b></div>').join('')+'</div>'
const query=new URLSearchParams(location.search)
const q={game:query.get('game')==='dlt'?'dlt':'ssq',tab:Object.hasOwn(menus,query.get('tab'))?query.get('tab'):'sum',scope:'all',method:'D',budget:'normal',index:0}
let db,log,health,dates,g,isRed,b,k,short,price
const mapMethods=()=>Object.entries(methods).filter(([c])=>c!=='V')
function readLine(t){
 let [main,extra]=[t.main,t.extra]
 return {main,extra}
}
function decode(t){
 const alphabet='_ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghij'
 return [...t].map(n=>alphabet.indexOf(n))
}
function replay65(g,past,x){
 const m=g==='ssq'?6:5,e=7-m,raw=decode(x)
 const pop=(l,r)=>({main:raw.splice(0,l),extra:raw.splice(0,r)})
 const rank=pop(15,4),pool={main:rank.main.slice().sort((a,b)=>a-b),extra:rank.extra.slice().sort((a,b)=>a-b)}
 const big=pop(23,6),comp=pop(m+2,e+1),singles=[pop(m,e),pop(m,e),pop(m,e)]
 if(raw.length||singles.at(-1).extra.length!==e)throw Error('历史输入不完整')
 return {game:g,rank,pool,big,comp,singles}
}
function dataFrom(g,run){
 const j=run.joint,[big,pool,comp]=j.stages.map(readLine),singles=j.review.panel.map(p=>readLine(p[3]))
 const rank=Object.fromEntries(['main','extra'].map(s=>[s,run.plans.analyst[s==='main'?'allMain':'allRear'].map(t=>t.n).filter(n=>pool[s].includes(n))]))
 return {game:g,rank,pool,big,comp,singles}
}
function tally(g,p,i,actual,cut=false){
 const k=g==='ssq'?6:5,b=7-k,omitSet=cut?omit(p.comp,i):new Set()
 const exp=combos(p.comp.main,k).flatMap(main=>combos(p.comp.extra,b).map(extra=>({main,extra}))).filter(t=>!omitSet.has(key65(t)))
 const lines=[...exp,...p.singles],pool=new Set(exp.map(key65)),duplicates=[]
 p.singles.forEach((t,i)=>{const a=key65(t);if(pool.has(a))duplicates.push('ABC'[i]);pool.add(a)})
 const tails=[...new Set(lines.map(t=>nums(t.extra)))],out={distinct:pool.size,tails,duplicates,total:lines.length,pool,omitted:[...omitSet]}
 if(!actual)return out
 const hit=t=>[t.main.filter(n=>actual.main.includes(n)).length,t.extra.filter(n=>actual.extra.includes(n)).length]
 const scores=lines.map(hit),wins=scores.filter(([x,y])=>g==='ssq'?y===1||x>=4:y===2||x+y>=3).length
 const z=Math.max(-1,...scores.filter(t=>t[1]===b).map(t=>t[0]))
 return {...out,best:Math.max(...scores.map(t=>t[0])),full:z,wins,single:scores.slice(-3).map(pair=>pair.join('+')),split:hit(p.comp).join('+'),joint:z>=k-1,top:z===k}
}
function compare(g,h,step,cut=false){
 const original=h.slice(0,step+60),last=original.at(-1),draw=h[step+60],latest=!draw
 if(!last||!original.length)throw Error('未收录所选期')
 let x,date,issue
 if(embedded){
  if(latest&&g==='dlt')throw Error('离线快照只用于已开奖复盘，无法核实本期原档。')
  x=replay65(g,original,embedded.inputs[g][step])
  date=draw?.date||(g==='ssq'?'2026-12-27':'2026-12-26')
  issue=draw?.issue||String(Number(last.issue)+1)
 }else if(latest){
  const desc=original.slice().reverse(),ref=match62(g,desc,log,health,0)
  if(!ref)throw Error('未找到可用的当期原单，或开奖时间已过。请刷新数据。')
  if(current69(ref.rec))return {release69:ref}
  const run=verify56(ref.rec,desc)
  if(!run)throw Error('原单未通过核对，暂停给出调整。')
  x=dataFrom(g,run);date=ref.date;issue=ref.target
 }else{
  x=dataFrom(g,decide56(original.slice().reverse(),g));date=draw.date;issue=draw.issue
 }
 const hst=tracker(g,study65.cat)
 original.forEach(hst.push)
 const {plans,fit}=design(x,hst.targets())
 if(cut)plans.D=discountedD(x,step)
 const metrics=Object.fromEntries(Object.entries(plans).map(([name,plan])=>[name,tally(g,plan,step,draw,cut)]))
 if(![...metrics.V.pool].every(key=>metrics.D.pool.has(key))||metrics.D.total!==metrics.D.distinct)throw Error('整注校验失败')
 return {x,base:last.issue,draw,date,issue,plans,metrics,fit}
}
function coverageSummary(){
 const id=short?'dlt118':g
 const {n,data,start,end}=study65.sums[id][q.scope],d=data[q.method],v=data.V
 const x=isRed?'蓝球':'后区两号',y=isRed?'红区':'前区',hit=isRed?'5+1':'4+2'
 const row=(name,k)=>tr([name,fmt(v[k]),fmt(d[k]),dif(v[k],d[k])])
 const entry=card('同额回测 · '+fmt(n)+' 期',choices(select('scope','回看范围',Object.keys(windows).sort((a,b)=>['all','late','300','90','30','10','dup','even','mono'].indexOf(a)-['all','late','300','90','30','10','dup','even','mono'].indexOf(b)).map(k=>[k,windows[k]])),select('method','调整方法',mapMethods()))+
 (isRed?'':select('budget','单期预算',{normal:'132 元 · 7+3 和三单式',cap:'118 元 · 拆分后减七注'}))+
 box(instructions[q.method])+note('目标期 '+label(start)+' — '+label(end)+' · 每种方案 '+fmt(n*price)+' 元。分组范围按原方案确定。')+
 (short?box('用于和双色球对齐预算。原复式按固定位置删去七注，余下 56 注加三单式。完整 7+3 加三单式仍为 132 元。',true):''))
 const bar=(a,t,active)=>'<div class="rlabel"><span>'+t+'</span><b>'+fmt(a.win)+' 期 · '+rate(a.win,n)+'</b></div><div class="track"><b class="'+(active?'':'orig')+'" style="width:'+rate(a.win,n)+'"></b></div>'
 const diff=card('至少有一注中常规奖',bar(v,'原方案',false)+bar(d,methods[q.method],true)+
 stats([['新中期数',d.pair.win[0]],['失去期数',d.pair.win[1]],['不变期数',n-d.pair.win[0]-d.pair.win[1]]])+
 table('按期或按注 原方案 调整后 净变化',[row('常规中奖期','win'),row('中奖注数','wins'),row(x+'全中期','rear'),row(y+' ≥'+(k-1)+' 期','near'),row(y+'全中期','full'),row('同注 ≥'+hit+' 期','joint'),row('头奖期','top'),row('复式副区全中期','cmRear'),row('重复注数','dupLoss')])+
 note('同注 ≥'+hit+' 指一张基本注主区至少中 '+(k-1)+' 个且副区全中。'+x+'全中只要求同一注副区命中。中奖注数保留重投，中奖期每期至多计一次。')+
 box('实际改变 '+d.changes+' 期，中奖注数有 '+d.pair.wins[0]+' 期增加、'+d.pair.wins[1]+' 期减少。中奖期增多并不等同奖金或回报增加。',true)+
 more('覆盖扩张和预测能力如何区分',note('每期平均覆盖 '+(v.rearDistinct/n).toFixed(2)+' → '+(d.rearDistinct/n).toFixed(2)+' 种副区结果。按每期独立且等可能，公平预期约 '+v.fairRear.toFixed(1)+' → '+d.fairRear.toFixed(1)+' 期副区全中。只是增加覆盖时，也会更常碰到副区。')+(isRed?note('若把 3+0 也作为全程命中条件，期数会变成 '+v.incl30+' → '+d.incl30+'。只用于检查口径影响，不代表每期实际都设福运奖。'):'')))
 const cross=card('七种方案对照',note('同一行内的主副区命中都逐注核对。点方案查看上方增减。')+
 table('方案 中奖期 副全中期 ≥'+hit+'期 头奖期',Object.entries(data).map(([c,t])=>tr([c==='V'?'原方案':button('method',c,methods[c]),t.win,t.rear,t.joint,t.top],c===q.method)))+
 more('怎么看结果',note('前 60 期用于初始化，其后只用当时已知信息生成方案。历史主线统一按原单算法 V18.56 重放。后半段与近期均为同一历史库子集，非独立未来验证。')+
 note('固定按 2026 年常规奖级的命中组合比较。双色球中蓝或至少四红，大乐透后区全中或合计至少三号。每注 2 元，未计算浮动奖金。')+
 note('七项指大小、奇偶、三区、质合与 01、012 路、和值档、跨度档。符合更多形态不保证命中更多号码。'))+
 box('以保留原有不同整注为先，只替换重复的单式。蓝球或后区分散可作为另一种试算。站点不自动改写已锁定的号码。')+
 choices(button('tab','review','逐期查明细'),button('tab','plan','核对下期原单')))
 return entry+diff+cross
}
function planLine(name,after,before,extra=''){
 const on=before&&key65(after)!==key65(before)
 return '<div class="line'+(on?' on':'')+'"><span>'+name+'<small>'+(on?'已调整　':'')+extra+'</small></span><div>'+nums(after.main)+' <i>+</i> <b>'+nums(after.extra)+'</b></div>'+(on?'<small>原单　'+display(before)+'</small>':'')+'</div>'
}
function decision(latest){
 const h=db[g],step=latest?h.length-60:q.index
 const cut=!latest&&short
 let start=''
 if(!latest){
  const items=h.slice(60).map((r,i)=>[i,label(r.issue)+' · '+r.date]).reverse()
  start=card('逐期复盘',select('index','目标期 · 旧版 V18.56 规则重放',items)+choices(button('prev',1,'上一期',false,step<=0),button('next',1,'下一期',false,step>=h.length-61))+
    (!isRed?select('budget','单期预算',{normal:'132 元 · 完整主复式',cap:'118 元 · 扣除七注'}):''))
 }
 let d
 try{d=compare(g,h,step,cut)}catch(e){return start+card('暂时无法核对',box(esc(e.message),true)+note('为避免混用期次，本页没有显示旧方案。'))}
 if(d.release69){
  const ref=d.release69
  return card('V18.69 · 本期原档',note('本期已采用新评分、缩水和整注分配。下方与首页一致，旧规则换号仅供历史对照。')+
   planLine('主复式',ref.comp)+ref.singles.map((t,i)=>planLine('单式 '+'ABC'[i],t)).join('')+link69(g))
 }
 const m=q.method,{V:v,[m]:a}=d.metrics,orig=d.plans.V,alt=d.plans[m],newly=[...a.pool].filter(t=>!v.pool.has(t)),removed=[...v.pool].filter(t=>!a.pool.has(t))
 const f=latest?'基期 '+label(d.base)+' · 预计 '+label(d.issue)+' 期':'基期 '+label(d.base)+' · 目标 '+label(d.issue)+' 期'
 const pre=card(f,note(d.date+' · '+(latest?(embedded?'留档快照，仅对当时下一期有效':'按当前留档只读核验'):'历史模拟，不代表实际购买')+' · '+2*v.total+' 元')+
 (latest&&short?note('下期原单固定按完整规格核对，118 元的删注对照只用于历史。'):'')+
 select('method','试算方法',mapMethods())+
 (d.draw?planLine('实际开奖',d.draw):'')+
 stats([['不同整注',v.distinct+'→'+a.distinct],[isRed?'蓝球种数':'后区对数',v.tails.length+'→'+a.tails.length],['原组合移除',removed.length]])+
 box((v.duplicates.length?'原单 '+v.duplicates.join('、')+' 与已列整注重复。':'原方案没有整注重复。')+(newly.length||removed.length?'调整后增加 '+newly.length+' 种，移除 '+removed.length+' 种。':'本期无需改号。'),removed.length>0)+
 note(instructions[m]))
 const show=(t,c)=>tr([t,v[c],a[c]])
 const result=d.draw?card('逐注命中对照',table('口径 原方案 调整后',[show(cut?'原池包含的主副号':'复式最高组合','split'),show('单注主区最高','best'),tr(['副全中时主区最高',v.full<0?'—':v.full,a.full<0?'—':a.full]),show('常规中奖注数','wins'),...['A','B','C'].map((v0,i)=>tr(['单式 '+v0,v.single[i],a.single[i]]))])+
 note('横线表示没有同一注副区全中。'+(cut?'原池主副区命中只描述包含哪些号码，实际中奖判定已剔除七注。':''))):''
 if(latest&&g==='dlt'){
  const check=audit68(g,h.at(-1),alt.comp,alt.singles)
  if(check.hold)return start+pre+card('试算方案暂停展示',box(esc(check.reasons.join(' ')),true))
 }
 const texts=[alt.comp,...alt.singles].map(display)
 const plans=card('试算后的复式与三组单式',planLine(cut?'原池 · 已删七注':'主复式',alt.comp,orig.comp)+alt.singles.map((a,i)=>planLine('单式 '+'ABC'[i],a,orig.singles[i])).join('')+
  (cut?more('查看扣除的七注',a.omitted.map(t=>note(t.replaceAll(',',' '))).join('')):more('查看可复制号码','<textarea readonly aria-label="当前方案号码">'+texts.join('\n')+'</textarea>'))+
  more('核对调整前后的副区组合',note('原单　'+v.tails.join(' ／ '))+note('试算　'+a.tails.join(' ／ '))+note('原副区精选　'+nums(d.x.pool.extra)+'。先从精选找未用的组合，必要时再看大底，保留杀号边界。'))+
  (['M','J'].includes(m)?note('主区至少符合五项主备的子组合数 '+d.fit.join(' → ')+'。该数与实际命中分开统计。'):'')+
  box('各方案相互替代，不能叠加计算。试算结果未写回原单。',true))
 return start+pre+result+plans
}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function render(){
 g=q.game;isRed=g==='ssq';k=isRed?6:5;b=7-k;short=!isRed&&q.budget==='cap';price=isRed||short?118:132
 $('games').innerHTML=buttons('game',games)
 $('tabs').innerHTML=buttons('tab',menus)
 $('status').textContent=q.tab==='sum'?'固定回测 · 截至 '+label(study65.last[g])+' 期 · 基本投注一倍':(embedded?'离线快照':'工作台历史库')+' · 已收录至 '+label(db[g].at(-1).issue)+' 期'
 $('content').innerHTML=q.tab==='sum'?coverageSummary():decision(q.tab==='plan')
 if(!embedded){
  const p=new URLSearchParams({game:g,tab:q.tab})
  if(q.tab==='review')p.set('base',db[g][q.index+59].issue)
  history.replaceState(null,'','?'+p)
 }
}
function change(key,value){
 if(key==='prev'||key==='next')q.index+=key==='prev'?-1:1
 else if(key==='index')q.index=+value
 else q[key]=value
 if(key==='game'){q.index=db[value].length-61;q.budget='normal'}
 q.index=Math.max(0,Math.min(q.index,db[q.game].length-61))
 render()
 if(key==='tab'||(key==='method'&&q.tab==='sum'))$('tabs').scrollIntoView({block:'start'})
}
async function init(){
 if(embedded){
  db={}
  for(let g of ['ssq','dlt'])db[g]=embedded.draws[g].map(t=>{
   const m=g==='ssq'?6:5,n=decode(t.slice(17))
   return {issue:t.slice(0,7),date:t.slice(7,17),main:n.slice(0,m),extra:n.slice(m)}
  })
 }else{
  const get=async name=>{const response=await fetch('./'+name+'.json',{cache:'no-store'});if(!response.ok)throw Error('读取失败');return response.json()}
  ;[db,log,health]=await Promise.all([get('history'),get('research').catch(()=>null),get('health').catch(()=>null)])
  for(const g of ['ssq','dlt']){
   db[g]=db[g].slice().reverse()
   if(!consecutive47(db[g],g)||db[g].length<61)throw Error('开奖序列异常')
  }
 }
 const h=db[q.game],idx=h.findIndex(d=>d.issue===query.get('base'))
 q.index=h.length-61
 if(idx>=59&&idx<h.length-1){q.index=idx-59;q.tab='review'}
 if(idx===h.length-1)q.tab='plan'
 render()
 document.addEventListener('click',e=>{const a=e.target.closest('button[data-k]');if(a&&!a.disabled)change(a.dataset.k,a.dataset.v)})
 document.addEventListener('change',e=>{const t=e.target;if(t.matches('select[data-k]'))change(t.dataset.k,t.value)})
 if(globalThis.test65)Object.assign(globalThis.test65,{change,q,compare,tally,db})
}
init().catch(e=>{$('content').textContent='加载未完成。请检查历史数据。'+e.message;console.error(e)})

import {trial63} from './trial63.js'
import {decide56} from './live56.js'
import {stats63,fields63,after63,rank63,layout63,lead63,counts63,result63,variant63,verify63} from './state63.js'
import {sizes62,limits62,baseline62,measure62,bins62,titles62} from './shape62.js'
import {esc47,consecutive47,pad47,nums47,combinations47} from './combo47.js?v=18.48'
import {choose} from './dist48.js'
import {match62} from './match62.js'
import {study63} from './summary63.js'
const $=id=>document.getElementById(id),esc=esc47,pad=pad47,pack=window.SNAPSHOT63
const args=new URLSearchParams(location.search),tabs=['run','plan','lead','check']
let db,log,health,past,actual,rows,stage,analysis,stats,g=args.get('game')==='dlt'?'dlt':'ssq',tab=tabs.includes(args.get('tab'))?args.get('tab'):'run'
let i=0,f='big',from,L,exact=false,side='main',target,pre='big',joint=false,planF='big',size,large,leadSide='main',a=2,b=1,step=1,start=17,range='all',point=10,mode='base',number=19
const name=()=>g==='ssq'?'双色球':'大乐透',issue=id=>g==='dlt'?id.slice(2):id
const pct=(p,n=1)=>Number.isFinite(p)?(100*p).toFixed(n)+'%':'—'
const frac=([x,n],d=1)=>n?x+'/'+n+'　'+pct(x/n,d):'—'
const arr=(n,m=0)=>Array.from({length:n},(_,i)=>i+m)
const card=(title,body,kind='card')=>'<section class="'+kind+'"><h2>'+title+'</h2>'+body+'</section>'
const p=(text,k='muted')=>'<p class="'+k+'">'+text+'</p>',note=text=>p(text,'note')
const table=(labels,body)=>'<div class="rows"><table><thead><tr>'+labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const details=(t,h)=>'<details><summary>'+t+'</summary>'+h+'</details>'
const option=(v,label,active)=>'<option value="'+esc(v)+'" '+(String(v)===String(active)?'selected':'')+'>'+esc(label)+'</option>'
const select=(id,t,options,v)=>'<label>'+t+'<select id="'+id+'">'+options.map(x=>Array.isArray(x)?option(x[0],x[1],v):option(x,x,v)).join('')+'</select></label>'
const btn=(t,cmd,on=false)=>'<button type="button" data-cmd="'+cmd+'" aria-pressed="'+on+'">'+t+'</button>'
const buttons=(...v)=>'<div class="buttons">'+v.join('')+'</div>'
const group=(...v)=>'<div class="fields">'+v.join('')+'</div>'
const metrics=values=>'<div class="metrics">'+values.map(([label,x,desc])=>'<div><small>'+label+'</small><b class="'+(String(x).length>5?'long':'')+'">'+x+'</b><small>'+desc+'</small></div>').join('')+'</div>'
const tags=v=>'<div class="tags">'+v.map(x=>'<span>'+x+'</span>').join('')+'</div>'
const leadName=()=>titles62[g][leadSide]
const formula=(q,n)=>q.n?Math.round(10000*q.n/n)/100:0
const pairs=()=>[['main',titles62[g].main],['extra',titles62[g].extra]]
const topLabel=(r,k=0)=>r.filter(x=>x.n&&x.n===[...new Set(r.map(y=>y.n))][k]).map(x=>x.key).join(' / ')||'—'
const facts=()=>Object.entries(fields63).filter(([key])=>stats[key])
function timeline(){
 const m=$('base');m.innerHTML=rows.slice(0,rows.length-2).map((r,j)=>option(j,issue(r.issue)+(j===0?' · 最新':''),i)).join('')
}
function syncState(){
 rows=db[g]
 if(!rows||rows.length<3||!consecutive47(rows.slice().reverse(),g))throw Error('历史有缺期、乱序或异常号码，已停止计算。')
 if(i<0||i>rows.length-3)throw Error('找不到所选基期。')
 past=rows.slice(i).reverse();actual=i?rows[i-1]:null;analysis={};stage=null
 side='main';f='big';planF='big';pre='big';leadSide=g==='ssq'?'main':'extra';a=g==='ssq'?2:12;b=1;start=g==='ssq'?17:2;step=1;number=g==='ssq'?19:12
 size=g==='ssq'?8:7;large=4;mode='base';resetQuery()
 if(pack){
  const lock=pack.locks[g][past.at(-1).issue]
  if(lock)stage=lock
 }else{
  try{const m=match62(g,rows,log,health,i)
   if(m&&m.rec.joint?.stages?.length===4){
    if(m.rec.study63)verify63(m.rec,rows)
    stage={id:m.id,stamp:!!m.rec.study63,info:variant63(g,past,m.rec),date:m.date}
   }
  }catch{stage=null}
 }
 timeline()
}
function resetQuery(){
 stats=analysis[side]??=stats63(g,past,side)
 if(!stats[f])f='big'
 from=stats[f].from;L=stats[f].L;exact=false;joint=false
 const labels=Object.keys(baseline62(g,side)[f])
 target=f==='big'?('0:'+sizes62[g][side]):stats[f].top[0].key
 if(!labels.includes(target))target=labels[0]
 pre=f
}
function cases(q,field){
 return details('查看最近 '+Math.min(20,q.out.length)+' 个已知结果',table(['截止期','下一期','形态','该区实开'],q.out.slice(-20).reverse().map(j=>[issue(past[j-1].issue),issue(past[j].issue),stats[field].series[j],nums47(past[j][side])])))
}
function runPage(){
 const base=baseline62(g,side)[f],series=stats[f].series,labels=Object.keys(base),label=fields63[f]
 const q=after63(series,from,L,exact,joint?stats.odd.series:null),rank=rank63(q,base)
 const atNow=from===series.at(-1)&&(exact?stats[f].run===L&&series.length>L:stats[f].run>=L)
 const live=atNow?'基期符合':'自选情景，基期实际为 '+series.at(-1)+' × '+stats[f].run
 const title=titles62[g][side]+' · '+label+' '+from+' '+(exact?'刚到':'至少')+L+' 连'+(joint?'，上期奇偶 '+stats.odd.from:'')
 const controls=buttons(btn('跟随基期','now',atNow&&!joint&&L===stats[f].L&&!exact),...(g==='ssq'?[btn('三连 3:3','demo',side==='main'&&f==='big'&&from==='3:3'&&L===3&&!joint)]:[]),btn('看质合','prime',f==='prime'))+
 group(select('side','区域',pairs(),side),select('f','形态',facts(),f),select('from','前态',labels,from))+
 group(select('criterion','连续口径',[['min','至少连续'],['exact','刚好连到']],exact?'exact':'min'),select('L','期数',arr(8,1),L),...(f!=='odd'?[select('joint','附加条件',[['n','不限制'],['y','上期奇偶 '+stats.odd.from]],joint?'y':'n')]:[]))
 const desc=(side==='main'?(g==='ssq'?'17–33 为大，三区以 11、22 为界。':'18–35 为大，三区以 12、24 为界。'):(g==='ssq'?'09–16 为大，单蓝没有跨度。':'07–12 为大，后区每期 2 号。'))+'质、合、01 分开计。和值和跨度按档比较。'
 const recent=tags(series.slice(-6))
 const first=rank.filter(r=>r.n).slice(0,3)
 const header=card(title,p(live+'　·　'+q.n+' 个已完成窗口'+(exact?'，前一期须不同':'，长连中允许重叠'))+(q.n?metrics(first.map((r,j)=>[j===0?'历史首位':r.n===first[j-1].n?'并列':'备选 '+j,r.key,r.n+' 次 · '+pct(r.rate,2)]))+p((q.n<50?'样本较少，排序容易变化。':'')+'同频并列，按原始次数排序。'):'没有符合条件的历史样本，不能据此排序。'),'hero')
 const bars=rank.map(r=>'<div class="bar"><b>'+r.key+'</b><div class="track"><i style="width:'+formula(r,q.n||1)+'%"></i><s style="left:'+100*r.fair+'%"></s></div><span>'+r.n+'次</span><span>'+pct(r.rate)+'</span></div>').join('')
 const sampleA=q.out.filter(j=>j<Math.floor(past.length/2)).length
 const sampleZ=q.out.filter(j=>j>=past.length-30).length
 const stable=table(['下期','全库','条件频率','前半段','后半段','近30期'],rank.map(r=>[r.key,pct((q.totals[r.key]||0)/series.length),pct(r.rate,2),pct(r.a/sampleA),pct((r.n-r.a)/(q.n-sampleA)),r.z+'/'+sampleZ]))
 const head=card('按什么条件查',controls+p(desc)+p('最近 '+Math.min(6,series.length)+' 期，由早到晚')+recent)
 let compare=''
 if(f==='big'&&side==='main'&&q.n){
  const k=sizes62[g].main,m=k+2
  const options=arr(m+1).map(big=>{
   const dist=splitTable(k,m,big)
   const covered=dist.reduce((sum,[key])=>sum+(q.data[key]?.n||0),0)
   return [big+':'+(m-big),dist.map(([key,n])=>key+' × '+n).join('<br>'),covered+'/'+q.n,pct(covered/q.n,2)]
  })
  compare=card(m+' 码复式，怎么分配大小',p('沿用上面的连续条件。每种配额都拆成 '+choose(m,k)+' 组主区号码。')+
   table(['池内大:小','单注形态 × 组数','覆盖窗口','比例'],options.slice(3,6))+
   details('显示所有配额',table(['池内大:小','单注形态 × 组数','覆盖窗口','比例'],options))+
   note('覆盖只表示至少一组的大小比相符。要命中号码，还需这组具体数字也相符。')+buttons(btn('查看原单与试算','plan')))
 }
 const results=card('下一期的全部形态',p('绿色条为条件频率，橙线为公平模型占比。每行使用同一刻度。')+bars+details('前、后半段和近 30 期是否一致',stable+p('按目标期在历史中的位置切段。近 30 期只计满足条件的窗口。'))+cases(q,f)+(actual&&atNow?note('下一期 '+issue(actual.issue)+' 实开 '+bins62(g,side,actual[side])[f]+'。结果未参与本次估计。'):''))
 const all=stats[pre].series,grouped={}
 for(let t=1;t<series.length;t++){
  const v=grouped[all[t-1]]??=[0,0,0,0]
  const j=2*+(t>=Math.floor(series.length/2));v[j+1]++;v[j]+=+(series[t]===target)
 }
 const freq=Object.entries(grouped).sort((a,b)=>(b[1][1]+b[1][3])-(a[1][1]+a[1][3]))
 const extreme=card('哪些前态之后出现过',group(select('target','下期希望查看的 '+label,labels,target),select('pre','上期按哪项分组',facts(),pre))+
 p('下期为 '+target+' 的全库频率 '+frac([q.totals[target]||0,series.length],2)+'。下表只限上期这一项，不叠加上方连续条件。')+
 table(['上期','命中 / 符合','前半段','后半段'],freq.map(([k,[a,n,b,m]])=>[k,frac([a+b,n+m],2),pct(a/n),pct(b/m)]))+
 p('按样本数排列。次数为零也可能发生。小样本、筛选出的高比例都需要后续独立验证。'))
 const overview=card('基期的各项主选与备选',p('每项跟随真实末期，连续期数最多取 3。这里用原始频数排名，换号试算另做平滑。')+table(['维度','末期 × 连数','样本','首位','次位'],facts().map(([k,t])=>{const r=stats[k];return [t,r.from+' × '+r.run,r.q.n,topLabel(r.top),topLabel(r.top,1)]}))+p('各项单独排行，不能把各项首位直接拼成同一注。')+buttons(btn('拆开看复式','plan')))
 return header+head+results+compare+extreme+overview
}
function splitTable(k,n,d){
 const rows=arr(k+1).map(x=>[x+':'+(k-x),choose(d,x)*choose(n-d,k-x)])
 return rows.filter(r=>r[1])
}
function historicTrial(){
 if(!actual||past.length<60) return null
 if(analysis.replay)return analysis.replay
 let mid,comp,singles
 if(pack){
  const item=pack.inputs[g][past.at(-1).issue]
  if(!item)return null
  const pool=Array.from(item,v=>'_ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghij'.indexOf(v))
  const k=sizes62[g].main
  const next=(m,n)=>({main:pool.splice(0,m),extra:pool.splice(0,n)})
  mid=next(15,4);comp=next(k+2,8-k);singles=[next(k,7-k),next(k,7-k),next(k,7-k)]
  if(pool.length)throw Error('回算输入不符')
 }else{
  const j=decide56(past.slice().reverse(),g).joint
  mid=j.stages[1];comp=j.stages[2];singles=j.review.panel.map(t=>t[3])
 }
 const result=trial63(g,past,mid.main,comp.main,comp.extra,singles)
 return analysis.replay={mid,comp,singles,result,trial:{main:result.main,extra:comp.extra}}
}
function planPage(){
 const k=sizes62[g].main,ss=g==='ssq',s=analysis.main[planF]
 const replay=!!actual&&past.length>=60&&(!stage||mode==='replay')
 let r
 try{r=replay?historicTrial():stage?.info}catch{r=null}
 const pickMode=actual&&stage&&past.length>=60?buttons(btn('当期公开原单','archive',!replay),btn('同额模型重放','replay',replay)):''

 const ts=title=>'<h3>'+title+'</h3>'
 const count=choose(size,k),ratios=splitTable(k,size,large)
 const cr=ss?[[8,'8 码'],[7,'7 码']]:[[7,'7 码'],[5,'5 码'],[8,'8 码']]
 const test=card('大小配额计算器',group(select('size','主区池大小',cr,size),select('large','大号数量',arr(size+1),large))+
 note(large+' 大 '+(size-large)+' 小可展开 '+count+' 组主区组合。')+
 table(['大:小','组合数','占比'],ratios.map(([label,n])=>[label,n,pct(n/count,2)]))+
 p('每个配额的组合数 = 从大号中选取的组合数 × 从小号中选取的组合数。下表为全部配额，用于比较结构。')+
 details('比较所有配额',table(['大:小（池）',...arr(k+1).map(x=>x+':'+(k-x))],arr(size+1).map(d=>[d+':'+(size-d),...arr(k+1).map(x=>choose(d,x)*choose(size-d,k-x)||'·')])))+
 (ss?note('同为 8 码，4 大 4 小能覆盖 2:4、3:3、4:2。3 大 5 小能多覆盖 1:5，也会失去 4:2。'):'')+p('池级的 4:4 与单注的 3:3 是两个口径。副区会给每组主区组合乘上相同倍数。'))
 if(!r)return card('此基期没有可核验的主复式',pickMode+p('仅显示结构试算。已开奖的历史重放至少需要 60 期数据。未开奖时如缺少原档、校验异常或数据已过期，暂停展示号码。','warn'))+test
 const {trial,comp,singles,mid,result:z}=r,v=layout63(g,comp.main),w=layout63(g,trial.main),x=v.counts[planF],y=w.counts[planF]
 const ticket=(name,t,mark)=>'<div class="ticket"><small>'+name+'</small><br><b class="red">'+t.main.map(n=>mark===n?'<mark>'+pad(n)+'</mark>':pad(n)).join(' ')+'</b>　<b class="blue">+ '+nums47(t.extra)+'</b></div>'
 const bets=v.n*choose(comp.extra.length,7-k)
 const status=pack?'2026-12-25 快照 · 试算为补算':stage?.stamp?'试算已在开奖前另存':'试算按基期补算'
 const inside=t=>singles.map((x,j)=>x.main.every(n=>t.main.includes(n))&&x.extra.every(n=>t.extra.includes(n))?'ABC'[j]:'').filter(Boolean)
 const dupeText=inside(comp).length?'原单式 '+inside(comp).join('、')+' 已含在主复式中。':''
 const distinct=t=>new Set([...combinations47(t.main,k).flatMap(m=>combinations47(t.extra,7-k).map(e=>nums47(m)+'+'+nums47(e))),...singles.map(x=>nums47(x.main)+'+'+nums47(x.extra))]).size
 const lookup=number=>{
  const A=past.at(-1).main.map(a=>{const c=lead63(past,'main',a,number);return [pad(a)+' → '+pad(number),frac(c.both,2),pct(c.first[0]/c.first[1]),pct(c.last[0]/c.last[1])]})
  const count=n=>past.slice(-n).filter(r=>r.main.includes(number)).length
  let gap=0
  while(gap<past.length&&!past[past.length-1-gap].main.includes(number))gap++
  const d=z.signals[number].diag
  return ts(pad(number)+' 的逐号依据')+p('近 10 期出现 '+count(10)+' 次，近 30 期 '+count(30)+' 次，当前遗漏 '+gap+' 期。')+
  table(['上期号','带号频率','前段','后段'],A)+p(d.length?d.map(x=>[x.a,x.b,number].map(pad).join(' → ')+'　'+frac([x.hits,x.total])).join('，'):'没有与最近两期相接的正反斜连。')
 }
 const old=card('同额换一个号，会变在哪里',pickMode+(replay?p('仅用 '+issue(past.at(-1).issue)+' 期及以前的开奖，按 V18.56 规则重建 '+issue(actual.issue)+' 期，再对照换号。只计历史模拟。','warn'):p(status+'　·　原单 '+esc(stage.id)+'　·　目标日 '+esc(stage.date)))+
 ticket('主研究员原复式',comp,z.out)+ticket('连续形态试算',trial,z.in)+p(z.reason,'note')+p(dupeText+'按主副区完全相同去重，原单覆盖 '+distinct(comp)+' 种整注，试算覆盖 '+distinct(trial)+' 种。','sub')+
 (z.in?details('为什么换这两个号',p('主区形态变化是筛选依据。只有多个候选贴合度接近时才比较带号与斜连，冷热和遗漏仅供核对。')+lookup(z.out)+lookup(z.in)):'')+
 p('两案各 '+bets+' 注复式加原有三张单式，副区不变。只用原精选内的号，不新增已排除的号。')+
 details('核对 15 码和三张原单式',ticket('主精选',mid)+singles.map((t,j)=>ticket('原单式 '+('ABC'[j]),t)).join(''))+
 details('换号规则与分数',p('七项各取最近相同状态的连续长度，最长 3 期。在符合的下一期频数上，按全库频率补入相当于 30 期的权重，降低小样本波动。再将复式拆成主区组合，按每种形态取两边占比的较小值求和，最后对七项取均值。这是分布贴合度，不能当作中奖概率。')+
 p('优先消除复式与单式的整注重复。没有重合时，贴合度至少提高 1 个百分点才换。在与最高分相差不超过 0.5 个百分点的组合中，用上期各号带号及正反斜连的平滑频率均值作次要排序。最多换一个主区号。')+
 table(['项目','连续长度','样本','原单','试算'],Object.entries(z.conditions).map(([k,h])=>[fields63[k],h.length,h.n,pct(z.before.by[k]),pct(z.after.by[k])]))))
 const jointDist=(layout,key)=>layout.all.filter(a=>a.big===key[0]&&a[planF]===key[1]).length
 const matches=new Set([...v.all,...w.all].map(a=>a.big+' / '+a[planF]))
 const layout=card('展开后，逐种形态核对',group(select('planF','形态',Object.entries(fields63),planF))+
 p('基期 '+fields63[planF]+' 为 '+s.from+'，取最近 '+s.L+' 次同形态。按 '+v.n+' 组主区子组合计数，副区不重复计算。')+
 table(['下期','条件频率','原单','试算','变化'],s.top.map(t=>{const a=x[t.key]||0,b=y[t.key]||0;return [t.key,pct(t.rate,2),a,b,b>a?'<b class="good">+'+(b-a)+'</b>':b<a?'<b class="red">'+(b-a)+'</b>':'—']}))+
 (planF==='big'?'':details('大小和'+fields63[planF]+'必须在同一组',table(['大小 / '+fields63[planF],'原单','试算'],[...matches].map(k=>[k,jointDist(v,k.split(' / ')),jointDist(w,k.split(' / '))]))))+
 details('核对展开的每一组主区号码',table(['试算主区','大小','奇偶','三区','质合1','012路','和','跨'],combinations47(trial.main,k).map(a=>{const d=measure62(g,'main',a);return [nums47(a),d.big,d.odd,d.zone,d.prime,d.road,d.sum,d.span]}))))
 let grade=''
 if(actual){
  const p1=result63(g,comp,singles,actual),p2=result63(g,trial,singles,actual)
  grade=card('下一期实开核对',ticket('第 '+issue(actual.issue)+' 期',actual)+table(['方案','复式最佳','单式 A','B','C'],[['原单',...p1.pairs.map(t=>t.join('+'))],['试算',...p2.pairs.map(t=>t.join('+'))]])+p('仅计同注，不把不同单式的命中相加。补算结果单独展示。'))
 }
 const output=old+layout+grade+test
 return replay?output.replaceAll('主研究员原复式','重放主复式').replaceAll('原单式','基准单式').replaceAll('原单','基准').replaceAll('当期公开基准','当期公开原单'):output
}
function leadPage(){
 const s=leadSide,N=limits62[g][s],k=sizes62[g][s],n=past.length,fair=k/N
 const opt=arr(N,1).map(x=>[x,pad(x)]),starts=arr(N-2,step===1?1:3).map(x=>[x,pad(x)])
 const two=lead63(past,s,a,b),d=[start,start+step,start+2*step],three=lead63(past,s,...d)
 const active=(c,t)=>past.at(-1)[s].includes(t)&&(c==null||past.at(-2)[s].includes(c))
 const label=d=>d.map(pad).join(' → ')
 const bits=(e,arr,yes)=>card(label(arr),p(leadName()+'　·　'+(yes?'基期条件成立':'基期条件未成立'))+metrics([['历史命中',e.both.join('/'),pct(e.both[0]/e.both[1],2)],['前半段',pct(e.first[0]/e.first[1]),e.first.join('/')],['后半段',pct(e.last[0]/e.last[1]),e.last.join('/')]])+p('公平模型下，指定号码每期出现的概率为 '+pct(fair,2)+'。')+details('最近 8 次触发记录',table(['截止期','下一期','下一期号码','命中'],e.idx.slice(-8).reverse().map(j=>[issue(past[j-1].issue),issue(past[j].issue),nums47(past[j][s]),past[j][s].includes(arr.at(-1))?'是':'否']))))
 const lead=card('上期出现一个号，下期会带出谁',group(select('leadSide','区域',pairs(),s),select('a','上期号码',opt,a),select('b','下期号码',opt,b))+buttons(btn('02 → 01','two'),btn('后区 12 → 01','rear12'),btn('后区 02 → 12','rear2'))+p('基期实开 '+nums47(past.at(-1)[s])))
 const pairsTable=details('查看 '+pad(a)+' 到全部号码的条件频率',table(['下期号','历史命中','前半段','后半段'],opt.map(([x,y])=>{const t=lead63(past,s,a,x);return [y,frac(t.both,2),pct(t.first[0]/t.first[1]),pct(t.last[0]/t.last[1])]}))+p('同时检查很多关系，偶然偏高很常见。完整多重检验见同额验证。'))
 let pair=''
 if(g==='dlt'&&s==='extra'){
  const list=[12,2].map(x=>[x,lead63(past,s,x,1).idx])
  const targets=[['有 01',a=>a.includes(1),1/6],['有 12',a=>a.includes(12),1/6],['至少一个',a=>a.includes(1)||a.includes(12),21/66],['两个同开',a=>a.includes(1)&&a.includes(12),1/66]]
  pair=card('后区 01 和 12 要分开算',table(['下期','上期有 12','上期有 02','公平占比'],targets.map(([title,pred,t])=>[title,...list.map(([x,idx])=>frac(counts63(past,idx,r=>pred(r.extra)).both,2).replace('　','<br>')),pct(t,2)]))+p('至少一个包含同开，两列触发条件也可能重合。'))
 }
 const lo=Math.max(1,Math.min(N-6,Math.min(...d)-2)),cols=arr(7,lo)
 const plot='<div class="trend" style="grid-template-columns:65px repeat(7,1fr)"><b>期号</b>'+cols.map(x=>'<b style="text-align:center">'+pad(x)+'</b>').join('')+past.slice(-point).map((r,j)=>'<b>'+issue(r.issue)+'</b>'+cols.map(x=>r[s].includes(x)?'<span class="'+(d.includes(x)?'y':'x')+'">'+pad(x)+'</span>':'<span>·</span>').join('')).join('')+'</div>'
 const diag=card('两步斜连会继续吗',group(select('start','上上期起点',starts,start),select('step','走势方向',[[1,'逐期加 1'],[-1,'逐期减 1']],step),select('point','显示期数',[10,30],point))+buttons(btn('主区 17 → 18 → 19','diag'))+plot+p('从上往下看，绿色为所查三列中实际开出的号。计算严格要求前两号出现在相邻两期。'))
 let gap=0,seen=false,hit=0,total=0
 for(const r of past){
  if(seen&&gap>=20){total++;hit+=+r[s].includes(number)}
  if(r[s].includes(number)){gap=0;seen=true}else gap++
 }
 const omit=card('等得越久，下一期就越容易出吗',group(select('number','查看号码',opt,number),select('wait','未来期数',[5,10,20,30,50,100],wait))+
 p(pad(number)+' 当前'+(seen?'遗漏 '+gap+' 期':'从未出现')+'。历史遗漏至少 20 期后的结果为 '+frac([hit,total],2)+'。')+
 metrics([['下期出现',pct(fair,2),'每次机会相同'],[wait+' 期内出现',pct(1-(1-fair)**wait,2),'至少一次'],['仍未出现',pct((1-fair)**wait,2),'连续未中']])+
 note('公平独立开奖下，接下来 n 期至少出现一次的概率是 1 − (1 − p)ⁿ。n 越大，这个值越接近 1。已经等过的期数不会加到下一期的概率上。'))
 return lead+bits(two,[a,b],active(null,a)).replace('</section>',pairsTable+'</section>')+pair+diag+bits(three,d,active(d[0],d[1]))+omit
}
let wait=20
function checkPage(){
 const ss=g==='ssq',z=study63.summary[g],tableRow=range==='all'?z:z[range],metricsRow=study63.rolling[g][range]
 const comp=tableRow,items=[['near',ss?'至少 5 红':'至少 4 前区'],['full',ss?'6 红':'5 前区'],['rear',ss?'蓝球命中':'后区全中'],['joint',ss?'同注 ≥5 红＋蓝':'同注 ≥4 前＋双后'],['top',ss?'同注 6＋1':'同注 5＋2'],['duplicates','有整注重复'],['size','大小覆盖'],['area','三区覆盖'],['prime','质合覆盖'],['joint5','同组五项形态'],['shape','同组七项形态']]
 const fixed=card('同额对照，哪些结果真的变了',p('固定研究区间，独立于上方基期。双色球截至 2026148，大乐透截至 26147。前 60 期只初始化。')+
 group(select('range','检验窗口',[['all','全程'],['last300','近 300 期'],['last30','近 30 期']],range))+
 p(issue(comp.start)+' — '+issue(comp.end)+'　·　'+comp.n+' 期，'+comp.changed+' 期换号。'+(ss?'8+2 加三张单式，各 59 注。':'7+3 加三张单式，各 66 注。'))+
 table(['达标期数','原规则','试算','净增减'],items.map(([k,t])=>{const d=comp.trial[k]-comp.old[k];return [t,comp.old[k],comp.trial[k],(d>0?'+':'')+d]}))+
 note('同注高命中新增 '+comp.gains.joint+' 期，失去 '+comp.losses.joint+' 期。全程两彩均未增加同注高命中，换号只作独立试算。')+
 p('原规则按 V18.56 重放，三张单式与副区固定。大小、三区等覆盖只看主复式的主区子组合，后两行要求各项同时落在同一子组合。其余号码命中按整套方案中同一注计，每期至多算一次。均为历史回算。'))
 const check=card('连续条件能否提高预测准确度',p('每期先用此前的开奖预测，再拿实际结果评分。下表是各项的平均概率误差（Brier 分数），越低越好。')+
 table(['形态','全库频率','只看上期','连续条件'],[...Object.entries(fields63),['mean','七项平均']].map(([f,t])=>[t,...['base','prev','run'].map(k=>metricsRow[f][k].brier.toFixed(5))]))+
 details('首位、前两位命中率',table(['形态','全库频率','只看上期','连续条件'],Object.entries(fields63).map(([f,t])=>[t,...['base','prev','run'].map(k=>pct(metricsRow[f][k].top1)+'<br>'+pct(metricsRow[f][k].top2))]))+p('每格上行为首位，下行为前两位。并列平分剩余名额。'))+
 p('条件模型按历史边际频率加入相当于 30 期的平滑权重。连续条件最多看 3 期，无样本时退回历史频率。全程 14 项的连续模型误差均高于基线。'))
 const exhibit=card('哪些信号经得起反复筛选',p('两彩主副区共有 2,714 条跨期带号关系。保留同一期开出的整组号码，随机打乱期次 4,999 次。未校正时有 120 条达到 5% 门槛，按全组最大的绝对偏差校正后剩 0 条。','note')+
 p('单独查 32 条专项规则，包括斜连、三连和后区组合，校正后也没有通过的。另查 2,400 条形态转移，大乐透前区上期 3 质、1 合、含 01，下一期 4 大 1 小有 18/39。该组校正后约 0.027，考虑三组探索后约 0.081，留作观察。')+
 p('历史数据用于提出和评估这些想法。只有新的开奖前记录才能检验它们未来的表现。'))
 let forward=''
 if(!pack){
  const records=log.records.filter(r=>r.game===g&&r.study63&&r.status==='settled'&&r.actual?.issue<=past.at(-1).issue)
  const ok=records.flatMap(r=>{try{const grade=verify63(r,rows);return [[issue(r.actual.issue),grade.original.pairs[0].join('+'),grade.trial.pairs[0].join('+'),grade.trial.joint?'是':'否']]}catch{return []}})
  forward=card('开奖前另存的试算',p('截至所选基期，共 '+ok.length+' 期已核对，'+(records.length-ok.length)+' 期未通过复核。安装前的补算不计入。')+(ok.length?table(['期号','原复式','试算复式','试算同注达标'],ok.slice(-30).reverse()):''))
 }
 return fixed+check+exhibit+forward
}
function render(){
 const r=past.at(-1)
 $('source').textContent=pack?'12 月 25 日快照':'公开开奖库'
 $('basis').textContent=issue(r.issue)+' 期　'+r.date+'　·　共 '+past.length+' 期。'+(tab==='check'?'回测使用固定样本。':actual?'下期仅作核对。':'已收录截止期。')
 document.querySelectorAll('[data-game]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.game===g)))
 document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tab===tab)))
 $('content').innerHTML=({run:runPage,plan:planPage,lead:leadPage,check:checkPage})[tab]()
 if(!pack){
  const url=new URL(location.href);url.searchParams.delete('demo');url.searchParams.set('game',g);url.searchParams.set('tab',tab)
  if(i)url.searchParams.set('base',r.issue);else url.searchParams.delete('base')
  history.replaceState(null,'',url.href)
  for(const link of document.querySelectorAll('a[data-jump63]')){const t=new URL(link.href);t.searchParams.set('game',g);link.href=t.href}
 }
}
function action(cmd){
 if(cmd==='archive')mode='base'
 if(cmd==='replay')mode='replay'
 if(cmd==='now')resetQuery()
 if(cmd==='demo'){side='main';f='big';resetQuery();from='3:3';L=3}
 if(cmd==='prime'){f='prime';resetQuery()}
 if(cmd==='plan'){tab='plan';window.scrollTo(0,0)}
 if(cmd==='two'){a=2;b=1}
 if(cmd==='diag'){leadSide='main';start=17;step=1;number=19}
 if(cmd==='rear12'||cmd==='rear2'){
  if(g!=='dlt'){g='dlt';i=0;syncState()}
  leadSide='extra';a=cmd==='rear12'?12:2;b=cmd==='rear12'?1:12;start=2;step=1;number=12
 }
}
function bind(){
 document.addEventListener('click',e=>{
  const x=e.target.closest('button');if(!x)return
  if(x.dataset.tab){tab=x.dataset.tab;window.scrollTo(0,0)}
  else if(x.dataset.game){g=x.dataset.game;i=0;syncState()}
  else if(x.dataset.cmd)action(x.dataset.cmd)
  else return
  render()
 })
 document.addEventListener('change',e=>{
  const v=e.target.value,x=Number(v),id=e.target.id
  switch(id){
   case 'base':i=x;syncState();break
   case 'side':side=v;resetQuery();break
   case 'f':f=v;resetQuery();break
   case 'from':from=v;break
   case 'criterion':exact=v==='exact';break
   case 'joint':joint=v==='y';break
   case 'L':L=x;break
   case 'target':target=v;break
   case 'pre':pre=v;break
   case 'planF':planF=v;break
   case 'size':size=x;large=Math.min(large,size);break
   case 'large':large=x;break
   case 'leadSide':leadSide=v;a=2;b=1;start=v==='main'?17:2;step=1;number=1;break
   case 'a':a=x;break
   case 'b':b=x;break
   case 'start':start=x;break
   case 'step':step=x;start=Math.max(step===1?1:3,Math.min(start,limits62[g][leadSide]-(step===1?2:0)));break
   case 'point':point=x;break
   case 'number':number=x;break
   case 'wait':wait=x;break
   case 'range':range=v;break
   default:return
  }
  const before=e.target.getBoundingClientRect().top
  render()
  if(id!=='base'&&$(id))window.scrollBy(0,$(id).getBoundingClientRect().top-before)
 })
}
async function begin(){
 if(pack){db=pack.db;log={records:[]}}
 else{
  const read=async file=>{const r=await fetch('./'+file+'.json',{cache:'no-store'});if(!r.ok)throw Error('读取失败');return r.json()}
  ;[db,log,health]=await Promise.all([read('history'),read('research').catch(()=>({records:[]})),read('health').catch(()=>null)])
 }
 const base=args.get('base')
 if(base)i=rowsIndex(base)
 syncState()
 if((pack||args.get('demo')==='3')&&g==='ssq'&&!base)action('demo')
 render();bind()
}
function rowsIndex(base){return db[g].findIndex(r=>r.issue===base||issue(r.issue)===base)}
begin().catch(e=>{$('basis').textContent='暂停计算。'+e.message;$('content').innerHTML=card('未能读取基期',p('请先核对公开历史库和期号。')+(pack?'':'<a href="./run63.html">返回最新一期</a>'))})

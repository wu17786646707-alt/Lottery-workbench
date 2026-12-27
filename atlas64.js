;(()=>{
'use strict'
const D=globalThis.ATLAS64, $=id=>document.getElementById(id)
const Z={ssq:{main:'红球',extra:'蓝球'},dlt:{main:'前区',extra:'后区'}},G={ssq:'双色球',dlt:'大乐透'}
const F=D.fields, types=['big','odd','zone','prime','road'], prime=[2,3,5,7,11,13,17,19,23,29,31]
const list=n=>Array.from({length:n},(_,i)=>i+1), pad=x=>String(x).padStart(2,'0')
const sum=a=>a.reduce((x,y)=>x+y,0),pct=(n,t=1)=>t?(100*n/t).toFixed(2)+'%':'—',nf=x=>x.toLocaleString('en-US')
const tab=(titles,rows)=>'<table><thead><tr>'+titles.split(' ').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'
const tr=(cells,on=false)=>'<tr'+(on?' class="on"':'')+'>'+cells.map(x=>typeof x==='string'&&x.startsWith('<td ')?x:'<td>'+x+'</td>').join('')+'</tr>'
const bar=(h,n)=>'<td class="bar" style="--w:'+pct(h,n||1)+'">'+pct(h,n)+'</td>'
const section=(name,body,id='')=>'<section'+(id?' id="'+id+'"':'')+'><h2>'+name+'</h2>'+body+'</section>'
const hint=t=>'<p class="hint">'+t+'</p>',note=t=>'<p class="note">'+t+'</p>',box=t=>'<div class="summary">'+t+'</div>'
const sub=t=>'<small>'+t+'</small>',grid=(...x)=>'<div class="controls">'+x.join('')+'</div>',more=(cap,x)=>'<details><summary>'+cap+'</summary>'+x+'</details>'
const stats=a=>'<div class="stats">'+a.map(([x,t])=>'<div>'+sub(t)+'<b>'+x+'</b></div>').join('')+'</div>'
const item=(key,value,txt,on=false)=>'<button type="button" data-set="'+key+'" data-val="'+value+'" aria-pressed="'+on+'"'+(key==='g'?' data-game="'+value+'"':'')+'>'+txt+'</button>'
const buttons=(key,opts)=>Object.entries(opts).map(([v,t])=>item(key,v,t,q[key]===v)).join('')
const kv=(arr,fn=x=>x)=>arr.map(v=>[String(v),fn(v)])
function sel(k,title,opts){
 if(!Array.isArray(opts))opts=Object.entries(opts)
 if(!opts.some(([v])=>v===q[k]))q[k]=opts[0]?.[0]||''
 return '<label>'+title+'<select data-set="'+k+'">'+opts.map(([v,t])=>'<option value="'+v+'"'+(v===q[k]?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'
}
function comb(n,k){if(n<k||k<0)return 0;let v=1;for(let i=1;i<=k;++i)v=v*(n+1-i)/i;return Math.round(v)}
function metric(g,s,x,p){
 const [N,k,t,u,v]=D.cfg[g][s],cnt=fn=>x.filter(fn).length
 const two=a=>a+':'+(k-a),three=(a,b)=>a+':'+b+':'+(k-a-b)
 const b=two(cnt(i=>i>=t)),o=two(cnt(i=>i%2)),sm=sum(x),d=x[k-1]-x[0]
 const out={big:b,odd:o,zone:three(cnt(i=>i<=u),cnt(i=>i>u&&i<=v)),prime:three(cnt(i=>prime.includes(i)),cnt(i=>i>1&&!prime.includes(i))),road:three(cnt(i=>i%3===0),cnt(i=>i%3===1)),repeat:p?String(cnt(i=>p.includes(i))):null}
 if(k===1)return {...out,sum:pad(sm)}
 const a=g==='ssq'?92:80,l=s==='main'?a+20*Math.floor((sm-a)/20):1+4*Math.floor((sm-1)/4)
 const h=s==='main'?5*Math.floor(d/5):1+3*Math.floor((d-1)/3)
 return {...out,sum:l+'–'+(s==='main'?l+19:Math.min(23,l+3)),span:h+'–'+Math.min(N-1,h+(s==='main'?4:2)),sumExact:String(sm),spanExact:String(d),head:pad(x[0]),tail:pad(x[k-1]),adj:String(cnt(i=>x.includes(i+1))),sameTail:String(sum(x.map(a=>cnt(i=>i>a&&(i-a)%10===0)))),joint:b+' / '+o}
}
function check(db,g){
 const x=db[g].slice().sort((a,b)=>a.issue-b.issue)
 if(x.length<3)throw Error('历史不足')
 return x.map((r,i)=>{
  let prev=x[i-1],a=+prev?.issue,b=+r.issue
  if(!/^20\d{5}$/.test(r.issue)||(i&&!(a+1===b||Math.floor(b/1000)===Math.floor(a/1000)+1&&b%1000===1)))throw Error('期次缺失或重复')
  let row={issue:String(b)}
  for(let s of ['main','extra']){
   const [N,k]=D.cfg[g][s],nums=r[s].slice().sort((a,b)=>a-b)
   if(nums.length!==k||new Set(nums).size!==k||nums.some(n=>!Number.isInteger(n)||n<1||n>N))throw Error('号码越界或重复')
   row[s]=nums;row[s+'Stats']=metric(g,s,nums,prev?.[s])
  }
  return row
 })
}
const params=new URLSearchParams(location.search)
let q={g:params.get('game')==='dlt'?'dlt':'ssq',s:'main',tab:'all',base:params.get('base')||'',f:'big',dest:'same',len:'1',rule:'min',win:'all'}
if(['all','paths','pool','test'].includes(params.get('tab')))q.tab=params.get('tab')
let db={},g,s,N,k,H,R,T,cut,C,z,tag
const fmt=x=>g==='dlt'?x.slice(-5):x
const period=()=> '固定验算 · 截至 '+fmt(D.ends[g])+' 期'
const field=(side,f)=>f==='sum'&&side==='extra'&&g==='ssq'?'单蓝号码':F[f]
const codes=(s,f)=>Object.keys(C[s][f])
const allFields=(s,fs=Object.keys(C[s]))=>kv(fs,f=>field(s,f))
const freq=(ar,fn)=>ar.reduce((n,i)=>n+Number(fn(i)),0)
const key=i=>i>=0?R[i][s+'Stats'][q.f]:null
function groups(labels,tg,choices){
 const y=Object.fromEntries(labels.map(a=>[a,[]]))
 let l=0,known=false
 for(let i=0;i<T-1;i++){
  const a=key(i),b=key(i-1)
  if(a==null)continue
  if(a===b)l++;else {l=1;known=b!=null}
  if(q.rule==='two'?b!==q.first:q.rule==='exact'?l!==+q.len||!known:l<+q.len)continue
  let j=i+1
  if(q.win==='early'&&j>=cut||q.win==='late'&&j<cut||(+q.win>0&&j<T-Number(q.win)))continue
  y[a].push(j)
 }
 return labels.map(v=>{
  let idx=y[v],ct=Object.fromEntries(choices.map(t=>[t,0]))
  for(let i of idx)ct[tg(i)]++
  let rank=choices.slice().sort((a,b)=>ct[b]-ct[a]),n=idx.length
  const top=[...new Set(rank.map(t=>ct[t]).filter(Boolean))].slice(0,2).map(h=>[rank.filter(t=>ct[t]===h),h])
  return {v,n,idx,ct,rank,top}
 })
}
function showTop(a,n){return a?a[0].join('、')+sub(a[1]+'/'+n+' · '+pct(a[1],n)):'—'}
function conditions(pool){
 const source=sel('f','已出现的形态',allFields(s)),labels=codes(s,q.f)
 let pair=Object.keys(Z[g]).flatMap(d=>allFields(d,pool?types:undefined).map(([v,t])=>[d+'.'+v,Z[g][d]+' · '+t]))
 if(!pool||types.includes(q.f))pair.unshift(['same','同一区同一项'])
 const dest=sel('dest','观察下一期',pair)
 let [ts,tf]=q.dest==='same'?[s,q.f]:q.dest.split('.')
 const choices=codes(ts,tf),current=key(T-1),ago=key(T-2)
 let run=1,limit=8,seq=0
 while(T>run&&key(T-run-1)===current)run++
 for(let i=0;i<T;i++){seq=key(i)===key(i-1)?seq+1:1;limit=Math.max(limit,seq)}
 q.first??=ago
 const rules=sel('rule','前态条件',{min:'至少连续',exact:'刚到第 N 期',two:'前两期有序'})
 const len=q.rule==='two'?sel('first','上上期固定为',kv(labels)):sel('len','连续期数',kv(list(limit),v=>v+' 期'))
 const win=sel('win','目标期范围',[['all','全部已知期'],['early','前半段'],['late','后半段'],['30','近 30 期'],['10','近 10 期']])
 if(!labels.includes(q.active))q.active=current
 const pick=sel('active',q.rule==='two'?'上期形态':'查看哪种前态',kv(labels))
 const tg=i=>R[i][ts+'Stats'][tf]
 const rows=groups(labels,tg,choices),one=rows.find(a=>a.v===q.active)
 const desc=q.rule==='two'?q.first+' → '+one.v:one.v+' · '+(q.rule==='exact'?'刚到':'至少')+q.len+' 期'
 let txt=section(pool?'按历史条件试算配额':'从任意前态查下一期',grid(source,dest,rules,len,win,pick)+
 '<div class="flex"><strong>'+z+' · '+field(s,q.f)+'　'+current+' × '+run+'</strong>'+item('now',run,'用当前连长')+'</div>'+
 hint(q.rule==='two'?'固定上上期，逐行比较各个上期状态。':q.rule==='exact'?'要求这段之前有一期不同，连长只看截至基期已知的信息。':'长连开可贡献多个重叠窗口。近 10 / 30 期只算窗口内已开奖的目标期。'))
 return {txt,rows,one,tg,ts,tf,choices,desc,name:Z[g][ts]+' · '+field(ts,tf)}
}
function overview(){
 const now=leaders(Object.keys(C[s]))
 return '<section><details style="margin:0"><summary>'+z+'全部 '+now.length+' 项 · 当前连长与下期主备</summary>'+
 hint('基期 '+fmt(R.at(-1).issue)+'。按每项各自实际连长查全部已开奖的后续，点指标切到同项查询。下表独立于下方筛选。')+
 tab('指标 当前值×连长 样本 首位 备选',now.map(x=>tr([item('quick',x.f,field(s,x.f)),x.v+' × '+x.l,x.n,x.top.join('、')||'—',x.second.join('、')||'—'],x.f===q.f)))+'</details></section>'
}
function heatmap(rows,choices){
 if(rows.length>13||choices.length>13)return ''
 return more('完整转移表 · 行为前态，列为下期',hint('格内为出现次数，底色深浅表示同一行内的条件频率。无样本行用横线标出。')+
 '<div style="overflow-x:auto"><table class="heat"><thead><tr><th>上期</th>'+choices.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(r=>'<tr><th>'+r.v+'</th>'+choices.map(t=>'<td style="background:rgba(35,166,129,'+(r.n ? .7*r.ct[t]/r.n : 0)+')">'+(r.n?r.ct[t]:'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')
}
function tickets(arr,k){
 let result=[]
 function pick(a,start){if(a.length===k){result.push(a);return}
  for(let i=start;i<=arr.length-k+a.length;i++)pick([...a,arr[i]],i+1)
 }
 pick([],0);return result
}
function actual(fields){
 const base=R.at(-1),ticket=records[g+'/'+base.issue]
 if(!ticket&&base.issue===db[g].at(-1).issue)return hint('本页仅核对已开奖期次的原复式。配额试算和历史回放仍可使用。')
 if(!ticket)return hint('该基期没有可核对的主研究员复式记录。上方仍可试算规格和配额。')
 const numbers=ticket[s],other=s==='main'?'extra':'main'
 const mult=comb(ticket[other].length,D.cfg[g][other][1])
 const exp=tickets(numbers,k).map(a=>metric(g,s,a,base[s])),n=exp.length*mult
 const count=fn=>exp.filter(fn).length*mult
 const all=fields.every(x=>x.n)
 const total=all?count(a=>fields.every(x=>x.top.includes(a[x.f]))):null
 const close=all?Math.max(...exp.map(a=>fields.filter(x=>x.top.includes(a[x.f])).length)):null
 const table=tab('指标 首位注数 备选注数 未覆盖的首位',fields.map(x=>tr([field(s,x.f),!x.n?'—':count(a=>x.top.includes(a[x.f])),x.second.length?count(a=>x.second.includes(a[x.f])):'—',!x.n?'无样本':x.top.filter(t=>!exp.some(a=>a[x.f]===t)).join('、')||'均覆盖'])))
 return '<h3>核对基期 '+fmt(base.issue)+' 的主研究员原复式</h3>'+
 hint('按该期留档的 '+ticket.main.length+'+'+ticket.extra.length+' 展开，共 '+n+' 注。此处固定使用原单，与其他配额试算分开。')+
 box(ticket.main.map(pad).join(' ')+'　＋　'+ticket.extra.map(pad).join(' '))+table+
 hint(all?z+'最多同时符合 '+close+' / '+fields.length+' 项首位，全部符合的有 '+total+' 注。并列结果合并统计，不同指标重叠。':'部分条件没有样本，联合覆盖不计。')+
 more('看原复式在'+z+'的完整拆分',tab('号码 大小 奇偶 三区 质合1 012路',tickets(numbers,k).map((a,i)=>tr([a.map(pad).join(' '),...types.map(f=>exp[i][f])])) )+hint('每行对应 '+mult+' 注，已计入另一区的组合。'))
}
function addRecords(arr){
 for(let r of arr||[]){
  // This atlas may stop earlier than the live log. Its final base can
  // already have a real result. Determine completion from the actual draw.
  if(r.status!=='settled'||!r.actual||r.actual.date!==r.targetDate||
     !(r.actual.issue>r.baseIssue)||!(Date.parse(r.createdAt)<Date.parse(r.targetDate+'T'+(r.game==='ssq'?'21:15':'21:25')+':00+08:00')))continue
  let g=r.game,key=g+'/'+r.baseIssue,p=r.compoundPicks?.find(a=>a.mode===r.primaryCompoundMode),last=r.joint?.stages?.[2]
  if(!p||!last||!['ssq','dlt'].includes(g))continue
  if(!['main','extra'].every(s=>{
   let [n,k]=D.cfg[g][s],a=p[s]
   return Array.isArray(a)&&a.length>=k&&a.length<=8&&a.every((x,i)=>Number.isInteger(x)&&x>0&&x<=n&&(!i||x>a[i-1]))&&String(a)===String(last[s])
  }))continue
  records[key]=p
 }
}

function all(){
 const {txt,rows,one,tg,ts,tf,choices,desc,name}=conditions(false)
 const {idx,n,ct,rank}=one,fair=C[ts][tf],den=sum(Object.values(fair))
 const yn=rows.filter(r=>r.n>0).length
 const view=section('所有前态 → '+name,hint('点左列查看完整分布。首位和备选按历史频数排列，并列全部保留。'+yn+' / '+rows.length+' 种有样本。')+
 tab('上期 样本 历史首位 备选',rows.map(r=>tr([item('active',r.v,r.v),r.n,showTop(r.top[0],r.n),showTop(r.top[1],r.n)],r.v===one.v)))+
 hint('首位相同也照实显示。样本少于 30 仅供观察，空白表示没有可排名的结果。')+heatmap(rows,choices))
 const e=idx.filter(i=>i<cut),l=idx.filter(i=>i>=cut)
 const dist=tab('下期 次数 条件频率 公平基准 前段/后段',rank.map(v=>tr([v,ct[v],bar(ct[v],n),pct(fair[v],den),freq(e,i=>tg(i)===v)+' / '+freq(l,i=>tg(i)===v)])))
 return overview()+txt+view+section(desc+' → '+name,hint('前段 '+e.length+' 次，后段 '+l.length+' 次。按目标期分段，后段从 '+fmt(R[cut].issue)+' 期开始。')+
 (n<30?note(n?'样本偏少，不宜据此锁定号码。':'此条件没有已开奖的下一期。公平基准仍可查看。'):'')+dist+
 more('逐期核对 · 最近符合的 30 次',tab('基期 目标期 下期结果',idx.slice(-30).reverse().map(i=>tr([fmt(R[i-1].issue),fmt(R[i].issue),tg(i)]))))+
 item('poolgo',1,'按此条件拆复式')+hint('支持大小、奇偶、三区、质合及 012 路。其他目标默认转到该区大小。'),'detail')+reverse(rows,choices,name,fair)
}
function reverse(rows,choices,name,fair){
 let select=sel('goal','要回查的下一期形态',kv(choices)),target=q.goal
 let a=rows.slice().sort((a,b)=>b.ct[target]-a.ct[target]||b.n-a.n)
 const n=sum(rows.map(r=>r.ct[target])),total=sum(rows.map(r=>r.n))
 return section('反查 · 哪些前态后出现过',select+box(name+'　<strong>'+target+'</strong> 在所选窗口和条件下共 '+n+' 次，整体 '+pct(n,total)+'，公平基准 '+pct(fair[target],sum(Object.values(fair)))+'。')+
 hint('按出现次数排序。看“条件频率”时请一起看分母，前态常见也会让出现次数变多。')+
 tab('上期 出现/样本 条件频率 占全部该结果',a.map(r=>tr([r.v,r.ct[target]+'/'+r.n,bar(r.ct[target],r.n),pct(r.ct[target],n)],r.v===q.active))))
}
function lag(k,t){return sel(k,t,kv([1,2,3],v=>'相距 '+v+' 期'+(v===1?'（相邻）':'')))}
const pairList=n=>list(n).flatMap(a=>list(n-a).map(d=>[a,a+d]))
const labelPair=x=>x.map(pad).join(' + ')
let cache=new Map()
function families(u,v){
 const ck=[g,s,T,u,v].join(':')
 if(cache.has(ck))return cache.get(ck)
 const names=['三期同号','先平后升','先平后降','先升后平','先降后平',...['上升','下降','V形','倒V形'].flatMap(a=>['等步','步长扩大','步长缩小'].map(b=>a+'·'+b)),'全部等步直行','全部等步转折','正反斜连各一步','反向转折各一步']
 const meta=names.map(name=>({name,n:0,h:0,t:0,y:0,p:0})),base=list(N).map(r=>1-comb(N-r,k)/comb(N,k))
 const max=2*N,idx=new Int16Array(max*max)
 for(let a=1-N;a<N;a++)for(let b=1-N;b<N;b++){
  let shape=a===0?(b===0?0:b>0?1:2):b===0?(a>0?3:4):5+3*(a>0?b>0?0:3:b>0?2:1)+(Math.abs(a)===Math.abs(b)?0:Math.abs(a)<Math.abs(b)?1:2)
  idx[(N+a)*max+N+b]=shape
 }
 const len=N+1,mark=new Int32Array(21*len),n=new Int32Array(21),h=new Int32Array(21),hit=new Int32Array(len)
 for(let j=u+v;j<T;j++){
  n.fill(0);h.fill(0)
  for(let x of R[j][s])hit[x]=j
  function visit(t,c){
   let at=t*len+c
   if(mark[at]===j)return
   mark[at]=j;n[t]++;if(hit[c]===j)h[t]++
  }
  for(let a of R[j-v-u][s])for(let b of R[j-v][s]){
   const d=b-a,pos=(N+d)*max+N-b
   for(let c=1;c<=N;c++)visit(idx[pos+c],c)
   if(d){
    let c=b+d
    if(c>=1&&c<=N){visit(17,c);if(Math.abs(d)===1)visit(19,c)}
    visit(18,a);if(Math.abs(d)===1)visit(20,a)
   }
  }
  for(let i=0;i<21;i++)if(n[i]){const t=meta[i];t.n+=n[i];t.h+=h[i];t.t++;t.y+=+(h[i]>0);t.p+=base[n[i]-1]}
 }
 cache.set(ck,meta);return meta
}
function paths(){
 let m={family:'全部走势类型',triple:'任意 A → B → 各号码',lead:'单号带号 · 可跨区',same:'同期共现 · 可跨区',gap:'各号码遗漏'}
 if(k>1)m.square='双号 → 双号与四点图形'
 if(g==='dlt'&&s==='extra')m.pair='单号 → 后区任意两号'
 const how=sel('how','研究范围',m),mode=q.how
 let choose='',out='',ns=s
 if(['lead','same'].includes(mode))choose+=sel('ns','目标区',Z[g]),ns=q.ns
 if(['family','triple'].includes(mode))choose+=lag('u','第一段间距')
 if(!['same','gap','square'].includes(mode))choose+=lag('v',mode==='triple'||mode==='family'?'第二段间距':'目标间距')
 let u=+q.u||1,v=+q.v||1
 if(mode==='family'){
  let a=families(u,v),r=a[17]
  out=box('<strong>全部等步直行</strong>　有 '+r.t+' 期能接出至少一个候选，其中 '+r.y+' 期至少接中一号。按期 '+pct(r.y,r.t)+'，同样候选号数量下的公平基准 '+pct(r.p,r.t)+'。')+
  hint('两列均以小字标公平基准。同一期能连到同一个目标号的多条线只算一次。最后四行是汇总或子集，不能与前面的行相加。')+
  tab('路径 逐号命中 按目标号 按期至少中一号',a.map(r=>tr([r.name,nf(r.h)+sub('/ '+nf(r.n)),pct(r.h,r.n)+sub(pct(k,N)),pct(r.y,r.t)+sub(pct(r.p,r.t))],r===a[17])))
 }else if(mode==='gap'){
  const low=[0,1,3,6,10,15,20,30],tags=['0','1–2','3–5','6–9','10–14','15–19','20–29','30+']
  const data=list(N).map(x=>{
   let gap=-1,peak=0,b=low.map(()=>[0,0])
   for(let t of R){let hit=t[s].includes(x)
    if(gap>=0){const cell=b[low.filter(v=>gap>=v).length-1];cell[0]++;cell[1]+=+hit;gap++}
    if(hit)gap=0
    peak=Math.max(peak,gap)
   }
   return {x,gap,peak,b,i:low.filter(v=>gap>=v).length-1}
  })
  out=box('公平独立下，指定一号下一期出现的概率始终是 '+pct(k,N)+'。未来 10 期至少出现一次的概率为 '+pct(1-(1-k/N)**10)+'。累计概率不能当作下期概率。')+
   tab('号码 当前遗漏 历史最长 当前档命中/样本',data.map(r=>tr([item('gapNo',r.x,pad(r.x)),r.gap<0?'未见':r.gap,r.peak,r.i<0?'—':r.b[r.i][1]+'/'+r.b[r.i][0]+sub(tags[r.i]+' 期档')],r.x===+q.gapNo)))
  let r=data.find(t=>t.x===+q.gapNo)||data[0]
  out+='<div id="detail"><h3>'+pad(r.x)+' · 各遗漏档后一期</h3>'+tab('已遗漏 机会 命中 频率',r.b.map(([n,h],i)=>tr([tags[i],n,h,bar(h,n)],i===r.i)))+'</div>'
 }else{
  const [M,K]=D.cfg[g][ns],ab=mode==='square',pair=mode==='pair',same=mode==='same',tri=mode==='triple'
  let pre=ab?pairList(N):null
  if(ab)choose+=sel('ab','上期任意两号',kv(pre.map((_,i)=>i),i=>labelPair(pre[i])))
  else choose+=sel('a',tri?'起点 A':'已出现号码',kv(list(N),pad))
  if(tri)choose+=sel('b','中点 B',kv(list(N),pad))
  if(pair)choose+=sel('logic','目标条件',{and:'两号同时出现',or:'至少出现一号'})
  const a=+q.a,b=+q.b
  let ids=[]
  for(let j=tri?u+v:same?0:ab?1:v;j<T;j++){
   if(ab?pre[+q.ab].every(x=>R[j-1][s].includes(x)):tri?R[j-v-u][s].includes(a)&&R[j-v][s].includes(b):R[j-(same?0:v)][s].includes(a))ids.push(j)
  }
  const p=pair&&q.logic==='or'?1-comb(M-2,K)/comb(M,K):pair||ab?comb(K,2)/comb(M,2):same&&ns===s?(K-1)/(M-1):K/M
  let targets=pair||ab?pairList(M):list(M).filter(x=>!(same&&ns===s&&x===a)).map(x=>[x])
  const tail=ids.filter(i=>i>=cut).length
  const rows=targets.map(t=>{
   let h=0,l=0
   for(let j of ids){
    const nums=R[j][ns]
    if(pair&&q.logic==='or'?t.some(x=>nums.includes(x)):t.every(x=>nums.includes(x))){h++;if(j>=cut)l++}
   }
   return {t,h,l}
  })
  choose+=sel('order','展示顺序',{num:'号码顺序',hit:'出现次数降序'})
  if(q.order==='hit')rows.sort((a,b)=>b.h-a.h)
  out=stats([[ids.length,'条件样本'],[targets.length,'目标数'],[pct(p),'单项公平基准']])+
   hint('前段 '+(ids.length-tail)+' 次，后段 '+tail+' 次。每一行单独比较，排序仅供查阅。')+
   (ids.length<30?note('样本不足 30 次，不能据此排除未出现的号码。'):'')+
   tab(Z[g][ns]+'目标 次数 频率 前段 后段',rows.map(r=>tr([labelPair(r.t),r.h,bar(r.h,ids.length),pct(r.h-r.l,ids.length-tail),pct(r.l,tail)])))
  if(ab){
   const p4=D.pairs[tag]
   out+=more('四点图形汇总 · '+period(),hint('同一形状、同一期里相同目标对只计一次。')+tab('形状 机会 命中 频率',p4.categories.map(([name,n,h])=>tr([name,nf(n),nf(h),pct(h,n)]))))
  }
 }
 return section('号码路径 · '+z,grid(how,choose)+out)+section('如何识别偶然巧合',hint(period())+'<p>连续三期的全部 84,636 条有向路径均允许重号。把单号带号、共现、后区双号、步长和方向等一起检验，173,785 项中有 352 项未经校正达到 5% 门槛，校正后为 0。四点图形与遗漏只做描述统计。</p>')
}
function quota(g,ts,tf,format,choices){
 const [N,K,t,u,v]=D.cfg[g][ts], [m,e]=format.split('+').map(Number),p=ts==='main'?m:e
 const other=comb(ts==='main'?e:m,7-K),den=comb(N,K)
 const primes=prime.filter(i=>i<=N).length
 const caps={big:[N-t+1,t-1],odd:[Math.ceil(N/2),Math.floor(N/2)],zone:[u,v-u,N-v],road:[Math.floor(N/3),Math.floor((N+2)/3),Math.floor((N+1)/3)],prime:[primes,N-1-primes,1]}[tf]
 const opts=[]
 function build(a,left){
  if(a.length<caps.length){
   for(let i=0;i<=Math.min(left,caps[a.length]);i++)build([...a,i],left-i)
  }else if(!left){
   let c=choices.map(x=>x.split(':').reduce((n,d,i)=>n*comb(a[i],+d),1))
   let fair=sum(choices.map((t,i)=>c[i]?C[ts][tf][t]:0))/den
   opts.push({label:a.join(':'),c,other,fair})
  }
 }
 build([],p)
 return opts
}
function pool(){
 let {txt,one,choices,desc,ts,tf,name}=conditions(true)
 const choose=sel('mode','复式规格',kv(g==='ssq'?['8+1','8+2','7+4']:['7+2','7+3','5+7']))
 const opts=quota(g,ts,tf,q.mode,choices),snap=D.pools[[g,ts,q.mode,tf].join('/')],hist=one.n
 for(let r of opts)r.h=sum(choices.map((v,i)=>r.c[i]?one.ct[v]:0))
 opts.sort((a,b)=>(b.h-a.h)+30*(b.fair-a.fair)||+(b.label===snap.fair)-+(a.label===snap.fair)||a.label.localeCompare(b.label))
 const pick=sel('allocation','池内配额',kv(opts.map(r=>r.label)))
 const a=opts.find(t=>t.label===q.allocation),total=sum(a.c)*a.other
 const [b,p,r,h]=snap.counts
 return txt+section(name+' · 复式展开',grid(choose,pick)+hint(desc+' 的历史结果。每个比值按所选维度划分，配额表示池内号码个数。')+
 stats([[total,'实际注数'],[a.c.filter(Boolean).length,'覆盖形态数'],[pct(a.h,hist),'条件覆盖率']])+
 tab('单注形态 历史次数 展开注数 注数占比',choices.map((v,i)=>tr([v,one.ct[v],a.c[i]*a.other,bar(a.c[i]*a.other,total)],a.c[i]>0)))+
 note('覆盖仅表示拆出的注中至少有一注符合该项比例。并不代表具体号码命中。换同样数量的号码不会改变公平假设下的整注概率。'),'detail')+
 section('全部 '+opts.length+' 种配额',hint('按条件覆盖次数加 30 倍公平覆盖率排序，以减小小样本波动。无样本时只比较公平覆盖。点击配额查看展开。')+
 tab('配额 可覆盖形态 条件覆盖 公平覆盖',opts.map(r=>tr([item('allocation',r.label,r.label),r.c.filter(Boolean).length,pct(r.h,hist),pct(r.fair)],a===r))))+
 section('该项独立逐期对照',hint(period()+'。以下回测只使用目标项自身作为前态，与上面的自选条件分开。')+
 tab('取配额的依据 覆盖期数 占比',[['公平基准 · '+snap.fair,b],['只看上期',p],['按实际连长',r],['过去两期有序',h]].map(([t,x])=>tr([t,x+' / '+snap.n,pct(x,snap.n)])))+
 hint('只比较一项比例。换区、换规格不会把独立选出的配额强行拼成同一张票。'))
}
function leaders(fields=[...types,'sum',...(k===1?[]:['span'])]){
 return fields.map(f=>{
  let a=R.map(t=>t[s+'Stats'][f]),v=a[T-1],l=1
  while(l<T&&a[T-1-l]===v)l++
  const c=Object.create(null)
  let streak=0,n=0
  for(let i=0;i<T-1;i++){
   streak=a[i]===v?streak+1:0
   if(streak>=l){n++;c[a[i+1]]=(c[a[i+1]]||0)+1}
  }
  let high=Math.max(...Object.values(c))
  let second=Math.max(...Object.values(c).filter(x=>x<high))
  return {f,v,l,n,top:Object.keys(c).filter(x=>c[x]===high),second:Object.keys(c).filter(x=>c[x]===second)}
 })
}
function solve(set){
 const [M,K,t,u,v]=D.cfg[g][s]
 const test=set.map(o=>new Set(o.top))
 const asInts=ar=>ar.map(x=>x.split(':').map(Number))
 const one=test.slice(0,2).map(tt=>new Set(asInts([...tt]).map(r=>r[0])))
 const two=test.slice(2,5).map(tt=>new Set(asInts([...tt]).map(r=>r[0]*10+r[1])))
 const isPr=list(M).map(x=>+prime.includes(x));isPr.unshift(0)
 const ranges=(top,lim)=>[0,...list(lim)].map(x=>top.some(v=>{let [a,b]=v.split('–').map(Number);return x>=a&&x<=(b??a)}))
 const sm=ranges(set[5].top,K*M),sp=K>1?ranges(set[6].top,M):[true]
 let count=0
 function rec(first,last,pos,b,o,z1,z2,pr,r0,r1,total){
  if(pos===K){
   if(sm[total]&&sp[last-first]&&one[0].has(b)&&one[1].has(o)&&two[0].has(10*z1+z2)&&two[1].has(10*pr+K-pr-(first===1?1:0))&&two[2].has(10*r0+r1))count++
   return
  }
  for(let i=last+1;i<=M-K+pos+1;i++)rec(first||i,i,pos+1,b+(i>=t),o+i%2,z1+(i<=u),z2+(i>u&&i<=v),pr+isPr[i],r0+(i%3===0),r1+(i%3===1),total+i)
 }
 rec(0,0,0,0,0,0,0,0,0,0,0)
 return count
}
function joint(){
 const j=D.joint[tag],fields=leaders(),ok=fields.every(y=>y.n),x=j.length
 const key='solve/'+tag+'/'+T
 if(ok&&!cache.has(key))cache.set(key,solve(fields))
 const n=cache.get(key)
 return section(z+' · 各项首位能否同时满足',hint('截至 '+fmt(R.at(-1).issue)+' 期。按每项当前连长，取历史至少连续这么多期后的首位。保留全部并列，不加平滑。')+
 (!ok?note('存在零样本条件，暂不做拼接。'):n?box('枚举 '+nf(j.draws)+' 个'+z+'组合，有 <strong>'+nf(n)+'</strong> 个符合全部首位。'):note('没有合法组合能同时满足这些首位，无法直接按各项首位选号。'))+
 tab('形态 当前值×连长 样本 首位',fields.map(t=>tr([field(s,t.f),t.v+' × '+t.l,t.n,t.top.join('、')||'—'])))+
 hint(period()+'。'+z+'共有 '+nf(j.legal)+' 种可行联合形态。'+nf(x.available)+' 个各项均有样本的期次中，'+nf(x.impossible)+' 个无法拼成一注。此项仅用于核查约束冲突。')+actual(fields))
}
function test(){
 const r=D.test[g][s],meta=D.meta[g].meta
 const a=Object.keys(r),f=sel('audit','查看单项模型',allFields(s)),v=r[q.audit],m=v.hold
 const n=sum(a.map(f=>meta[s+'.'+f].states)),seen=sum(a.map(f=>meta[s+'.'+f].seen))
 const fix=x=>x[0].toFixed(6)
 const names={fair:'公平组合',base:'历史频率',prev:'上期同项',run:'实际连长',exact:'刚到连长',pair:'有序两期',chosen:'前段选定'}
 return section(z+' · 逐期检验',hint(period()+'。下列回测使用固定快照，不随基期选择改变。')+
 stats([[a.length,'指标'],[n,'合法状态'],[n-seen,'未出现']])+
 '<p>两彩四区先留出各自前 60 期，余下 6,390 期逐期计算。比较 5,536 套条件模型。每个目标在前段选出一种方法，后段只更新当时已知的历史计数。</p>'+
 box('52 项中，只有 1 项在后段的概率误差同时低于历史频率与公平基准。多重比较校正后，没有一项通过。')+
 hint('逐项看后段的 Brier 概率误差，越低越好。各行的类别数不同，只在同一行比较。')+
 tab('指标 公平基准 历史频率 前段选定',a.map(y=>{let x=r[y].hold;return tr([item('audit',y,field(s,y)),fix(x.fair),fix(x.base),fix(x.chosen)],y===q.audit)})))+
 section(field(s,q.audit)+' · 后段分解',f+box('前段选定的条件为 <strong>'+v.model+'</strong>。后段从 '+fmt(v.cut)+' 期开始。')+
 tab('依据 概率误差 首位命中 前二命中',Object.keys(names).map(y=>tr([names[y],fix(m[y]),pct(m[y][1]),pct(m[y][2])],y==='chosen')))+
 hint('单项模型用相当于 30 期的历史分布平滑。首位和前二为模型排序命中率，不能理解成整注中奖率。'),'detail')+
 section('四区范围 · 52 项指标',tab('分区 指标 状态 已见 未见',[['红球',15,414,350,64],['蓝球',7,31,31,0],['前区',15,378,340,38],['后区',15,103,103,0]].map(r=>tr(r,r[0]===z)))+
 hint('相同文字出现在不同分区或指标时分开计数。所有一维状态及相应连长均保留，同彩种可以跨项、跨区查看。联合形态限于已列指标，未穷举无限期序列。'))
}
function render(){
 g=q.g;s=q.s;z=Z[g][s];C=D.catalog[g];tag=g+'/'+s
 ;[N,k]=D.cfg[g][s]
 H=db[g]
 if(q.base&&!H.slice(2).some(x=>x.issue===q.base))q.base=''
 T=q.base?H.findIndex(x=>x.issue===q.base)+1:H.length
 R=H.slice(0,T);cut=Math.floor(T/2)
 $('games').innerHTML=buttons('g',G)
 $('tabs').innerHTML=buttons('tab',{all:'形态全表',paths:'号码走势',pool:'复式拆解',test:'逐期验证'})
 let base=kv(H.slice(2,-1).reverse().map(x=>x.issue),v=>'截至 '+fmt(v)+' 期')
 base.unshift(['','最新 · '+fmt(H.at(-1).issue)+' 期'])
 $('zone').innerHTML=buttons('s',Z[g])+(q.tab==='test'?'':'<div class="last">'+sel('base','',base)+'</div>')
 let fixed=q.tab==='test'
 $('basis').textContent=(fixed?period()+' · 固定快照':fmt(R[0].issue)+' — '+fmt(R.at(-1).issue)+' 期 · '+nf(T)+' 期 · '+(globalThis.H64?'离线快照':'站点历史库'))
 let [, ,b,u,v]=D.cfg[g][s]
 let text=({all,paths,pool,test})[q.tab]()
 $('panel').innerHTML=text+(q.tab==='pool'?joint():'')+
 section('统计口径',hint(z+' '+pad(1)+'–'+N+' 取 '+k+'，'+pad(b)+' 起为大。三区分界在 '+pad(u)+'、'+pad(v)+' 后。质合按质数、合数、01 分列。012 路按除以 3 的余数分组。连号、同尾按对数统计，重号与前一期比较。')+
 hint('公平基准按所有合法组合等可能计算。统计关联不能证明上期带动了下期。分区和各项结果可能重叠，不把不同表的频率相乘或相加。'))
 if(!globalThis.H64)try{
  const p=new URLSearchParams({game:g,tab:q.tab})
  if(q.base)p.set('base',q.base)
  history.replaceState(null,'','?'+p)
 }catch{}
}
function change(key,v){
 if(key==='quick'){
  q.f=v;q.dest='same';q.rule='min';q.win='all';q.active=keyCurrent();q.len=String(leaders([v])[0].l)
 }else if(key==='now'){q.len=String(v);q.active=keyCurrent();q.rule='min';q.win='all'}
 else if(key==='poolgo'){
  if(q.dest==='same'&&!types.includes(q.f))q.dest=s+'.big'
  else if(q.dest!=='same'&&!types.includes(q.dest.split('.')[1]))q.dest=q.dest.split('.')[0]+'.big'
  q.tab='pool'
 }else {
  q[key]=v
  if(key==='g'||key==='s'){
   if(key==='g'){q.base='';q.s='main'}
   Object.assign(q,{f:'big',len:'1',rule:'min',dest:'same',win:'all',first:null,ns:q.s,how:'family',audit:'big',goal:null})
  }
  if(key==='f')Object.assign(q,{len:'1',first:null})
  if(['g','s','f','base'].includes(key))q.active=null
 }
 if(key!=='allocation')q.allocation=null
 render()
 if(['active','allocation','gapNo','audit','poolgo'].includes(key))$('detail')?.scrollIntoView({block:'start'})
 else if(key==='tab')$('tabs')?.scrollIntoView({block:'start'})
}
function keyCurrent(){return R.at(-1)[s+'Stats'][q.f]}
let records=Object.create(null)
async function init(){
 let x=globalThis.H64
 if(!x){let res=await fetch('./history.json',{cache:'no-store'});if(!res.ok)throw Error('历史数据读取失败');x=await res.json()}
 for(let g of ['ssq','dlt'])db[g]=check(x,g)
 if(globalThis.H64)Object.assign(records,globalThis.R64||{})
 else try{const y=await fetch('./research.json',{cache:'no-store'});if(y.ok)addRecords((await y.json()).records)}catch{}
 render()
 document.addEventListener('change',e=>{let a=e.target;if(a.matches('select[data-set]'))change(a.dataset.set,a.value)})
 document.addEventListener('click',e=>{let a=e.target.closest('button[data-set]');if(a)change(a.dataset.set,a.dataset.val)})
 if(globalThis.atlasTest64)Object.assign(globalThis.atlasTest64,{change,metric,render,check,groups,leaders,solve,quota,families,conditions,db,q,records,addRecords,tickets,actual})
}
init().catch(e=>{$('panel').textContent='本页暂时无法加载。请核对开奖数据后再刷新。'+e.message;console.error(e)})
})()

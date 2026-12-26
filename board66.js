import {trace67} from './rays67.js'
import {cfg66,shape66,fees66,draws66} from './grid66.js'
const colors67={repeat:['重号','#08756a'],step:['等步斜连','#c06400'],skip:['隔期连线','#3376bd'],v:['V 形','#8051bf'],iv:['倒 V','#ae3c87'],box:['矩形','#078394'],par:['平行四边形','#61741a'],trap:['梯形','#b75539'],dia:['菱形','#5b58cd']}
const categories67=Object.keys(colors67)
const keyPoint67=t=>t.side+t.n
const pin67=x=>x.types.length>1?'#a24d00':colors67[x.types[0]][1]
const nextDraw67={issue:'2026148',date:'2026-12-26',main:[4,10,23,28,33],extra:[4,9]}
export function synced67(g,source){
 const last=source.length?source.reduce((a,b)=>a.date>b.date?a:b):null
 const temp=g==='dlt'&&last?.date==='2026-12-23'&&String(last.issue).endsWith('26147')&&last.main.join(',')==='2,17,18,23,32'&&last.extra.join(',')==='5,12'
 return {temp,raw:temp?source.concat([nextDraw67]):source}
}
export function styles67(){
 return {on:false,base:true,special:true,arrows:true,onlyMulti:false,chosen:'',types:new Set(categories67)}
}
export function targets67(graph,options){
 if(!options.on||!options.arrows)return []
 const result=[]
 for(const x of graph.future){
  const types=x.types.filter(t=>options.types.has(t)),paths=x.paths.filter(p=>options.types.has(p.type))
  if(!paths.length||options.onlyMulti&&types.length<2||options.chosen&&keyPoint67(x)!==options.chosen)continue
  result.push({...x,types,paths})
 }
 return result
}
const line67=(points,color,w,alpha=1,dashed=false)=>'<polyline fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+color+'" opacity="'+alpha+'" stroke-width="'+w+'" vector-effect="non-scaling-stroke" '+(dashed?'stroke-dasharray="4 3" ':'')+'points="'+points.map(a=>a.join(',')).join(' ')+'"/>'
export function paths67(g,rows,graph,o){
 if(!o.on||!rows.length)return ''
 const {N,K,E}=cfg66(g)
 const point=(side,[n,i])=>[n-.5+(side==='main'?0:N),i+.5]
 let h=''
 if(o.base)for(const side of ['main','extra']){
  const main=side==='main'
  for(let r=0;r<(main?K:E);r++){
   h+=line67(rows.map((t,i)=>point(side,[t[side][r],i])),main?'#567f79':'#4175b9',main?1.3:1.6,main?.39:.65)
  }
 }
 if(o.special)for(const x of graph.history)if(o.types.has(x.type))h+=line67(x.pts.map(p=>point(x.side,p)),colors67[x.type][1],1.95,o.chosen?.24:.83)
 for(const t of targets67(graph,o))for(const p of t.paths){
  h+=line67(p.pts.slice(0,-1).map(z=>point(t.side,z)),colors67[p.type][1],o.chosen?3.2:2.15,.95)
 }
 return h
}
// Draw in actual CSS pixels. Shorten each arrow at the ring, never at the digit.
export function arrows67(g,list,count,d,landing){
 const {N}=cfg66(g),{cw,rh,ball}=d
 let out=''
 for(const t of list){
  const pt=([n,i])=>[(n-.5+(t.side==='main'?0:N))*cw,(i+.5)*rh]
  const tx=pt([t.n,count])[0],ty=landing
  for(const p of t.paths){
   const clr=colors67[p.type][1]
   const from=[p.pts.at(-2)]
   if(p.pts.length===4)from.push(p.pts[0])
   for(const a of from){
    const [sx,sy]=pt(a),len=Math.hypot(tx-sx,ty-sy)
    if(!len)continue
    const ux=(tx-sx)/len,uy=(ty-sy)/len,r=Math.min(ball*.52,len*.41)
    const base=Math.min(len*.39,ball*.47),apex=Math.min(len*.43,r)
    const px=tx-apex*ux,py=ty-apex*uy
    const w=Math.max(2,Math.min(4,cw*.14)),edge=Math.min(7,len*.28)
    const bx=px-edge*ux,by=py-edge*uy
    out+=line67([[sx+ux*base,sy+uy*base],[px,py]],clr,2.3,.96,true)
    out+='<path fill="'+clr+'" d="M'+px+' '+py+' L'+(bx-uy*w)+' '+(by+ux*w)+' L'+(bx+uy*w)+' '+(by-ux*w)+'Z"/>'
   }
  }
 }
 return out
}

const pad=n=>String(n).padStart(2,'0')
const seq66=(n,f)=>Array.from({length:n},(_,i)=>f(i+1)).join('')
const title66=g=>g==='ssq'?'双色球':'大乐透'
const marks=[['sum','和值'],['span','跨度'],['zone','区间比',1],['odd','奇偶比'],['big','大小比'],['prime','质合一',1],['road','012 路',1]]
const btn=(a,label,cl='',attr='')=>'<button data-a="'+a+'" class="'+cl+'" '+attr+'>'+label+'</button>'
const indexAttr=i=>'data-i="'+i+'"'
const blank=()=>({main:[],extra:[]})
const sorted=a=>a.slice().sort((x,y)=>x-y)
const clone=p=>({main:sorted(p.main),extra:sorted(p.extra)})
const empty=p=>p.main.length+p.extra.length===0
export const toText66=p=>p.main.map(pad).join(' ')+' + '+p.extra.map(pad).join(' ')
export const key66=g=>'dual.board66.'+g
export function restore66(g,raw){
 const fresh=()=>({rows:Array.from({length:4},blank),idx:0,shelf:[]})
 if(!raw)return fresh()
 function clean(p,saved=false){
  if(!fees66(g,p.main,p.extra).ready&&saved)throw Error('预选号码不完整')
  return clone(p)
 }
 try{
  const obj=JSON.parse(raw)
  if(!Array.isArray(obj.rows)||obj.rows.length<1||obj.rows.length>32||!Array.isArray(obj.shelf)||obj.shelf.length>100)return fresh()
  return {rows:obj.rows.map(p=>clean(p)),idx:Number.isInteger(obj.idx)&&obj.idx>=0&&obj.idx<obj.rows.length?obj.idx:0,shelf:obj.shelf.map(p=>clean(p,true))}
 }catch{return fresh()}
}
export function edit66(g,s,op,i,side,n){
 const check=(a,k)=>Number.isInteger(k)&&k>=0&&k<a.length
 const {rows,idx,shelf}=s,p=rows[idx]
 if(op==='row'||op==='toggle'){
  if(!check(rows,i))throw Error('没有这一组')
  if(op==='toggle'){
   const c=cfg66(g)
   if(!['main','extra'].includes(side)||!Number.isInteger(n)||n<1||n>(side==='main'?c.N:c.B))throw Error('号码超出范围')
   const ns=rows[i][side]
   rows[i][side]=ns.includes(n)?ns.filter(v=>v!==n):sorted([...ns,n])
  }
  s.idx=i
 }else if(op==='clear'){rows[idx]=blank()}
 else if(op==='up'||op==='down'){
  const j=idx+(op==='up'?-1:1)
  if(check(rows,j)){rows[idx]=rows[j];rows[j]=p;s.idx=j}
 }else if(op==='delete'){
  rows.splice(idx,1)
  if(!rows.length)rows.push(blank())
  s.idx=Math.min(idx,rows.length-1)
 }else if(op==='save'){
  if(!fees66(g,p.main,p.extra).ready)throw Error('号码还没选够，请补齐后再添加')
  if(shelf.some(x=>toText66(x)===toText66(p)))throw Error('这组已在预选中')
  if(shelf.length>=100)throw Error('预选已满，请先整理预选')
  shelf.unshift(clone(p))
 }else if(op==='remove'){
  if(check(shelf,i))shelf.splice(i,1)
 }else if(op==='load'||op==='add'||op==='dup'){
  if(op==='load'&&!check(shelf,i))throw Error('找不到这组预选')
  const copy=op==='add'?blank():clone(op==='load'?shelf[i]:p)
  const k=op==='load'?rows.findIndex(empty):-1
  if(k>=0){rows[k]=copy;s.idx=k}
  else{
   if(rows.length>=32)throw Error('最多保留 32 组草稿，请先整理')
   rows.push(copy);s.idx=rows.length-1
  }
 }else throw Error('无法识别操作')
 return s
}
export function layout66(g,width,height,rows,groups,zoom=0){
 const {N,B}=cfg66(g),compact=height<365,Q=n=>Math.floor(n*4)/4
 const gut=compact?60:width<740?73:84,dow=compact?18:width<740?21:25
 const fit=Q((width-gut)/(N+B))
 const cw=zoom===2?36:zoom===1?Math.min(22,Math.max(14,fit)):width<690&&!compact?30:Math.max(14,Math.min(36,fit))
 const fitH=Q((height-1)/(Math.min(15,rows)+groups+2))
 let rh=zoom===2?36:zoom===1?Math.min(22,Math.max(14,fitH)):Math.max(compact?13:22,Math.min(42,fitH))
 // Leave room for history between the sticky heading and the draft rows.
 rh=Math.max(12,Math.min(rh,Q(height/(groups+4))))
 const u=Math.min(cw,rh),fs=Math.max(9,Math.min(17,Q(.54*u))),bf=Math.max(9,Math.min(17,Q(.54*u)))
 const ball=Math.min(32,Math.floor(u*.89)),numbers=cw*(N+B),mw=Math.max(48,Math.ceil(fs*3.65)),ww=Math.max(62,Math.ceil(fs*4.5))
 return {gut,dow,cw,rh,fs,bf,ball,numbers,mw,ww,paper:gut+numbers+mw*4+ww*3}
}
function meta66(stats,header=false){
 return marks.map(([key,name,wide])=>'<span class="meta66'+(wide?' wide66':'')+'">'+(header?name:stats?stats[key]:'')+'</span>').join('')
}
function cells66(c,fn){
 const [a,b]=c.bounds
 const group=(side,n,isExtra)=>fn(side,n,'num66'+(isExtra?' extra66':n>a&&n<=b?' middle66':'')+((isExtra?n===c.B:n===a||n===b||n===c.N)?' end66':''),' data-side="'+side+'" data-n="'+n+'"')
 return seq66(c.N,n=>group('main',n,false))+seq66(c.B,n=>group('extra',n,true))
}
const ball66=(n,hot=false)=>'<span class="hit66'+(hot?' long66':'')+'">'+pad(n)+'</span>'
export function bank66(g,s,fold=false){
 if(fold)return ''
 const c=cfg66(g),start=Math.floor(s.idx/4)*4
 return s.rows.slice(start,start+4).map((p,k)=>{
  const i=start+k
  return '<div class="gr pick66'+(i===s.idx?' active66':'')+'">'+
   btn('row','<b>'+(i+1)+'</b>选号','gut',indexAttr(i)+' aria-pressed="'+(s.idx===i)+'"')+
   cells66(c,(side,n,cl,attr)=>{
    const on=p[side].includes(n)
    return '<button class="'+cl+'" data-row="'+i+'"'+attr+' aria-label="第'+(i+1)+'组'+c[side]+pad(n)+'" aria-pressed="'+on+'">'+(on?ball66(n):pad(n))+'</button>'
   })+meta66(p.main.length?shape66(g,p.main):null)+'</div>'
 }).join('')
}
export function renderMarkup66(g,rows,s,opt={}){
 const c=cfg66(g),{N,B,bounds:[a,b]}=c
 const zones=[[a,'一区'],[b-a,'二区'],[N-b,'三区'],[B,c.extra]].map(([w,label],i)=>'<div class="zone66'+(i===3?' blue66':'')+'" style="width:calc('+w+' * var(--cw))">'+label+'</div>').join('')
 const head='<div id="linehead"><div class="gut">'+btn('sort','期次<span class="tri">'+(opt.rev?'▼':'▲')+'</span>','idx66','aria-label="切换期号顺序"')+'<div class="day66">星<br>期</div></div><div class="head66"><div>'+zones+'</div><div>'+
  cells66(c,(side,n,cl,attr)=>'<button class="'+cl+'"'+attr+' aria-label="选择'+c[side]+pad(n)+'">'+pad(n)+'</button>')+'</div></div>'+meta66(null,true)+'</div>'
 const points=[]
 rows.forEach((r,i)=>{for(const n of r.extra)points.push((N+n-.5)+','+((opt.rev?rows.length-1-i:i)+.5))})
 const view=opt.rev?rows.slice().reverse():rows
 const body=view.map((r,i)=>{
  const sideColumn='<div class="gut">'+btn('issue',r.issue.slice(2),'idx66','data-issue="'+r.issue+'" title="'+r.date+'"')+'<span class="day66">'+('日一二三四五六'.indexOf(r.weekday)||7)+'</span></div>'
  const values=cells66(c,(side,n,cl,attr)=>{
   const miss=(side==='main'?r.missMain:r.missExtra)[n-1]
   return '<div class="'+cl+'"'+attr+' title="'+c[side]+pad(n)+' · '+(miss?'遗漏 '+miss+' 期':'开出')+'">'+
    (miss?(opt.misses===false?'':'<span class="miss66">'+miss+'</span>'):ball66(n,side==='main'&&r.hotMain.includes(n)))+'</div>'
  })
  return '<div class="gr hist66'+((i+1)%5===0?' five66':'')+'">'+sideColumn+values+meta66(r.stats)+'</div>'
 }).join('')
 const attrs=' aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 '+(N+B)+' '+rows.length+'"'
 const track='<svg id="track66"'+attrs+'>'+(opt.lines===false?'':'<polyline points="'+points.join(' ')+'" stroke="#557fd4" stroke-width="1.85" opacity=".94" vector-effect="non-scaling-stroke"/>')+'</svg>'
 return '<div id="paper">'+head+'<div id="hist">'+body+track+'<svg id="paint66"'+attrs+'></svg></div><div id="bank">'+bank66(g,s,opt.fold)+'</div></div>'
}
function note66(g,p){
 const {bets,cost,ready}=fees66(g,p.main,p.extra),c=cfg66(g)
 const need=[[c.main,c.K-p.main.length],[c.extra,c.E-p.extra.length]].filter(a=>a[1]>0).map(a=>a[1]+'个'+a[0]).join('、')
 return ready?bets.toLocaleString('zh-CN')+' 注 · '+cost.toLocaleString('zh-CN')+' 元':'还差 '+need
}
function chips66(p){
 return '<div class="nums66">'+['main','extra'].map(side=>p[side].map(n=>'<span class="sq66'+(side==='extra'?' blue':'')+'">'+pad(n)+'</span>').join('')).join('')+'</div>'
}
function info66(g,p){
 const v=shape66(g,p.main)
 return '<div class="sumcard"><div class="split"><b>'+p.main.length+' + '+p.extra.length+'</b><b>'+note66(g,p)+'</b></div>'+
  (p.main.length?'<div class="summary">'+marks.map(([key,name])=>'<span>'+name+' '+v[key]+'</span>').join('')+'</div>':'')+'</div>'
}
export async function init66(){
 const $=id=>document.getElementById(id),chart=$('chart'),sheet=$('sheet'),desk=$('desk')
 const snap=globalThis.SNAP66
 const param=new URLSearchParams(location.search).get('game')
 let g=param==='dlt'||(!param&&snap)?'dlt':'ssq',source
 try{
  source=snap||await fetch('./history.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()})
 }catch{
  chart.innerHTML='<div class="boot">历史数据暂不可用。请检查网络后重试。<p>'+btn('retry','重新加载','primary')+'</p></div>'
  chart.querySelector('button').onclick=()=>location.reload()
  return
 }
 const model={},memory={},undo={ssq:[],dlt:[]},end={ssq:'',dlt:''},inkStore=new Map()
 const opt={rev:false,lines:false,misses:true,fold:false}
 const landscape=matchMedia('(orientation:landscape) and (max-height:540px)')
 let focus=landscape.matches,zoom=0,s,c,all,rows,dim,viewKey,drawMode='',activeStroke=null
 let local=true,dialog='',timer,timerMsg,frame
 const pick=()=>s.rows[s.idx]
 const auto=styles67(),temps={},autoBtn=$('auto67'),tool=$('tools67')
 auto.on=!!snap
 let graph={history:[],future:[]},currentLand=[],keepReverse=false,keepFold=false
 function baseDate(){
  const shown=rows.at(-1).issue.slice(2)
  return end[g]?'回看 '+shown+' → 下一期':shown+' → 下期'
 }
 function controls67(){
  autoBtn.setAttribute('aria-pressed',auto.on)
  autoBtn.textContent=auto.on?'连线开':'连线关'
  tool.hidden=!auto.on
  if(!auto.on)return
  const sw=(id,label)=>btn('sw67',label,'','data-key="'+id+'" aria-pressed="'+auto[id]+'"')
  tool.innerHTML=sw('base','历史')+sw('special','图形')+sw('arrows','下期指向')+
   btn('view67','落点与图例','show67')+
   (auto.chosen?btn('all67','取消聚焦','clear67'):'')+
   btn('end67',baseDate(),'jump67')+
   '<small>虚线落点 · 双圈为多类汇合</small>'
 }
 function autoGraph(){
  auto.chosen=''
  graph=auto.on?trace67(g,rows):{history:[],future:[]}
  controls67()
 }
 function syncDots(){
  if(!auto.on)return
  currentLand=targets67(graph,auto)
  const t=$('bank')
  for(const el of t.querySelectorAll('.landing67')){
   el.classList.remove('landing67','double67')
   el.style.removeProperty('--tint')
   el.removeAttribute('title')
  }
  for(const item of currentLand){
   const el=t.querySelector('.active66 [data-side="'+item.side+'"][data-n="'+item.n+'"]')
   if(!el)continue
   el.classList.add('landing67')
   if(item.types.length>1)el.classList.add('double67')
   el.style.setProperty('--tint',pin67(item))
   el.title=item.types.map(t=>colors67[t][0]).join('、')+' · 点选或取消'
  }
 }
 function position67(){
  if(!auto.on||!dim)return
  const overlay=$('reach67')
  if(!overlay)return
  const drift=chart.scrollHeight-chart.clientHeight-chart.scrollTop
  overlay.style.visibility=drift>2?'hidden':'visible'
  overlay.style.clipPath='inset(0 0 0 '+Math.max(0,chart.scrollLeft)+'px)'
  const jump=tool.querySelector('.jump67')
  if(jump)jump.textContent=drift>2?'↓ 回到落点':baseDate()
 }
 function aim67(){
  const svg=$('reach67')
  if(!auto.on||!svg||!dim)return
  if(!currentLand.length||opt.fold){svg.innerHTML='';return}
  const actual=$('bank').querySelector('.active66')
  if(!actual)return
  const hist=$('hist'),paper=$('paper')
  // The sticky bank can already be pinned. Offset from its natural bottom
  // instead of the visible position while scrolling through an older period.
  const height=paper.getBoundingClientRect().height-hist.offsetTop-$('bank').getBoundingClientRect().height
  const landing=height+actual.offsetTop+dim.rh/2
  svg.style.top=hist.offsetTop+'px'
  svg.style.height=(landing+dim.rh/2)+'px'
  svg.innerHTML=arrows67(g,currentLand,rows.length,dim,landing)
  position67()
 }
 function layer67(snapToBottom=false){
  controls67()
  if(auto.on){
   $('track66').innerHTML=paths67(g,rows,graph,auto)
   if(auto.arrows&&opt.fold){opt.fold=false;foot()}
   syncDots()
  }
  resize(snapToBottom)
 }
 function switch67(){
  auto.on=!auto.on
  if(auto.on){
   keepReverse=opt.rev;keepFold=opt.fold;opt.rev=false
   if(auto.arrows)opt.fold=false
  }else{opt.rev=keepReverse;opt.fold=keepFold}
  render()
  if(auto.on)msg('历史实线，下一期用虚线指向当前组。点圈内号码才会选入')
 }
 function badge67(t){return '<i class="key67" style="background:'+colors67[t][1]+'"></i>'+colors67[t][0]}
 function inspect67(keep=false){
  const opts={...auto,arrows:true,chosen:''},items=targets67(graph,opts)
  const visiblePaths=p=>p.pts.map(([n,j])=>(j===rows.length?'下期':rows[j].issue.slice(2))+'·'+pad(n)).join(' → ')
  const selected=pick()
  let h='<p><b>'+baseDate()+'　·　第 '+(s.idx+1)+' 组</b><br>实线连接已开号码，虚线箭头指到当前选号行。双圈代表至少两类图形汇合。颜色表示图形种类，不能换算成中奖概率。</p>'+
   '<div class="tools">'+btn('back67','前一页')+btn('forward67','后一页','',end[g]?'':'disabled')+btn('latest','回到最新')+'</div>'+
   '<div class="tools">'+btn('multi67',auto.onlyMulti?'显示所有落点':'只看多类汇合',auto.onlyMulti?'primary':'')+btn('reset67','恢复九类')+'</div>'+
   '<div class="types67">'+categories67.map(t=>btn('type67',badge67(t),'','data-type="'+t+'" aria-pressed="'+auto.types.has(t)+'"')).join('')+'</div>'+
   '<small>点图例可隐藏或显示。历史线按每期从小到大的位置分别相连，主区为灰绿，副区为蓝。'+(auto.arrows?'':'当前下期指向已关闭，点「看路径」可开启。')+'</small>'
  for(const side of ['main','extra']){
   const hits=items.filter(t=>t.side===side)
   h+='<h3>'+c[side]+'　'+hits.length+' 个落点</h3>'
   if(!hits.length)h+='<p class="status66">当前条件下无落点，不补号。</p>'
   for(const item of hits){
    const k=keyPoint67(item),on=selected[side].includes(item.n)
    h+='<div class="item67"><div class="split"><b style="color:'+pin67(item)+'">'+pad(item.n)+'</b><span>'+item.types.map(badge67).join(' ')+'</span>'+
    btn('locate67','看路径','', 'data-point="'+k+'"')+btn('put67',on?'取消':'选入',on?'':'primary','data-point="'+k+'"')+'</div>'+
    '<details><summary>'+item.paths.length+' 条路径 · 查看期号和号码</summary>'+item.paths.map(p=>'<p>'+badge67(p.type)+'　'+visiblePaths(p)+'</p>').join('')+'</details></div>'
   }
  }
  h+='<details class="notes67"><summary>图形的判定与局限</summary><p>同号连出两期后向下延长。相邻期号码差 1 至 3 格，等步延长或等幅折返。隔期线每隔一期取一个点，步长 0 至 3。四边形用局部固定模板匹配矩形、平行四边形、梯形与菱形。只有已知三个顶点且仅缺下一期一个顶点时才补画。</p><p>列表按图形类别数、路径数、路径涉及的历史距离排列，同分按号码升序。线索共享历史号码，并非独立证据。点击期号回看时只读当时及此前的开奖。历史测试未显示稳定预测优势。</p></details>'
  show('view67','落点与图例',h,keep)
 }
 function do67(a,data){
  if(a==='auto67')return switch67()
  if(a==='view67')return inspect67()
  if(a==='back67'||a==='forward67'){
   const k=all.findIndex(x=>x.issue===rows.at(-1).issue),number=Number($('range66').value)
   if(a==='back67'&&rows[0].issue===all[0].issue)return msg('已经是最早一页')
   const u=a==='back67'?Math.max(0,k-number):Math.min(all.length-1,k+number)
   end[g]=u===all.length-1?'':all[u].issue;close();render();return
  }
  if(a==='sw67'){
   const k=data.key
   if(!['base','special','arrows'].includes(k))return
   auto[k]=!auto[k]
   if(k==='arrows')auto.chosen=''
   layer67(k==='arrows'&&auto.arrows);return
  }
  if(a==='all67'){auto.chosen='';layer67(true);return}
  if(a==='end67'){auto.arrows=true;layer67(true);return}
  if(a==='multi67'||a==='type67'||a==='reset67'){
   if(a==='multi67')auto.onlyMulti=!auto.onlyMulti
   if(a==='reset67'){auto.types=new Set(categories67);auto.onlyMulti=false}
   if(a==='type67'&&categories67.includes(data.type)){
    if(auto.types.has(data.type))auto.types.delete(data.type)
    else auto.types.add(data.type)
   }
   auto.chosen='';layer67(true);inspect67(true);return
  }
  const item=graph.future.find(t=>keyPoint67(t)===data.point)
  if(!item)return
  if(a==='locate67'){
   close();auto.chosen=data.point;auto.arrows=true;layer67(true)
   const x=(item.side==='main'?0:c.N)+item.n-.5
   chart.scrollLeft=Math.max(0,x*dim.cw-(chart.clientWidth-dim.gut)/2)
   msg(c[item.side]+pad(item.n)+' · '+item.types.filter(t=>auto.types.has(t)).map(t=>colors67[t][0]).join('、')+'　点落点可选入')
  }
  if(a==='put67'){change('toggle',s.idx,item.side,item.n);inspect67(true)}
 }

 const msg=txt=>{
  if(sheet.open&&$('dialogmsg')){
   $('dialogmsg').textContent=txt;clearTimeout(timerMsg)
   timerMsg=setTimeout(()=>{if($('dialogmsg'))$('dialogmsg').textContent=''},2300)
  }else{
   const t=$('toast');t.textContent=txt;t.hidden=false;clearTimeout(timer)
   timer=setTimeout(()=>{t.hidden=true},2100)
  }
 }
 function persist(){
  try{localStorage.setItem(key66(g),JSON.stringify(s));local=true}
  catch{if(local)msg('浏览器无法保存，草稿仅本次可用');local=false}
 }
 function setGame(next){
  try{
   const patch=synced67(next,source[next]);temps[next]=patch.temp
   const data=model[next]||(model[next]=draws66(next,patch.raw))
   if(!data.length)throw Error('没有历史数据')
   all=data
  }catch(err){
   if(all){msg(title66(next)+'历史异常，请先核对数据');return}
   chart.innerHTML='<div class="boot">历史记录未通过校验，请先同步开奖数据。</div>'
   return
  }
  g=next;c=cfg66(g)
  if(!memory[g]){
   let raw
   try{raw=localStorage.getItem(key66(g))}catch{local=false}
   memory[g]=restore66(g,raw)
  }
  s=memory[g]
  if(snap)document.body.classList.add('interactive66')
  if(!snap){
   try{const url=new URL(location.href);url.searchParams.set('game',g);history.replaceState(null,'',url.href)}catch{}
  }
  for(const b of document.querySelectorAll('button[data-game]'))b.setAttribute('aria-pressed',b.dataset.game===g)
  $('links').innerHTML=['一区','二区','三区',c.extra,'形态'].map((lab,i)=>btn('jump',lab,'',indexAttr(i))).join('')
  chart.scrollLeft=0;dim=null
  render()
  desk.dataset.ready66=g
 }
 function setFocus(value){
  focus=value
  document.body.classList.toggle('focus66',value)
  $('focus66').textContent=value?'退出':'专注'
  $('focus66').setAttribute('aria-pressed',value)
 }
 function resize(latest=false){
  if(!s||!$('bank'))return
  const old=dim,x=chart.scrollLeft,y=chart.scrollTop
  const edge=latest||(!opt.rev?chart.scrollHeight-chart.clientHeight-y<3:y<2)
  const h=chart.clientHeight,w=chart.clientWidth
  if(!w||!h)return
  dim=layout66(g,w,h,rows.length,$('bank').childElementCount,zoom)
  for(const [nm,v] of Object.entries(dim))chart.style.setProperty('--'+nm,v+'px')
  if(old&&dim.cw!==old.cw)chart.scrollLeft=x/old.cw*dim.cw
  if(edge)chart.scrollTop=opt.rev?0:chart.scrollHeight
  else if(old&&old.rh!==dim.rh)chart.scrollTop=y/old.rh*dim.rh
  $('zoom66').textContent=['自适应','紧凑','放大'][zoom]
  indicate()
  if(auto.on)aim67()
 }
 function later(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>resize())
 }
 function jumps(){return [0,...c.bounds,c.N,c.N+c.B]}
 function indicate(){
  if(auto.on)position67()
  if(!dim)return
  const x=chart.scrollLeft/dim.cw,offsets=jumps()
  let idx=offsets.reduce((r,t,i)=>x>=t-.4?i:r,0)
  if(x>0&&x+(chart.clientWidth-dim.gut)/dim.cw/2>=c.N&&x<c.N+c.B)idx=3
  if(chart.scrollLeft>1&&chart.scrollLeft+chart.clientWidth>=chart.scrollWidth-2)idx=4
  for(const b of $('links').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.i===idx)
 }
 function render(){
  const until=end[g]?all.findIndex(t=>t.issue===end[g])+1:all.length
  // Do not color a pair as a run of three using draws after the chosen cut-off.
  const visible=end[g]?draws66(g,all.slice(0,until)):all
  rows=visible.slice(-Number($('range66').value))
  $('range66').classList.toggle('past66',!!end[g])
  for(const item of $('range66').options)item.textContent=end[g]?end[g].slice(2)+' · '+item.value:'近'+item.value+'期'
  viewKey=[g,rows[0].issue,rows.at(-1).issue,opt.rev].join('/')
  activeStroke=null
  autoGraph()
  chart.innerHTML=renderMarkup66(g,rows,s,auto.on?{...opt,lines:false}:opt)
  if(auto.on){
   $('track66').innerHTML=paths67(g,rows,graph,auto)
   $('paper').insertAdjacentHTML('beforeend','<svg id="reach67" aria-hidden="true"></svg>')
  }
  $('legend').innerHTML=(temps[g]?'<span>已补录 26148</span>':'')+'<b>'+rows[0].issue.slice(2)+' – '+rows.at(-1).issue.slice(2)+' 期</b>'+
   (end[g]?btn('latest','回到最新'):'')+'<span><i style="background:#f24849"></i>'+c.main+'</span><span><i style="background:#b7282d"></i>连开 ≥ 3 期</span><span><i style="background:#5681d4"></i>'+c.extra+'</span>'+
   (opt.misses?'<span>空格数字为遗漏期数</span>':'')+'<span class="hint">点号码列选入当前组，左右滑动看完整形态</span>'
  // Pre-index columns once. A tap only changes the affected highlights and the draft strip.
  columns=new Map()
  for(const el of chart.querySelectorAll('#linehead [data-n],#hist [data-n]')){
   const k=el.dataset.side+el.dataset.n
   if(!columns.has(k))columns.set(k,[])
   columns.get(k).push(el)
  }
  marked=new Set()
  foot(false)
  paint()
  resize(true)
 }
 let columns,marked
 function foot(updateBank=true){
  const p=pick(),k=s.idx+1
  if(updateBank)$('bank').innerHTML=bank66(g,s,opt.fold)
  if(auto.on){syncDots();if(updateBank)aim67()}
  const desired=new Set(['main','extra'].flatMap(side=>p[side].map(n=>side+n)))
  for(const key of new Set([...marked,...desired])){
   if(desired.has(key)!==marked.has(key)){
    for(const el of columns.get(key)||[]){
     el.classList.toggle('track66',desired.has(key))
     if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',desired.has(key))
    }
   }
  }
  marked=desired
  $('current').innerHTML=btn('groups','第 '+k+' 组 ▾')+
   (empty(p)?'<span class="empty66">点选号行或走势中的号码列</span>':chips66(p))+
   '<span class="money"><strong>'+p.main.length+'+'+p.extra.length+'</strong>　'+note66(g,p)+'</span>'
  const chips=$('current').querySelector('.nums66')
  if(chips&&p.extra.length)chips.scrollLeft=chips.scrollWidth
  $('actions').innerHTML=btn('save','添加预选','primary')+btn('shelf','预选 '+s.shelf.length)+
   btn('delete','删除','minor')+btn('up','上移','minor',s.idx?'':'disabled')+btn('down','下移','minor',k<s.rows.length?'':'disabled')+
   btn('paint','画布'+(drawMode?'−':'+'),'minor')+btn('clear','清空','minor')+
   btn('more','更多')+btn('fold',opt.fold?'显示选号':'收起')+
   '<span class="storage">'+(local?'草稿保存在本机':'仅本次有效')+'</span>'+btn('expand','展开选号')
 }
 function change(op,i,side,n){
  try{
   const old=JSON.stringify(s),count=$('bank').childElementCount
   if(op==='undo'){
    if(!undo[g].length)return msg('没有可撤销的操作')
    s=memory[g]=restore66(g,undo[g].pop())
   }else{
    edit66(g,s,op,i,side,n)
    if(op!=='row'&&old!==JSON.stringify(s)){
     undo[g].push(old)
     if(undo[g].length>60)undo[g].shift()
    }
   }
   persist()
   if(op==='load'||op==='add'||op==='dup')opt.fold=false
   foot()
   if(count!==$('bank').childElementCount)resize()
   if(op==='save')msg('已添加到预选，共 '+s.shelf.length+' 组')
   if(op==='undo')msg('已撤销上一步')
   if(op==='clear'||op==='delete')msg(op==='clear'?'本组已清空，可在「更多」撤销':'本组已删除，可在「更多」撤销')
   return true
  }catch(err){msg(err.message);return false}
 }
 function show(kind,title,content,keep=false){
  const scroll=keep?sheet.scrollTop:0,notice=keep?$('dialogmsg')?.textContent:''
  dialog=kind
  sheet.innerHTML='<div class="dhead"><h2 id="dialogtitle">'+title+'</h2>'+btn('close','完成')+'</div><div class="dbody">'+content+'</div><div id="dialogmsg" role="status"></div>'
  if(!sheet.open){if(sheet.showModal)sheet.showModal();else sheet.setAttribute('open','')}
  if(notice&&$('dialogmsg'))$('dialogmsg').textContent=notice
  sheet.scrollTop=scroll
 }
 function close(){
  if(sheet.open){if(sheet.close)sheet.close();else sheet.removeAttribute('open')}
  dialog=''
 }
 function switchers(){
  return '<div class="tools">'+s.rows.map((p,k)=>btn('row','第 '+(k+1)+' 组',s.idx===k?'primary':'',indexAttr(k))).join('')+btn('add','＋ 新增组')+'</div>'
 }
 function expand(keep=false){
  const p=pick()
  const padArea=(side,n,need)=>'<div class="split"><h3>'+c[side]+' · 已选 '+p[side].length+'</h3><small>至少 '+need+' 个</small></div><div class="picks">'+
   seq66(n,x=>'<button class="bigpick'+(side==='extra'?' extra66':'')+'" data-side="'+side+'" data-n="'+x+'" aria-label="'+c[side]+pad(x)+'" aria-pressed="'+p[side].includes(x)+'">'+pad(x)+'</button>')+'</div>'
  show('expand',title66(g)+' · 第 '+(s.idx+1)+' 组',switchers()+padArea('main',c.N,c.K)+padArea('extra',c.B,c.E)+info66(g,p)+
   '<div class="tools">'+btn('save','添加预选','primary')+btn('copy','复制本组')+btn('undo','撤销')+btn('clear','清空本组','danger')+'</div><small>点同一个号可取消。形态按当前'+c.main+'全集计算。金额为每注 2 元的组合估算，不含追加。</small>',keep)
 }
 function groups(){
  show('groups','我的选号 · '+title66(g),s.rows.map((p,i)=>'<div class="savedrow"><div class="split"><b>第 '+(i+1)+' 组　'+p.main.length+'+'+p.extra.length+'</b>'+btn('row',i===s.idx?'当前组':'选这组',i===s.idx?'primary':'',indexAttr(i))+'</div>'+chips66(p)+'<small>'+note66(g,p)+'</small></div>').join('')+
    '<div class="tools">'+btn('add','＋ 新增组','primary')+btn('dup','复制为新组')+'</div>')
 }
 function more(){
  show('more','选号工具 · 第 '+(s.idx+1)+' 组',info66(g,pick())+
   '<div class="tools">'+btn('undo','撤销上一步','primary',undo[g].length?'':'disabled')+btn('copy','复制本组')+btn('paint',drawMode?'关闭画布':'画布＋')+btn('settings','走势设置')+'</div>'+
   '<h3>调整选号行</h3><div class="tools">'+btn('groups','查看全部组')+btn('add','新增一组')+btn('dup','复制为新组')+btn('up','上移','',s.idx?'':'disabled')+btn('down','下移','',s.idx+1<s.rows.length?'':'disabled')+btn('clear','清空本组','danger')+btn('delete','删除本组','danger')+'</div>'+
   '<p>每页最多显示 4 组。点下方组号可以切换。点历史号码列或列头，选入的是该列的号码，空格中的数字是遗漏期数。</p><small>'+
   (local?'草稿与预选按彩种保存在本机浏览器，清除浏览数据会丢失。':'当前浏览器限制存储，请及时复制。')+'自选独立保存，不会改动主研究员方案或历史锁单。</small>')
 }
 function shelf(keep=false){
  show('shelf',title66(g)+' · 预选 '+s.shelf.length+' 组',
   (s.shelf.length?'<div class="tools">'+btn('allcopy','全部复制','primary')+btn('undo','撤销上一步')+'</div>':'<p>还没有预选。选好一组完整号码，点「添加预选」即可保存。</p>')+
   s.shelf.map((p,i)=>'<div class="savedrow"><b>预选 '+(i+1)+'　'+note66(g,p)+'</b>'+chips66(p)+'<div class="tools">'+btn('load','放入选号行','primary',indexAttr(i))+btn('onecopy','复制','',indexAttr(i))+btn('remove','移除','danger',indexAttr(i))+'</div></div>').join('')+
   '<small>放入选号行时优先使用空行，已选号码会保留。'+(local?'仅保存在本机当前浏览器。':'仅本次有效，请及时复制。')+'</small>',keep)
 }
 function settings(){
  show('settings','走势设置 · '+title66(g),
   '<label class="field">显示遗漏期数<input type="checkbox" id="miss66" '+(opt.misses?'checked':'')+'></label>'+
   '<label class="field">常规模式显示'+c.extra+'连线<input type="checkbox" id="line66" '+(opt.lines?'checked':'')+'></label>'+
   '<label class="field">最新一期在上方（将关闭自动连线）<input type="checkbox" id="rev66" '+(opt.rev?'checked':'')+'></label>'+
   '<label class="field">截止期号<input type="text" id="end66" inputmode="numeric" maxlength="7" value="'+end[g]+'" placeholder="'+all.at(-1).issue.slice(2)+'"></label>'+
   '<div class="tools">'+btn('apply','应用设置','primary')+btn('latest','回到最新')+'</div>'+
   (temps[g]?'<p>工作台尚未同步 26148，图中已用 500 开奖页与新浪核对的 04 10 23 28 33 + 04 09 临时补齐，仅用于此图。</p>':'')+'<p>数据从 '+all[0].issue+' 到 '+all.at(-1).issue+' 期，共 '+all.length+' 期。输入 5 位或 7 位期号可以回看。点图中期号查看该期开奖。</p>'+
   '<p>灰白行是历史开奖，浅粉行可自选。深红球表示前后连开至少三期的整段记录。遗漏从历史首期累计。'+c.extra+'折线按每期从小到大依次连接，再连往下一期。</p>'+
   '<p>右侧统计按'+c.main+'计算。'+c.big+' 及以上为大号。质合一分别统计质数、合数、01。012 路按除以 3 的余数分类。复式行按所选号码池整体统计。</p>'+
   '<small>数据来自工作台历史库'+(snap?'的离线快照，后续开奖请在工作台查看':'')+'。走势仅供记录和研究，开奖结果以官方公布为准。</small>')
 }
 async function copyText(content){
  try{await navigator.clipboard.writeText(content);msg('号码已复制');return}catch{}
  show('copy','复制号码','<p>长按下方文字，选择复制。</p><textarea id="plain66" readonly></textarea>')
  const t=$('plain66');t.value=content;t.rows=Math.min(12,Math.max(3,content.split('\n').length+1));t.focus();t.select();t.setSelectionRange(0,content.length)
 }
 function paint(){
  const svg=$('paint66')
  if(!svg)return
  svg.classList.toggle('live',!!drawMode)
  const list=inkStore.get(viewKey)||[]
  const lines=activeStroke?[...list,activeStroke]:list
  svg.innerHTML=lines.map(x=>'<polyline points="'+x.pts.join(' ')+'" stroke="'+(x.kind==='pen'?'#b57100':'#008974')+'" stroke-width="2.5" opacity=".85" vector-effect="non-scaling-stroke"/>').join('')
  $('drawtools').hidden=!drawMode
  if(drawMode&&!activeStroke)$('drawtools').innerHTML='<b>画布</b>'+btn('line','直线',drawMode==='line'?'active':'')+btn('pen','画笔',drawMode==='pen'?'active':'')+btn('backink','撤销')+btn('erase','清画布')+btn('stopink','完成','primary')
 }
 function drawAt(e){
  const rect=$('paint66').getBoundingClientRect()
  function pos(pixel,length,max){
   const n=Math.max(0,Math.min(max-.0001,pixel/length*max))
   return drawMode==='line'?Math.floor(n)+.5:+n.toFixed(3)
  }
  return pos(e.clientX-rect.left,rect.width,c.N+c.B)+','+pos(e.clientY-rect.top,rect.height,rows.length)
 }
 chart.addEventListener('pointerdown',e=>{
  if(!drawMode||e.target.closest('#paint66')===null||activeStroke||e.button!==0)return
  e.preventDefault()
  $('paint66').setPointerCapture(e.pointerId)
  const at=drawAt(e)
  activeStroke={id:e.pointerId,pts:[at,at],kind:drawMode};paint()
 })
 function move(e){
  if(!activeStroke||e.pointerId!==activeStroke.id)return
  const p=drawAt(e)
  if(drawMode==='line')activeStroke.pts[1]=p
  else if(activeStroke.pts.at(-1)!==p)activeStroke.pts.push(p)
  paint()
 }
 chart.addEventListener('pointermove',move)
 chart.addEventListener('pointerup',e=>{
  if(!activeStroke||e.pointerId!==activeStroke.id)return
  move(e)
  if(!inkStore.has(viewKey))inkStore.set(viewKey,[])
  const set=inkStore.get(viewKey);set.push(activeStroke);if(set.length>100)set.shift()
  activeStroke=null;paint()
 })
 for(const type of ['pointercancel','lostpointercapture'])chart.addEventListener(type,e=>{
  if(e.pointerId===activeStroke?.id){activeStroke=null;paint()}
 })
 function action(e){
  const el=e.target.closest('[data-n],[data-a]')
  if(!el||el.disabled)return
  const {n,side,row,a,issue}=el.dataset,i=Number(el.dataset.i)
  if(a==='ssq'||a==='dlt'){if(g!==a||!s)setGame(a);return}
  if(!s)return
  if(a&&a.endsWith('67'))return do67(a,el.dataset)
  if(n){
   if(change('toggle',row===undefined?s.idx:+row,side,+n)&&sheet.open&&dialog==='expand')expand(true)
   return
  }
  switch(a){
   case 'jump':if(dim){
    const viewport=(chart.clientWidth-dim.gut)/dim.cw
    let left=jumps()[i]
    if(i===3)left-=Math.max(0,(viewport-c.B)/2)
    chart.scrollLeft=Math.max(0,left*dim.cw)
   }break
   case 'focus':setFocus(!focus);resize();break
   case 'zoom':zoom=(zoom+1)%3;resize();break
   case 'sort':if(auto.on){auto.on=false;opt.fold=keepFold;msg('倒序查看已关闭连线，开启后恢复由旧到新')}opt.rev=!opt.rev;render();break
   case 'fold':opt.fold=!opt.fold;if(auto.on){auto.arrows=!opt.fold;keepFold=opt.fold;controls67();$('track66').innerHTML=paths67(g,rows,graph,auto)}foot();resize();break
   case 'groups':groups();break
   case 'more':more();break
   case 'expand':expand();break
   case 'shelf':shelf();break
   case 'close':close();break
   case 'settings':settings();break
   case 'latest':end[g]='';close();render();break
   case 'apply':{
    let v=$('end66').value.trim()
    if(/^\d{5}$/.test(v))v='20'+v
    if(v&&!all.some(r=>r.issue===v))return msg('历史库内找不到此期，请核对期号')
    end[g]=v===all.at(-1).issue?'':v
    if(auto.on&&$('rev66').checked){auto.on=false;opt.fold=keepFold}
    opt.rev=$('rev66').checked;opt.misses=$('miss66').checked;opt.lines=$('line66').checked
    close();render();break
   }
   case 'issue':{
    const r=rows.find(t=>t.issue===issue)
    if(!r)return
    show('issue',title66(g)+' · '+r.issue+' 期','<p>'+r.date+'　星期'+r.weekday+'</p><div class="savedrow">'+chips66(r)+'</div>'+
      '<div class="summary">'+marks.map(([key,name])=>'<span>'+name+' '+r.stats[key]+'</span>').join('')+'</div><div class="tools">'+btn('until','回看到这期','primary','data-issue="'+issue+'"')+btn('latest','回到最新')+'</div>')
    break
   }
   case 'until':end[g]=issue===all.at(-1).issue?'':issue;close();render();break
   case 'save':change('save');break
   case 'row':case 'up':case 'down':case 'add':case 'dup':case 'clear':case 'delete':case 'load':case 'remove':case 'undo':{
    const kind=sheet.open?dialog:''
    if(kind&&!['expand','shelf'].includes(kind))close()
    if(!change(a,i))return
    if(kind==='expand')expand(a!=='add')
    else if(kind==='shelf'&&a!=='load')shelf(true)
    else if(kind)close()
    if(a==='load')msg('已放入第 '+(s.idx+1)+' 组')
    break
   }
   case 'onecopy':copyText(toText66(s.shelf[i]));break
   case 'allcopy':copyText(s.shelf.map(toText66).join('\n'));break
   case 'copy':if(empty(pick()))msg('本组还是空的');else copyText(toText66(pick()));break
   case 'paint':case 'line':case 'pen':case 'stopink':
    close();activeStroke=null
    drawMode=a==='stopink'||(a==='paint'&&drawMode)?'':a==='pen'?'pen':'line'
    paint();foot(false);resize()
    if(a==='paint'&&drawMode)msg('拖动连线，点「完成」恢复滑动。标记仅本次浏览保留')
    break
   case 'backink':inkStore.get(viewKey)?.pop();paint();break
   case 'erase':inkStore.delete(viewKey);paint();break
  }
 }
 document.addEventListener('click',action)
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return
  const r=sheet.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 })
 $('range66').addEventListener('change',()=>{if(s)render()})
 chart.addEventListener('scroll',indicate,{passive:true})
 setFocus(focus)
 setGame(g)
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(later).observe(chart)
 window.addEventListener('resize',later)
 if(landscape.addEventListener)landscape.addEventListener('change',e=>{setFocus(e.matches);later()})
}
if(typeof document!=='undefined')init66()

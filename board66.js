import {cfg66,shape66,fees66,draws66} from './grid66.js'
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
 const opt={rev:false,lines:true,misses:true,fold:false}
 const landscape=matchMedia('(orientation:landscape) and (max-height:540px)')
 let focus=landscape.matches,zoom=0,s,c,all,rows,dim,viewKey,drawMode='',activeStroke=null
 let local=true,dialog='',timer,timerMsg,frame
 const pick=()=>s.rows[s.idx]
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
   const data=model[next]||(model[next]=draws66(next,source[next]))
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
 }
 function later(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>resize())
 }
 function jumps(){return [0,...c.bounds,c.N,c.N+c.B]}
 function indicate(){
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
  chart.innerHTML=renderMarkup66(g,rows,s,opt)
  $('legend').innerHTML='<b>'+rows[0].issue.slice(2)+' – '+rows.at(-1).issue.slice(2)+' 期</b>'+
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
   '<label class="field">显示'+c.extra+'连线<input type="checkbox" id="line66" '+(opt.lines?'checked':'')+'></label>'+
   '<label class="field">最新一期在上方<input type="checkbox" id="rev66" '+(opt.rev?'checked':'')+'></label>'+
   '<label class="field">截止期号<input type="text" id="end66" inputmode="numeric" maxlength="7" value="'+end[g]+'" placeholder="'+all.at(-1).issue.slice(2)+'"></label>'+
   '<div class="tools">'+btn('apply','应用设置','primary')+btn('latest','回到最新')+'</div>'+
   '<p>数据从 '+all[0].issue+' 到 '+all.at(-1).issue+' 期，共 '+all.length+' 期。输入 5 位或 7 位期号可以回看。点图中期号查看该期开奖。</p>'+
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
   case 'sort':opt.rev=!opt.rev;render();break
   case 'fold':opt.fold=!opt.fold;foot();resize();break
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

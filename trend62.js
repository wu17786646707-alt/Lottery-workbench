// 号码组按其实际容量统计；只有与开奖等长的号码组才逐项比较形态。
import {measure62,limits62,sizes62,titles62 as sideNames} from './shape62.js'
import {match62} from './match62.js'
import {escapeHTML as esc,pad} from './core.js?v=18.0'
import {issueContext} from './issue-context.js'

const fields=[['odd','奇偶比'],['big','大小比'],['prime','质合·01'],['road','012 路'],['sum','和值'],['span','跨度'],['zone','三区']]
const stages=[['comp','主复式'],['A','单式 A'],['B','单式 B'],['C','单式 C'],['big','主大底'],['mid','主精选']]
const sides=['main','extra']
const name=(g,s)=>sideNames[g][s]
const width=(g,s)=>limits62[g][s]
const display=(g,n)=>g==='dlt'&&/^20\d{5}$/.test(n)?String(n).slice(2):String(n||'')
const digit=x=>x===null?'—':esc(x)
const total=(t,s)=>Array.isArray(t?.[s])?t[s].length:0
const single=(g,t)=>sides.every(s=>total(t,s)===sizes62[g][s])
const norm=(g,s,a)=>a?.length>0&&a.length<=width(g,s)&&new Set(a).size===a.length&&a.every(n=>Number.isInteger(n)&&n>=1&&n<=width(g,s))
const valid=(g,t)=>sides.every(s=>Array.isArray(t?.[s])&&norm(g,s,t[s]))
const pool=(record,key)=>record&&(['A','B','C'].includes(key)?record.singles?.['ABC'.indexOf(key)]:record[key])
const label=key=>stages.find(v=>v[0]===key)?.[1]
const options=(list,value)=>list.map(([k,x])=>'<option value="'+esc(k)+'"'+(value===k?' selected':'')+'>'+esc(x)+'</option>').join('')
const info=(g,s,n)=>{
 const p=measure62(g,s,[n])
 return [p.odd==='1:0'?'奇':'偶',p.big==='1:0'?'大':'小',n===1?'01 单列':p.prime==='1:0:0'?'质':'合',n%3+' 路',['一区','二区','三区'][p.zone.split(':').indexOf('1')]]
}
function glossary(g){
 return '奇数在前，大号在前。质合比按质数、合数、01 的顺序列出，01 单列。012 路按除以 3 的余数计数。'+
 (g==='ssq'?'红球从 17 起为大，三区止于 11、22、33。蓝球从 09 起为大，三区止于 06、11、16。':'前区从 18 起为大，三区止于 12、24、35。后区从 07 起为大，三区止于 04、08、12。')+
 '单个号码的跨度不适用，用「—」表示。'
}
function properties(g,t){
 return '<details class="t62-props"><summary>逐球属性与计算口径</summary><div>'+
 sides.map(s=>'<div class="t62-prop" data-zone62="'+s+'"><strong>'+name(g,s)+'</strong>'+
 t[s].map(n=>'<div><b>'+pad(n)+'</b><span>'+info(g,s,n).join(' · ')+'</span></div>').join('')+'</div>').join('')+
 '<aside>'+glossary(g)+'</aside></div></details>'
}
// Used by the single locked plan, the five-layer page and the trend view.
export function ticketShape62(g,t,actual=null){
 if(!sideNames[g]||!valid(g,t))return ''
 const compare=single(g,t)&&single(g,actual)&&valid(g,actual)
 const caption=single(g,t)?compare?'与开奖相同的项标 ✓，和值和跨度按确切值比较。':'':'整池统计，未按单注展开。'
 const profile=sides.map(s=>{
  const v=measure62(g,s,t[s]),real=compare?measure62(g,s,actual[s]):null
  return '<div class="t62-measure" data-zone62="'+s+'"><strong>'+name(g,s)+'</strong>'+
   fields.map(([key,head])=>{
    const yes=real&&v[key]!=null&&v[key]===real[key]
    return '<span data-shape62="'+key+'"'+(yes?' class="t62-equal"':'')+'>'+head+'<b>'+digit(v[key])+(yes?'<i aria-label="与开奖相同">✓</i>':'')+'</b></span>'
   }).join('')+'</div>'
 }).join('')
 return '<div class="t62-profile">'+profile+(caption?'<aside>'+caption+'</aside>':'')+properties(g,t)+'</div>'
}
function balls(g,t,draw){
 return sides.map(s=>'<div class="t62-balls" data-zone62="'+s+'"><span>'+name(g,s)+'</span>'+
  t[s].map(n=>{
   const hit=draw?.[s].includes(n)
   const describe=pad(n)+' '+info(g,s,n).join(' ')+(hit?' 已开出':'')
   return '<b'+(hit?' class="t62-bingo"':'')+' title="'+describe+'" aria-label="'+describe+'">'+pad(n)+'</b>'
  }).join('')+'</div>').join('')
}
function stagePanel(g,t,title,draw=null){
 const same=draw&&single(g,t)
 const n=s=>t[s].filter(x=>draw[s].includes(x)).length
 const count=draw?'<span>'+(same?'命中':'池内覆盖')+' '+n('main')+' + '+n('extra')+'</span>':''
 return '<div class="t62-panel"><div class="t62-head"><b>'+esc(title)+'</b>'+count+'</div>'+balls(g,t,draw)+ticketShape62(g,t,draw)+'</div>'
}
function shapeCells(g,side,selected,draw){
 const s=selected?measure62(g,side,selected[side]):null,d=draw?measure62(g,side,draw[side]):null
 return fields.map(([key])=>'<td class="t62-slices"><span>'+(s?digit(s[key]):'—')+'</span><span>'+(d?digit(d[key]):'—')+'</span></td>').join('')
}
function row62(g,side,key,item,focus){
 const {draw,record,index}=item,t=pool(record,key),selected=valid(g,t)?t:null
 const shown=display(g,draw?.issue||record?.target)
 const n=width(g,side)
 const marks=Array.from({length:n},(_,i)=>{
  const a=!!selected?.[side].includes(i+1),b=!!draw?.[side].includes(i+1)
  const state=a?b?'hit':'kept':b?'open':''
  return '<td>'+(state?'<i class="t62-'+state+'" aria-label="'+pad(i+1)+(a?b?' 选中并开出':' 已选':' 已开出')+'">'+pad(i+1)+'</i>':'')+'</td>'
 }).join('')
 return '<tr'+(focus?' class="t62-current"':'')+'><th scope="row"><button type="button" data-issue62="'+index+'"'+
  (focus?' aria-current="true"':'')+'>'+esc(shown)+'<small>'+(!draw?'待开奖':!record?'仅开奖':!selected?'本层无档':'已核对')+'</small></button></th>'+
   marks+shapeCells(g,side,selected,draw)+'</tr>'
}
function series(g,side,key,items,idx){
 const header=Array.from({length:width(g,side)},(_,i)=>'<th scope="col">'+pad(i+1)+'</th>').join('')
 return '<div class="t62-legend"><span><i class="t62-hit">✓</i>选中并开出</span><span><i class="t62-kept">○</i>已选</span><span><i class="t62-open">●</i>开出</span></div>'+
 '<div class="t62-track" role="region" tabindex="0" aria-label="'+name(g,side)+'走势及形态，可左右滑动"><table>'+
 '<thead><tr><th scope="col">期号</th>'+header+fields.map(([,head])=>'<th scope="col">'+head+'</th>').join('')+'</tr></thead>'+
 '<tbody>'+items.map(item=>row62(g,side,key,item,item.index===idx)).join('')+'</tbody></table></div>'+
 '<div class="t62-caption">最新一期在上。点期号查看两区，左右滑到表尾看'+name(g,side)+'形态。每格上行为'+label(key)+'，下行为实际开奖。仅开奖表示无可核对原单。</div>'
}
function pick62(state,i){
 const {g,rows,log,health,history}=state
 if(i===0)return state.pending
 if(!history.has(i)){
  const actual=rows[i-1]
  let rec=null
  if(actual&&rows[i]){
   try{rec=match62(g,rows,log,health,i)}catch{}
  }
  history.set(i,rec)
 }
 return history.get(i)
}
function pending62(state){
 const {g,rows,log,health}=state
 try{
  const ctx=issueContext(g,rows,log)
  if(!ctx.record||!ctx.canRecommend||health?.games?.[g]?.latestIssue>ctx.baseIssue)return null
  return match62(g,rows,log,health,0)
 }catch{return null}
}
function paint(root,state){
 const {g,rows,key,side,size}=state
 if(!rows.length){root.innerHTML='<h3>原单与开奖走势</h3><p>同步开奖后查看两区逐期形态。</p>';return}
 const first=state.pending?0:1
 if(state.idx<first||state.idx>rows.length)state.idx=first
 if(state.start<first||state.idx<state.start||state.idx>=state.start+size)state.start=state.idx
 const i=state.idx
 const draw=rows[i-1]||null,rec=pick62(state,i)
 const shown=display(g,draw?.issue||rec?.target)
 const selected=pool(rec,key)
 const items=[]
 for(let j=state.start;j<=rows.length&&items.length<size;j++)items.push({index:j,draw:rows[j-1]||null,record:pick62(state,j)})
 const stamp=rec?'原单 '+esc(rec.id)+'　'+(/^\d/.test(rec.version)?'V':'')+esc(rec.version):'无可核对的开奖前原单'
 const status='<div class="t62-which" role="status">第 '+esc(shown)+' 期 · '+esc(draw?.date||rec?.date)+' · '+(draw?'已开奖':'待开奖')+'<br>'+stamp+'</div>'
 const cards=(draw?stagePanel(g,draw,'实际开奖'):'')+(valid(g,selected)?stagePanel(g,selected,label(key),draw):
  '<div class="t62-wait">'+(rec?'本期原档缺少这一层，可切换其他层级查看。':'仅展示开奖形态，未补生成选号。')+'</div>')
 const other=rec?stages.filter(([k])=>k!==key&&valid(g,pool(rec,k))).map(([k,title])=>
  '<details class="t62-other"><summary>'+title+' · 两区号码与形态</summary>'+stagePanel(g,pool(rec,k),title,draw)+'</details>').join(''):''
 const scroll=root.querySelector('.t62-track')
 const pos=state.keepScroll?[scroll?.scrollLeft??0,scroll?.scrollTop??0]:[0,0]
 const focus=root.ownerDocument?.activeElement
 const from=focus&&root.contains?.(focus)?focus.dataset:{}
 const attr=from?.issue62!=null?'[data-issue62="'+Number(from.issue62)+'"]':['stage','side','size'].includes(from?.pick62)?'[data-pick62="'+from.pick62+'"]':null
 root.innerHTML='<h3>原单与开奖走势</h3>'+
 '<div class="t62-controls"><label>查看层级<select data-pick62="stage">'+options(stages,key)+'</select></label>'+
 '<label>图区<select data-pick62="side">'+options(sides.map(s=>[s,name(g,s)]),side)+'</select></label>'+
 '<label>显示期数<select data-pick62="size">'+options([10,20,30,60].map(n=>[n,n+' 期']),size)+'</select></label></div>'+
 '<div class="t62-move"><button type="button" data-step62="1"'+(i>=rows.length?' disabled':'')+'>上期</button>'+
 '<input type="text" inputmode="numeric" maxlength="7" aria-label="输入期号" data-search62 placeholder="'+esc(shown)+'">'+
 '<button type="button" data-find62>查询</button><button type="button" data-step62="-1"'+(i===first?' disabled':'')+'>下期</button>'+
 '<button type="button" data-step62="top">最新</button></div>'+
 '<div class="t62-msg" role="status"></div>'+status+
 '<div class="t62-cards">'+cards+'</div>'+series(g,side,key,items,i)+other
 const next=root.querySelector('.t62-track')
 if(next){next.scrollLeft=pos[0];next.scrollTop=pos[1]}
 if(attr)root.querySelector(attr)?.focus?.({preventScroll:true})
 state.keepScroll=true
}
function go(root,state,idx,keep=false){
 if(!Number.isInteger(idx)||idx<(state.pending?0:1)||idx>state.rows.length)return
 state.idx=idx
 if(!keep){state.start=idx;state.keepScroll=false}
 paint(root,state)
}
function find(root,state){
 const raw=root.querySelector('[data-search62]').value.trim()
 const id=state.g==='dlt'&&/^\d{5}$/.test(raw)?'20'+raw:raw
 if(/^\d{7}$/.test(id)){
  if(state.pending&&display(state.g,id)===display(state.g,state.pending.target))return go(root,state,0)
  const index=state.rows.findIndex(x=>x.issue===id)
  if(index>=0)return go(root,state,index+1)
 }
 root.querySelector('.t62-msg').textContent='未找到该期，仍显示原期次。'+(state.g==='ssq'?'请输入 7 位期号。':'请输入 5 位或 7 位期号。')
}
function actions(root,state){
 function allow(){
  if(!state.pending||issueContext(state.g,state.rows,state.log).canRecommend)return true
  state.pending=null;state.keepScroll=false
  paint(root,state);return false
 }
 root.addEventListener('change',e=>{
  const field=e.target.dataset?.pick62,value=e.target.value
  if(!field||!allow())return
  if(field==='stage'&&stages.some(([k])=>k===value))state.key=value
  if(field==='side'&&sides.includes(value)){state.side=value;state.keepScroll=false}
  if(field==='size'&&[10,20,30,60].includes(Number(value)))state.size=Number(value)
  paint(root,state)
 })
 root.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.hasAttribute('data-search62')&&allow()){e.preventDefault();find(root,state)}
 })
 root.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||!allow())return
  const {step62,issue62,find62}=button.dataset
  if(step62!=null)go(root,state,step62==='top'?(state.pending?0:1):state.idx+Number(step62))
  if(issue62!=null)go(root,state,Number(issue62),true)
  if(find62!=null)find(root,state)
 })
}
const mounts=new WeakMap()
export function mountTrend62(root,g,rows=[],log=null,health=null){
 if(!root||!sideNames[g])return
 let state=mounts.get(root)
 if(!state){state={};mounts.set(root,state);actions(root,state)}
 const changed=state.g!==g||state.base!==rows[0]?.issue||state.length!==rows.length
 const refresh=changed||state.rows!==rows||state.log!==log||state.health!==health
 const expired=state.pending&&!issueContext(g,rows,log).canRecommend
 if(!refresh&&!expired)return
 if(changed)Object.assign(state,{key:'comp',side:'main',size:10,idx:0,start:0,keepScroll:false})
 const before=state.pending
 Object.assign(state,{g,rows,log,health,base:rows[0]?.issue,length:rows.length,history:new Map()})
 state.pending=pending62(state)
 if(state.pending&&!before&&state.idx===1){state.idx=0;state.start=0;state.keepScroll=false}
 try{paint(root,state)}catch{root.innerHTML='<h3>原单与开奖走势</h3><p>形态暂时无法核对，其他走势图仍可使用。</p>'}
}


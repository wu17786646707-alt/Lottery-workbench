import {recordStage} from './issue-context.js'
import {check58,saved58} from './archive58.js'
import {study58,case58,article,now58,showIssue} from './view58.js'
import {decide56} from './live56.js'
import {inputs58} from './inputs58.js'
import {evaluate58,design58,scoreD58} from './retain58.js'
import {consecutive47} from './combo47.js?v=18.48'
import {stats58} from './stats58.js'
const el=id=>document.getElementById(id)
const g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq'
const game=g==='dlt'?'大乐透':'双色球'
const summary=stats58[g].all
el('sub').textContent=game+' · '+(g==='dlt'?'5+2':'6+1')+' 须出现在同一注。大底和精选只算覆盖。'
el(g).setAttribute('aria-current','page')
for(const k of ['home','back'])el(k).href='./index.html?game='+g+'&v=1858'
el('prior').href='./audit57.html?game='+g
el('traces').href='./recent55.html?game='+g
el('study').innerHTML=study58(g)
let hydrated=false,historyRows
function tabs(){
 const tab=['review','study'].includes(location.hash.slice(1))?location.hash.slice(1):'now'
 for(const a of document.querySelectorAll('#tabs a')){
  const name=a.hash.slice(1)
  el(name).hidden=tab!==name
  if(name===tab)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 for(const k of ['ssq','dlt'])el(k).href='?game='+k+'#'+tab
 if(tab==='review'&&historyRows&&!hydrated)historyBlock(historyRows)
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',tabs)
tabs()
const info=s=>'<article><p>'+s+'</p></article>'
function historyBlock(h){
 hydrated=true
 const idx=h.findIndex(t=>t.issue===summary.end)
 if(idx<0||h.length-idx!==summary.n+60||!consecutive47(h.slice(idx).reverse(),g)){
  el('history').innerHTML=info('当前历史与回算基期不一致，暂停单期回放。汇总见历史回算。')
  return
 }
 const options=h.slice(idx,idx+30).map((d,i)=>'<option value="'+(idx+i)+'">第 '+showIssue(g,d.issue)+' 期　'+d.date+'</option>').join('')
 el('history').innerHTML=article('与提前留档分开','最近 30 期历史回放','<label>选择期号<select id="date58">'+options+'</select></label><p>截至第 '+showIssue(g,summary.end)+' 期。按本版规则重新生成，并非当时发出的方案。</p>')+'<div id="case58"></div>'
 const loadRow=()=>{
  try{
   const i=Number(el('date58').value)
   if(!Number.isInteger(i)||i<idx||i>=idx+30)throw Error()
   const past=h.slice(i+1),run=decide56(past,g),data=design58(inputs58(past,g,run))
   const out=evaluate58(g,data,h[i]);out.D=scoreD58(g,data,h[i])
   el('case58').innerHTML=case58(g,h[i],data,out,'历史模拟 · 未计入提前留档')
  }catch{el('case58').innerHTML=info('本期未能复算，请核对历史完整性。')}
 }
 el('date58').addEventListener('change',loadRow)
 loadRow()
}
const read=async name=>{
 const res=await fetch('./'+name+'.json',{cache:'no-store'})
 if(!res.ok)throw Error()
 return res.json()
}
const late=()=>{el('now').innerHTML=info('目前没有能复核的开奖前试算，或目标已到开奖时间。原单继续保留，请在首页同步数据。')}
let current
function refreshAllowance(){
 if(current&&recordStage(current)==='overdue'){current=null;late()}
}
window.addEventListener('pageshow',refreshAllowance)
document.addEventListener('visibilitychange',refreshAllowance)
setInterval(refreshAllowance,15000)
async function load(){
 const [h,rs,health]=await Promise.all(['history','research','health'].map(read))
 const a=h[g],all=rs.records.filter(r=>r.game===g),wait=all.filter(r=>r.status==='pending')
 if(!a.length||health.games[g].latestIssue!==a[0].issue)throw Error()
 historyRows=a
 if(location.hash==='#review'&&!hydrated)historyBlock(a)
 const conflict=r=>all.filter(t=>t.targetDate===r.targetDate||r.id===t.id).length!==1
 const r=wait[0]
 try{
  if(!r||wait.length!==1||conflict(r)||recordStage(r)==='overdue'||Date.parse(saved58(r)?.stamp)>Date.now())throw Error()
  check58(r,a)
  current=r
  el('now').innerHTML=now58(g,r,saved58(r),a[0].verification)
  refreshAllowance()
 }catch{late()}
 const ended=all.filter(t=>t.status==='settled'&&(saved58(t)||t.studyError58)).sort((a,b)=>b.targetDate.localeCompare(a.targetDate)).slice(0,30)
 const results=[]
 for(const q of ended){
  try{
   if(conflict(q))throw Error()
   const out=check58(q,a)
   results.push({q,out})
  }catch{}
  await new Promise(res=>setTimeout(res,2))
 }
 const n=results.length
 el('live').innerHTML=article('开奖前留档 · 最近 30 条','已核验 '+n+' 期',
 '<p>只收录安装时或之后在开奖前独立留档、开奖后可复算的记录。'+(ended.length-n)+' 条未通过核对。'+(n?'':'首次安装后需要等待对应期次开奖。')+'</p>'+
 (n?'<p>同注全中期数　原单 '+results.filter(v=>v.out.V.met[0]).length+'　只去整注重复 '+results.filter(v=>v.out.D.met[0]).length+'　三项合用 '+results.filter(v=>v.out.J.met[0]).length+'</p>':'')+
 results.map(({q,out})=>'<details><summary>第 '+showIssue(g,q.actual.issue)+' 期 · '+q.targetDate+'</summary>'+case58(g,q.actual,saved58(q).data,out,'独立留档 · 通过复核')+'</details>').join(''))
}
load().catch(()=>{
 late()
 el('live').innerHTML=info('数据尚未同步。未核实的记录不计分，请查看历史回算。')
})

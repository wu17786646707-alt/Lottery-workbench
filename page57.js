import {current57,historical57,recent57,settled57} from './view57.js'
import {saved57,check57} from './archive57.js'
import {recordStage} from './issue-context.js'
const g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq'
const el=id=>document.getElementById(id)||document.getElementById("panel-"+id)
for(const key of ['back','home'])el(key).href='./index.html?game='+g+'&v=1857'
el('prior').href='./recent55.html?game='+g
el(g).setAttribute('aria-current','page')
function show(){
 const id=['review','study'].includes(location.hash.slice(1))?location.hash.slice(1):'now'
 for(const a of document.querySelectorAll('.tabs a')){
  const name=a.hash.slice(1)
  el(name).hidden=name!==id
  if(name===id)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 for(const k of ['ssq','dlt'])el(k).href='?game='+k+'#'+id
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',show)
el('study').innerHTML=historical57(g)
el('past').innerHTML=recent57(g)
show()
const info=s=>'<article>'+s+'</article>'
async function read(f){
 const x=await fetch('./'+f+'.json',{cache:'no-store'})
 if(!x.ok)throw Error('无法读取记录')
 return x.json()
}
async function load(){
 const [history,report,health]=await Promise.all(['history','research','health'].map(read))
 const h=history[g],all=report.records.filter(r=>r.game===g),pending=all.filter(r=>r.status==='pending')
 const records=all.filter(r=>saved57(r)||r.studyError57)
 const repeated=r=>all.filter(t=>t.targetDate===r.targetDate||t.id===r.id).length>1
 if(!h.length||health.games[g].latestIssue!==h[0].issue)throw Error('数据进度不一致')
 try{
  const r=pending[0]
  if(!r||pending.length!==1||repeated(r)||recordStage(r)==='overdue'||Date.parse(saved57(r)?.stamp)>Date.now())throw Error('待核对')
  check57(r,h)
  el('now').innerHTML=current57(g,r,saved57(r),h[0].verification)
 }catch{
  el('now').innerHTML=info('本期尚无可核对的开奖前试验，或已到开奖时间。请在首页同步数据。历史检验仍可查看。')
 }
 const ended=records.filter(t=>t.status==='settled').sort((a,b)=>b.targetDate.localeCompare(a.targetDate)).slice(0,30)
 let bad=0
 const rows=[]
 for(const r of ended){
  try{
   if(repeated(r))throw Error('重复记录')
   check57(r,h)
   rows.push({r,source:h.find(d=>d.issue===r.actual.issue).verification})
  }catch{bad++}
  await new Promise(resolve=>setTimeout(resolve,1))
 }
 el('live').innerHTML=settled57(g,rows,bad,ended.length)
}
load().catch(()=>{
 el('now').innerHTML=info('当前档案暂未同步。请检查数据中心，历史模拟仍可查看。')
 el('live').innerHTML=info('提前留档记录暂时无法核对，未计分。')
})

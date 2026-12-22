import {overview56,audit56,compare56} from './review56.js'
import {drawDeadline,issueContext} from './issue-context.js'
import {compare55,live55,history55,forward55,replay55,policy55} from './report55.js'
import {decide54} from './live54.js'
import {consecutive47} from './combo47.js?v=18.48'
const g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq'
const el=id=>document.getElementById(id)
el(g+'55').setAttribute('aria-current','page')
el('back').href='./index.html?game='+g
el('links55').innerHTML=[['实盘','actual56'],['近 30 期','recent56'],['逐号',g+'next'],['历史',g+'test'],['旧版回放','replay']].map(([v,k])=>'<a href="#'+k+'">'+v+'</a>').join('')
el('branch56').innerHTML=overview56(g)
el('archive').innerHTML=history55(g)
el('method').innerHTML=policy55(g)
const read=async file=>{
 const res=await fetch('./'+file+'.json',{cache:'no-store'})
 if(!res.ok)throw Error('数据未就绪')
 return res.json()
}
async function load(){
 const h=(await read('history'))[g],target=el('rows55')
 if(!consecutive47(h.slice().reverse(),g))throw Error('期次或号码不合法')
 el('last').innerHTML=compare55(g,h)
 const log=await read('research'),health=await read('health')
 function fresh(){
  try{el('live').innerHTML=live55(g,h,log,health)}
  catch{el('live').textContent='当前方案核对失败，已暂停本期试算。'}
 }
 const deadline=drawDeadline(g,issueContext(g,h,log).targetDate)
 let timer,expired=Date.now()>=deadline
 fresh()
 function expire(){
  clearTimeout(timer)
  if(expired||!Number.isFinite(deadline))return
  const delay=deadline-Date.now()
  if(delay>0){timer=setTimeout(expire,Math.min(delay,86400000));return}
  expired=true
  fresh()
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)expire()})
 window.addEventListener('pageshow',expire)
 expire()
 el('future').innerHTML=forward55(g,h,log)
 if(g==='dlt'){
  import('./dlt-loss551.js').then(lab=>{
   const out=lab.lossHTML(lab.lossModel(h,log))
   if(!out)return
   el('last').insertAdjacentHTML('afterend',out)
   el('links55').insertAdjacentHTML('afterend','<p class="call"><a href="#loss551">查看已同步大乐透的逐层漏号核对　›</a></p>')
  }).catch(()=>{el('links55').insertAdjacentHTML('afterend','<p class="note">逐层漏号核对未载入，请在同步后刷新。</p>')})
 }
 const next=[]
 try{el('actual56').innerHTML=audit56(g,h,log)}catch{el('actual56').textContent='公开记录核验失败，暂不计分。'}
 const list=[]
 try{
  for(let i=0;i<Math.min(h.length-60,30);i++){
   if(i%3===0)await new Promise(r=>setTimeout(r,5))
   const past=h.slice(i+1)
   const old=decide54(past,g,{records:log.records}),j=old.joint
   try{next.push(compare56(g,h[i],old,past))}catch{next.push('')}
   list.push(replay55(g,h[i],j,past))
  }
  if(next.every(Boolean)){
    el('rows56').innerHTML=next.join('')
    el('rows56').dataset.ready56=String(next.length)
  }else el('rows56').textContent='补位规则未能完整复现，已暂停。'
  target.innerHTML=list.join('')
  target.dataset.ready55=String(list.length)
 }catch{el('rows56').textContent='请先核对历史数据。';target.textContent='最近逐期模拟未能复算，暂缓显示。'}
}
load().catch(()=>{
 if(!el('last').children.length)el('last').textContent='最新开奖数据无法核对，固定样本仍可查看。'
 el('live').textContent='请同步完整开奖与公开记录后再查看本期。'
 el('rows56').textContent='缺少开奖数据，未显示动态试算。'
 el('rows55').textContent='缺少完整数据，未显示动态试算。'
})

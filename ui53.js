import {prepare53,html53,recent53} from './report53.js'
const g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq'
const el=id=>document.getElementById(id)
el(g+'53').setAttribute('aria-current','page')
el('home53').href='./index.html?game='+g
const read=async name=>{
 const r=await fetch('./'+name+'.json',{cache:'no-store'})
 if(!r.ok)throw Error('未加载 '+name+'.json')
 return await r.json()
}
async function show(){
 const [h,log,health]=await Promise.all([read('history'),read('research'),read('health')])
 if(!Array.isArray(log.records))throw Error('公开存档格式不符')
 const ctx=prepare53(g,h[g],log,health)
 const items=recent53(g,h[g])
 const root=el('out53')
 root.innerHTML=html53(ctx,items)
 root.dataset.ready53=String(items.length)
 root.dataset.game53=g
 if(location.hash)el(location.hash.substring(1))?.scrollIntoView()
}
show().catch(e=>{
 const root=el('out53')
 root.innerHTML='<section class="paper"><h2>本次数据未能核对</h2><p></p><a href="">重新读取</a></section>'
 root.querySelector('p').textContent=e.message
})

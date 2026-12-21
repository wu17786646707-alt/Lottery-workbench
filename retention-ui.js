import {report54} from './report54.js'
import {panel52} from './report52.js'
import {prior52} from './gate52.js'
import {real51,report51,personals51} from './audit51.js'
import {decide54,RULE54} from './live54.js'
const el=id=>document.getElementById(id)
const g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq'
el(g+'51').setAttribute('aria-current','page')
for(const id of ['home','chart','process','study']){
 const a=el(id+'51'),url=new URL(a.href)
 url.searchParams.set('game',g);a.href=url
}
const read=async name=>{
 const res=await fetch('./'+name+'.json',{cache:'no-store'})
 if(!res.ok)throw Error('加载失败')
 return res.json()
}
async function render(){
 const [h,log]=await Promise.all([read('history'),read('research')])
 const rows=h[g],latest=rows[0].issue,publicRows=real51(g,rows,log)
 const node=el('report51')
 el('new54').innerHTML=report54(g,log.records,rows)
 node.innerHTML=report51(g,publicRows,[],latest,personals51(g,rows,log))
 try{el('new52').innerHTML=panel52(g,prior52(g,rows,log.records),publicRows)}catch{el('new52').textContent='新旧方案暂时无法核对，请同步后重试。'}
 const replay=(await read('selection-data').catch(()=>null))?.stageReplay?.[g]
 let sim=[]
 if(replay?.jointRule===RULE54&&replay.draws?.length===30&&replay.draws.every((x,i)=>x.joint?.rule===RULE54&&x.base===rows[i+1].issue&&x.issue===rows[i].issue&&x.date===rows[i].date&&['main','extra'].every(k=>String(x[k])===String(rows[i][k])))){
  sim=replay.draws.map(d=>({d,j:d.joint,base:d.base}))
 }else if(rows.length>=90){
  for(let i=0;i<30;i++){
   if(i%3===0)await new Promise(resolve=>setTimeout(resolve,10))
   sim.push({d:rows[i],j:decide54(rows.slice(i+1),g,{records:log.records}).joint,base:rows[i+1].issue})
  }
 }
 const template=document.createElement('template')
 template.innerHTML=report51(g,publicRows,sim,latest)
 node.lastElementChild.replaceWith(template.content.lastElementChild)
 node.dataset.ready51=String(sim.length)
}
render().catch(()=>{
 const node=el('report51')
 if(!el('new54').children.length)el('new54').innerHTML=report54(g)+'<p>历史模拟仍可阅读。安装后的锁定记录未能读取，请同步后再试。</p>'
 if(!node.querySelector('details'))node.textContent='历史或公开记录未能读取。请回到首页同步后再试。'
 else node.lastElementChild.textContent='模拟记录尚不能与历史对齐，保留可核对的公开记录。'
})

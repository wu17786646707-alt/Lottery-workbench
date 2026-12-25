import {shapeNames} from './global-shapes.js'
import {escapeHTML as escape61} from './core.js?v=18.0'
// 旧页只展示已开奖表现。主区、后区仍保留逐号均线和走势观察。
function archived61(ctx,items){
 const back='<a href="./index.html?game='+g+'">返回本期查看原单 ›</a>'
 const paused={...ctx,board:{pause:'本页只在开奖后展示对照。'}}
 const text=html53(paused,items)
  .replace('<h2>本期试算暂停</h2>', '<h2>逐期核验</h2>'+back)
  .replaceAll('目前只显示历史表现，待同步后再开放本期试算。','短图和跨期均按符合的图形数计，只描述走势。')
  .replaceAll('<span>A层级</span><span>P层级</span>', '<span>短图</span><span>跨期</span>')
 const info={}
 for(const part of ['main','extra'])for(const f of ctx.a.geo[part].all)info[part+String(f.n).padStart(2,'0')]=f
 return text.replace(/<details class="entry" data-ball53="((?:main|extra)\d\d)">[\s\S]*?<\/details>/g,(section,id)=>{
  const f=info[id]
  if(!f)return section
  const small=f.patterns||[],long=f.cross||[]
  const title=s=>escape61(shapeNames[s.kind]||s.kind)
  const desc=(small.length?'<p>近 30 期短图</p>'+small.map(z=>'<p><strong>'+title(z)+'</strong>　'+z.points.map(([k,t])=>(t===0?'推演':escape61(ctx.num(ctx.rows[-t-1].issue))+'期')+'·'+String(k).padStart(2,'0')).join(' → ')+'</p>').join(''):'<p>近 30 期没有匹配的短图。</p>')+
   (long.length?'<p>跨期参考　'+long.map(z=>title(z)+'（'+z.span+' 期）').join('、')+'</p>':'')
  return section.replace('<b>—</b><b>—</b>','<b>'+small.length+'</b><b>'+long.length+'</b>').replace('</div></details>',desc+'</div></details>')
 })
}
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
 root.innerHTML=archived61(ctx,items)
 root.dataset.ready53=String(items.length)
 root.dataset.game53=g
 if(location.hash)el(location.hash.substring(1))?.scrollIntoView()
}
show().catch(e=>{
 const root=el('out53')
 root.innerHTML='<section class="paper"><h2>本次数据未能核对</h2><p></p><a href="">重新读取</a></section>'
 root.querySelector('p').textContent=e.message
})

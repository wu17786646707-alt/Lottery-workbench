;(()=>{
const get=id=>document.getElementById(id)
const select=get('game69'),field=get('issue69'),kind=get('kind69')
const records=globalThis.draws69
if(!records||!select)return
select.value=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq'
let page=0
function render(){
 const g=select.value,value=field.value.trim(),mode=kind.value
 const filter=records[g].filter(([i,v,n])=>(!value||i.endsWith(value))&&(
 mode==='all'||mode==='more'&&!v&&n||mode==='lost'&&v&&!n||mode==='same'&&!!v===!!n))
 const count=filter.length
 page=Math.min(page,Math.max(0,Math.ceil(count/12)-1))
 get('before69').disabled=page===0
 get('after69').disabled=page*12+12>=count
 get('status69').textContent=count?'共 '+count+' 期 · 第 '+(page+1)+' / '+Math.ceil(count/12)+' 页':'未找到对应期号'
 const pair=(a,b)=>a+' → '+b
 get('items69').innerHTML=filter.slice(page*12,page*12+12).map(([issue,v,n,m,t,p,q,u,w,r,s])=>{
  const text=!v&&n?'新增':v&&!n?'失去':v?'都有奖':'均无奖'
  const period=g==='dlt'?issue.slice(2):issue
  const show=x=>x<0?'—':x+'+'+(g==='dlt'?2:1)
  return '<tr><td>'+period+'</td><td class="'+(!v&&n?'new69':v&&!n?'old69':'')+'">'+text+'</td><td>'+pair(v,n)+'</td><td>'+pair(m,t)+'</td><td>'+pair(show(p),show(q))+'</td><td>'+pair(u,w)+'</td><td>'+pair(r<0?'—':r,s<0?'—':s)+'</td></tr>'
 }).join('')
}
function reset(){page=0;render()}
get('before69').onclick=()=>{page--;render()}
get('after69').onclick=()=>{page++;render()}
select.onchange=()=>{field.value='';reset()}
field.oninput=kind.onchange=reset
render()
})()

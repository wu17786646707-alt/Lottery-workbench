import {trial63} from './trial63.js'
import {key47,consecutive47,combinations47,valid47} from './combo47.js?v=18.48'
import {drawDeadline} from './issue-context.js'
import {bins62,sizes62,baseline62} from './shape62.js'
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const check=ok=>{if(!ok)throw Error('期次、排除号或锁定记录不一致')}
export const fields63={big:'大:小',odd:'奇:偶',zone:'三区',prime:'质:合:1',road:'012 路',sum:'和值',span:'跨度'}
export function streak63(series){
 let n=1
 while(n<series.length&&series.at(-n-1)===series.at(-1))n++
 return n
}
// series is in ascending order. i always indexes the completed TARGET draw.
export function after63(series,from,L=1,exact=false,other=null){
 if(!Number.isInteger(L)||L<1)throw Error('连续次数有误')
 const data={},out=[],totals={},prefix=[]
 let run=0
 for(let i=0;i<series.length;i++){
  const x=series[i];totals[x]=(totals[x]||0)+1
  if((exact?run===L&&i>L:run>=L)&&(!other||other[i-1]===other.at(-1))){
   const q=data[x]??={n:0,a:0,z:0}
   q.n++;q.a+=+(i<Math.floor(series.length/2));q.z+=+(i>=series.length-30)
   out.push(i)
  }
  run=x===from?run+1:0
 }
 return {from,L,n:out.length,out,data,totals}
}
export function rank63(query,theory){
 const q=query
 return Object.entries(theory).map(([key,fair])=>{
  const v=q.data[key]||{n:0,a:0,z:0}
  return {key,fair,...v,rate:q.n?v.n/q.n:null}
 }).sort((a,b)=>b.n-a.n||b.fair-a.fair||a.key.localeCompare(b.key))
}
export function stats63(g,past,side='main'){
 const all=past.map(r=>bins62(g,side,r[side]))
 return Object.fromEntries(Object.keys(baseline62(g,side)).map(f=>{
  const series=all.map(x=>x[f]),from=series.at(-1),run=streak63(series),L=Math.min(3,run)
  const q=after63(series,from,L),top=rank63(q,baseline62(g,side)[f])
  return [f,{series,run,from,L,q,top}]
 }))
}
export function layout63(g,arr,side='main'){
 const combos=combinations47(arr,sizes62[g][side])
 const all=combos.map(a=>bins62(g,side,a)),t={}
 for(const f of Object.keys(baseline62(g,side))){
  t[f]={};for(const row of all)t[f][row[f]]=(t[f][row[f]]||0)+1
 }
 return {counts:t,n:combos.length,all}
}
export function lead63(rows,s,a,b,c=null){
 const hits=[]
 for(let i=c==null?1:2;i<rows.length;i++){
  if(c==null?rows[i-1][s].includes(a):rows[i-2][s].includes(a)&&rows[i-1][s].includes(b))hits.push(i)
 }
 const target=c??b
 return counts63(rows,hits,x=>x[s].includes(target))
}
export function counts63(rows,idx,pred){
 const tally=a=>[a.filter(i=>pred(rows[i])).length,a.length]
 const p=Math.floor(rows.length/2)
 return {both:tally(idx),first:tally(idx.filter(i=>i<p)),last:tally(idx.filter(i=>i>=p)),idx}
}
export function variant63(g,past,rec){
 const j=rec.joint,[big,mid,comp]=j.stages
 const singles=['analyst','veteran','trend'].map(m=>rec.picks.find(x=>x.mode===m))
 const k=sizes62[g].main
 check(rec.game===g&&rec.baseIssue===past.at(-1)?.issue&&past.length>=60&&consecutive47(past,g))
 check(valid47(mid,g,15,4)&&valid47(comp,g,k+2,8-k)&&valid47(big,g,23,6))
 check(j.review.panel.length===3&&singles.every((t,i)=>valid47(t,g,k,7-k)&&key47(t)===key47(j.review.panel[i][3])))
 check(key47(comp)===key47(rec.compoundPicks.find(x=>x.mode===rec.primaryCompoundMode)))
 for(const s of ['main','extra']){
  const banned=j.exclusions[s].map(x=>x.number)
  check([big,mid,comp,...singles].every(row=>row[s].every(x=>!banned.includes(x)))&&mid[s].every(x=>big[s].includes(x))&&comp[s].every(x=>mid[s].includes(x)))
 }
 const result=trial63(g,past,mid.main,comp.main,comp.extra,singles)
 return {result,mid,comp,trial:{main:result.main,extra:comp.extra},singles}
}
function pack(g,past,r){
 const {comp,trial,singles,mid,result}=variant63(g,past,r)
 const t=Date.parse(r.createdAt)
 check(r.id&&r.window===past.length&&t>=drawDeadline(g,past.at(-1).date)&&t<drawDeadline(g,r.targetDate))
 return {rule:'run63.1',id:r.id,at:r.createdAt,game:g,base:r.baseIssue,target:r.targetDate,size:past.length,inputs:[mid,comp,...singles].map(key47),trial,conditions:result.conditions}
}
export function lock63(r,rows){
 check(r.status==='pending'&&!r.actual&&!r.study63&&!r.grade63)
 return pack(r.game,rows.slice().reverse(),r)
}
export function result63(g,comp,singles,actual){
 const k=sizes62[g].main,b=7-k
 const overlap=(a,v)=>a.filter(x=>v.includes(x)).length
 const pairs=[comp,...singles].map(t=>[overlap(t.main,actual.main),overlap(t.extra,actual.extra)])
 return {pairs,near:pairs.some(([m])=>m>=k-1),full:pairs.some(([m])=>m===k),rear:pairs.some(([,x])=>x===b),joint:pairs.some(([m,x])=>m>=k-1&&x===b),top:pairs.some(([m,x])=>m===k&&x===b)}
}
export function verify63(r,rows,settling=false){
 const i=rows.findIndex(x=>x.issue===r.baseIssue),g=r.game
 check(i>=0&&r.study63?.rule==='run63.1')
 const past=rows.slice(i,i+r.study63.size).reverse()
 check(equal(r.study63,pack(g,past,r)))
 if(r.status==='pending'){check(i===0&&!r.actual&&!r.grade63&&!settling);return null}
 const a=rows[i-1]
 check(r.status==='settled'&&i>0&&a.date===r.targetDate&&r.actual?.date===a.date&&r.actual.issue===a.issue&&key47(a)===key47(r.actual)&&consecutive47([past.at(-1),a],g))
 const s=['analyst','veteran','trend'].map(m=>r.picks.find(x=>x.mode===m))
 const grade={original:result63(g,r.joint.stages[2],s,a),trial:result63(g,r.study63.trial,s,a)}
 if(!settling||r.grade63)check(equal(r.grade63,grade))
 return grade
}
export function home63(g,rows,rec){
 try{
  const past=rows.slice().reverse(),s=stats63(g,past).big
  const {comp,trial,result}=variant63(g,past,rec)
  if(rec.study63)verify63(rec,rows)
  const show=x=>String(x).padStart(2,'0')
  const how=rec.study63?'已单独留档':'按当期历史补算'
  const pick=result.in?'换出 '+show(result.out)+'，换入 '+show(result.in):'保持原组合'
  const prev=layout63(g,comp.main),post=layout63(g,trial.main)
  const a=s.top.filter(t=>t.n).slice(0,3)
  return '<details class="fold61"><summary>连续形态与换号试算 · '+pick+'</summary><div><p>大:小 '+s.from+' 已连出 '+s.run+' 期。按最近 '+s.L+' 期同形态，历史有 '+s.q.n+' 个窗口。</p><p>'+a.map(x=>x.key+' '+x.n+' 次').join('，')+'。</p><p>复式拆成 '+prev.n+' 组主区组合，原单与试算分别覆盖 '+a.map(x=>x.key+'（'+(prev.counts.big[x.key]||0)+' → '+(post.counts.big[x.key]||0)+' 组）').join('、')+'。</p><p>'+how+'，只作同额对照，原单保持不变。</p><a href="./run63.html?game='+g+'&amp;tab=plan">查看七项分布和换号依据 ›</a></div></details>'
 }catch{return '<p class="fine61">本期暂无可核对的换号依据，原单不变。</p>'}
}

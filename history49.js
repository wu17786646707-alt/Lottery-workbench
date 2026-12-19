// Newest first, cutoff inclusive. A match can only use earlier draws.
// Evaluate the next draw only if it is already known at the same cutoff.
import {combinations47,consecutive47} from './combo47.js?v=18.48'
import {choose} from './dist48.js'
const overlap=(a,b)=>a.filter(n=>b.includes(n))
export function similar49(rows,g) {
 const k=g==='ssq'?6:5,n=g==='ssq'?33:35
 if(!['ssq','dlt'].includes(g)||rows.length<7||!consecutive47(rows.slice().reverse(),g))
  throw Error('相似期核对需要连续、倒序的开奖数据')
 const lags=Array.from({length:6},()=>({n:0,hit:0}))
 const group=()=>({n:0,hit:0,matches:0,balls:0,kept:0,again:0})
 const all=group(),early=group(),late=group(),recent=[]
 const ref=Array.from({length:k-2},(_,i)=>choose(k,i+3)*choose(n-k,k-i-3)/choose(n,k)).reduce((a,b)=>a+b,0)
 const thirds=Math.floor((rows.length-6)/3)
 for(let i=0;i<rows.length-6;i++) {
  const draw=rows[i],next=rows[i-1],union=new Set(),matches=[]
  for(let lag=1;lag<=6;lag++){
   const prev=rows[i+lag],shared=overlap(draw.main,prev.main)
   lags[lag-1].n++
   if(shared.length<3)continue
   lags[lag-1].hit++
   for(const v of shared)union.add(v)
   if(recent.length<8)matches.push({lag,prior:prev.issue,shared})
  }
  for(const entry of [all,i<thirds?late:early]){
   entry.n++
   if(!union.size)continue
   entry.hit++
   if(!next)continue
   entry.matches++
   entry.balls+=union.size
   const back=next.main.filter(x=>union.has(x)).length
   entry.kept+=back
   if(back>=3)entry.again++
  }
  if(union.size&&recent.length<8)recent.push({issue:draw.issue,matches,
   follow:next?{issue:next.issue,kept:next.main.filter(x=>union.has(x))}:null})
 }
 // Fixed query: all triples of the last known draw, excluding that draw itself.
 const triples=combinations47(rows[0].main,3).map(ns=>{
  let count=0,follow=0,kept=0,last=null
  for(let i=1;i<rows.length;i++){
   if(!ns.every(u=>rows[i].main.includes(u)))continue
   last??=rows[i].issue;count++
   const x=overlap(ns,rows[i-1].main).length
   follow+=+(x>0);kept+=x
  }
  return {ns,count,follow,kept,last}
 })
 return {basis:rows[0].issue,lags,all,early,late,ref,rate:k/n,recent,triples}
}

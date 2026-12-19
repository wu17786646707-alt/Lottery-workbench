import {counts48} from './theory48.js'
export const shapeLabels=['奇偶比','大小比','和值','跨度','三区']
export const total=a=>a.reduce((s,x)=>s+x,0)
export function choose(n,k){
 if(k<0||k>n)return 0
 let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i
 return x
}
export function encode(a,g){
 const w=g==='ssq'?11:12
 let odd=0,big=0,sum=0,u=0,v=0,min=100,max=0
 for(const x of a){
  odd+=x%2;big+=+(x>=w+6);sum+=x
  if(x<=w)u++;else if(x<=2*w)v++
  min=Math.min(min,x);max=Math.max(max,x)
 }
 return [odd,big,Math.floor((sum-(w===11?92:80))/20)+4,Math.floor((max-min)/5),u*7+v]
}
export function binLabel(g,d,x){
 const k=g==='ssq'?6:5
 if(d<2)return x+':'+(k-x)
 if(d===2){const lo=(x-4)*20+(k===6?92:80);return lo+'–'+(lo+19)}
 if(d===3)return (x*5)+'–'+Math.min(x*5+4,k===6?32:34)
 const a=Math.floor(x/7),b=x%7
 return a+':'+b+':'+(k-a-b)
}
export function fair48(g){return counts48[g].map(row=>{const n=total(row);return row.map(x=>x/n)})}
// Non-overlapping 30-draw blocks. Sign check is a stability screen, not an independence claim.
function assess(blocks){
 const n=blocks.filter(x=>Math.abs(x)>1e-10).length,w=blocks.filter(x=>x>1e-10).length
 let p=0;for(let i=w;i<=n;i++)p+=choose(n,i)*Math.pow(.5,n)
 const cut=Math.floor(blocks.length/2),gain=total(blocks)
 return {n,w,p:Math.min(1,5*p),gain,pass:n>=8&&5*p<.05&&total(blocks.slice(0,cut))>0&&total(blocks.slice(cut))>0}
}
export function ledger48(g){
 const base=fair48(g),book=base.map(q=>q.map(()=>({n:0,counts:q.map(()=>0),s2:0,dot:0})))
 const blocks=base.map(()=>[]),running=base.map(()=>0)
 let prev=null,n=0,last=null
 // At t the loss is evaluated first. Only then is t entered into the transition table.
 function push(row){
  if(last&&last.issue>=row.issue)throw Error('历史顺序异常')
  const next=encode(row.main,g)
  if(prev)for(let d=0;d<5;d++){
   const r=book[d][prev[d]],i=next[d],q=base[d]
   if(!r||!q[i])throw Error('开奖形态无效')
   if(n>=60){
    const ss=r.s2+200*r.dot+10000*sq[d]
    const pred=ss/(r.n+100)**2-2*(r.counts[i]+100*q[i])/(r.n+100)
    running[d]+=sq[d]-2*q[i]-pred
    if((n-59)%30===0){blocks[d].push(running[d]);running[d]=0}
   }
   r.s2+=2*r.counts[i]+1;r.dot+=q[i];r.n++;r.counts[i]++
  }
  n++;prev=next;last=row
 }
 const sq=base.map(q=>total(q.map(v=>v*v)))
 function read(){
  if(!prev)throw Error('缺少基准期')
  return {n,issue:last.issue,dims:base.map((q,d)=>{
   const r=book[d][prev[d]],check=assess(blocks[d])
   const active=check.pass&&r.n>=50
   const smooth=q.map((p,i)=>(100*p+r.counts[i])/(100+r.n))
   const target=active?smooth:q
   return {from:prev[d],n:r.n,counts:[...r.counts],base:q,check,active,target}
  })}
 }
 return {push,read}
}
export function distribution48(rows,g){
 const s=ledger48(g)
 for(let i=rows.length-1;i>=0;i--)s.push(rows[i])
 return s.read()
}
// Mean count in each zone, odd and big counts, sum and span. The last two use bin centres.
export function moments48(g,dims){
 const k=g==='ssq'?6:5
 const avg=(d,f)=>total(dims[d].target.map((p,i)=>p*f(i)))
 const a=avg(4,i=>Math.floor(i/7)),b=avg(4,i=>i%7)
 return [avg(0,i=>i),avg(1,i=>i),avg(2,i=>(k===6?92:80)+20*(i-4)+9.5),avg(3,i=>(i*5+Math.min(i*5+4,k===6?32:34))/2),a,b,k-a-b]
}

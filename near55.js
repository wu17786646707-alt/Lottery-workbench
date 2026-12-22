// All rows passed to exported decisions are in descending date order.
import {consecutive47,expand47,key47,valid47} from './combo47.js?v=18.48'
import {allowed52,compact52,tally52} from './gate52.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {encode} from './dist48.js'
export const keys55=['A','G','F','C','R','I','E','O']
export const tests55=['G','L','H','F','C','R','U','I']
export const titles55={O:'任一条件',E:'不追第四期',A:'原方案',G:'短图',L:'三期延续',H:'前组三期同形',F:'跨期频次',C:'短图＋频次',R:'前组同形＋频次',U:'三期延续＋频次',I:'两组同形＋频次'}
export const fields55=['main','extra']
const mathmax=(g,s)=>g==='ssq'?(s==='main'?33:16):(s==='main'?35:12)
const asc=(a,b)=>a-b
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const must=(x,m)=>{if(!x)throw Error(m)}
const clone=t=>({main:[...t.main],extra:[...t.extra]})
const label=(k,d)=>k+Math.abs(d)
export function cast55(a,b,n){
 const paths=[]
 for(const first of a)for(const via of b){
  const step=via-first
  if(!step||Math.abs(step)>2)continue
  for(const [k,last]of [['l',via+step],['v',first]]){
   if(last>0&&last<=n)paths.push({first,via,last,type:label(k,step)})
  }
 }
 const pick=Array.from(new Set(paths.map(p=>p.last))).sort(asc)
 return {paths,pick}
}
export function triple55(h,g,part){
 const [a,b,c]=h.map(d=>d[part])
 const {paths,pick}=cast55(a,b,mathmax(g,part))
 return {pick,correct:pick.filter(n=>c.includes(n)),paths,success:paths.filter(x=>c.includes(x.last))}
}
function ledger(n){
 const trials=Array(n+1).fill(0),ends=Array(n+1).fill(0)
 const pair=Array.from({length:n+1},()=>Array(n+1).fill(0))
 let total=0
 function step(a,b,sign=1){
  for(const x of a){trials[x]+=sign;for(const y of b)pair[x][y]+=sign}
  for(const y of b)ends[y]+=sign
  total+=sign
 }
 function inspect(last,y){
  const rate=ends[y]/total
  let sum=0
  for(const x of last)sum+=(pair[x][y]-trials[x]*rate)/(trials[x]+60)
  return sum/last.length
 }
 return {trials,ends,pair,step,inspect,count:()=>total}
}
export function memory55(g){
 const state={g,n:0,issue:null,main:ledger(mathmax(g,'main')),extra:ledger(mathmax(g,'extra'))}
 let prev=null
 state.push=d=>{
  must(!prev||prev.issue<d.issue,'开奖顺序不正确')
  if(prev)for(const k of fields55)state[k].step(prev[k],d[k])
  state.n++;state.issue=d.issue;prev=d
 }
 return state
}
export function input55(rows,g){
 must(rows.length>=60&&consecutive47(rows.slice().reverse(),g),'需至少 60 期连续且有效的开奖数据')
 const book=memory55(g)
 for(let i=rows.length-1;i>=0;i--)book.push(rows[i])
 return book
}
export function evidence55(rows,g,s,db,details=true){
 must(db.g===g&&db.issue===rows[0].issue&&db.n===rows.length&&db.n>=60,'历史统计未对齐')
 const max=mathmax(g,s),last=rows[0][s],a=rows.slice(0,3).reverse(),b=rows.slice(3,6).reverse()
 const older=triple55(b,g,s),recent=triple55(a,g,s)
 const paths=cast55(rows[1][s],last,max).paths
 const echoes=new Set(older.success.map(x=>x.type))
 const rank=Array.from({length:max},(_,i)=>({n:i+1,edge:db[s].inspect(last,i+1)})).sort((x,y)=>y.edge-x.edge||x.n-y.n)
 const freq=[10,20,30].map(t=>{
  const f=Array(max+1).fill(0)
  for(const d of rows.slice(0,t))for(const x of d[s])f[x]++
  return f
 })
 const local=details?ledger(max):null
 if(local)for(let i=30;i>=1;i--)local.step(rows[i][s],rows[i-1][s])
 for(const [index,q]of rank.entries()){
  const n=q.n,p=paths.filter(x=>x.last===n)
  const same=x=>recent.success.some(y=>x.first===y.via&&x.via===y.last&&x.type===y.type)
  const G=!!p.length,H=p.some(x=>echoes.has(x.type)),L=p.some(same)
  const F=q.edge>1e-12&&index<Math.ceil(max/3)
  q.flags={O:G||F,E:G&&!L,G,L,H,F,C:F&&G,R:F&&H,U:F&&L,I:F&&p.some(x=>same(x)&&echoes.has(x.type))}
  q.rank=index+1
  q.freq=freq.map(f=>f[n])
  q.weight=freq.reduce((v,f)=>v+1+f.slice(1).filter(m=>m>f[n]).length,0)
  if(details){
   q.p=p.map(x=>({...x,h:echoes.has(x.type),l:same(x)}))
   q.trace=last.map(x=>[x,db[s].pair[x][n],db[s].trials[x],local.pair[x][n],local.trials[x]])
   q.baseline=db[s].ends[n]/db[s].count()
  }
 }
 const by=[null,...rank.slice().sort((x,y)=>x.n-y.n)]
 const lists=Object.fromEntries([...tests55,'O'].map(k=>[k,by.slice(1).filter(t=>t.flags[k]).map(t=>t.n)]))
 return {by,lists,older,recent,paths}
}
function modify55(g,A,info,bans,key){
 const pools=A.map(clone)
 const changed=A.map(()=>({}))
 for(const s of fields55){
  const by=info[s].by
  let parent=by.slice(1).map(x=>x.n).filter(n=>!bans[s].includes(n))
  for(let i=0;i<4;i++){
   const row=pools[i][s],safe=A[i+1]?.[s]||[]
   must(row.every(n=>parent.includes(n)),'上层候选缺失')
   const incoming=parent.filter(n=>!row.includes(n)&&by[n].flags[key])
   const outgoing=row.filter(n=>!safe.includes(n)&&!by[n].flags[key])
   let best=null
   const prior=s==='main'&&i===3?encode(row,g):null
   for(const x of incoming)for(const y of outgoing){
    const gap=by[x].weight-by[y].weight
    if(gap>6)continue
    const next=row.map(n=>n===y?x:n).sort(asc)
    const shape=prior?encode(next,g).filter((v,index)=>v!==prior[index]).length:0
    const score=[gap,shape,x,y]
    if(!best||before(score,best.score))best={next,score,old:y,add:x}
   }
   if(best){
    pools[i][s]=best.next
    changed[i][s]=[best.old,best.add]
   }
   parent=pools[i][s]
  }
 }
 must(allowed52(pools,g),'试验方案超出上层')
 return {pools,changed}
}
function before(a,b){
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i]
 return false
}
export function vacancy55(g,A,three,plans){
 const comp=A[2],profile=compact52(g,comp,three)
 must(key47(A[3])===key47(three[0])&&profile.inside[0],'A 单式与主复式不一致')
 const keys=expand47(comp,g).keys
 for(const t of three)keys.add(key47(t))
 const via=['R','C'].find(m=>!keys.has(key47(plans[m][3])))||''
 const newCount=via?compact52(g,comp,[plans[via][3],...three.slice(1)]).unique:profile.unique
 must(newCount===profile.unique+Number(!!via),'去重覆盖计数有误')
 return {before:profile.unique,after:newCount,total:profile.total,via}
}
export function evaluate55(rows,g,A,bans,three,db,details=false){
 must(allowed52(A,g)&&['ssq','dlt'].includes(g),'基准不符合规则')
 const book=db||input55(rows,g)
 const info={},changes={},plans={A:A.map(clone)}
 for(const s of fields55){
  must(bans[s]?.length===1&&!A[0][s].includes(bans[s][0]),'排除清单不符')
  info[s]=evidence55(rows,g,s,book,details)
 }
 for(const key of keys55.slice(1)){
  const v=modify55(g,A,info,bans,key);plans[key]=v.pools;changes[key]=v.changed
 }
 const cover=vacancy55(g,A,three,plans)
 return {plans,info,cover,changes}
}
export function withJoint55(rows,g,j,details=true,db=null){
 if(j.lab56){
  const {G,X,M}=j.lab54.sets
  j={...j,stages:G,review:{...j.review,panel:[G,X,M]}}
 }
 const bans=Object.fromEntries(fields55.map(s=>[s,j.exclusions[s].map(f=>f.number)]))
 const three=j.review.panel.map(c=>c[3])
 return evaluate55(rows,g,j.stages,bans,three,db,details)
}
export function snapshot55(rows,g,j){
 const {plans,cover,info}=withJoint55(rows,g,j,false)
 const selectors=fields55.map(s=>info[s].lists.R)
 const sources=fields55.map(s=>[info[s].lists.G,info[s].lists.F])
 return {v:'local-55.2',sources,base:rows[0].issue,count:rows.length,plans,cover,selectors}
}
export function verify55(r,rows,settled=true){
 try{
  const g=r.game,z=r.study55,at=rows.findIndex(x=>x.issue===r.baseIssue),j=r.joint
  if(!z||at<0||z.base!==r.baseIssue||r.window!==z.count||j.lab54.base!==z.base||j.lab54.size!==z.count)return false
  const input=rows.slice(at,at+z.count),when=Date.parse(r.createdAt)
  if(input.length===z.count-1&&j.lab54.tail)input.push(j.lab54.tail)
  if(input.length!==z.count||r.targetDate!==nextRegularDate(g,input[0].date)||!(when>=drawDeadline(g,input[0].date)&&when<drawDeadline(g,r.targetDate)))return false
  if(settled){
   const a=rows[at-1]
   if(!a||r.status!=='settled'||!consecutive47([input[0],a],g)||a.date!==r.targetDate||r.actual?.issue!==a.issue||r.actual.date!==a.date||key47(r.actual)!==key47(a)||!equal(tally52(a,z.plans),r.hits55))return false
  }else if(r.status!=='pending')return false
  return equal(snapshot55(input,g,j),z)
 }catch{return false}
}

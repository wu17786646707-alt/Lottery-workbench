// V18.63 exploratory one-seat trial (ascending, completed rows only).
// No access to current outcomes, persistence, wall clock, external state or network.
const prime63=new Set([2,3,5,7,11,13,17,19,23,29,31])
const aug63=['big','odd','zone','sum','span','prime','road']
const asc63=(a,b)=>a-b
const fmt63=x=>String(x).padStart(2,'0')
const pct63=x=>(100*x).toFixed(2)+'%'
const subset63=(a,b)=>a.every(x=>b.includes(x))
const verify63=(a,b,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>0&&x<=b)&&new Set(a).size===n
// For triples the third count follows from draw size. 1 forms the third class of 质/合/1.
function shape63(ss,a){
 let big=0,odd=0,z=0,s=0,m=99,M=0,p=0,q=0
 for(const x of a){
  big+=+(x>=(ss?17:18));odd+=x%2
  z+=x<=(ss?11:12)?8:x<=(ss?22:24)?1:0
  s+=x;m=Math.min(x,m);M=Math.max(x,M)
  p+=x===1?0:prime63.has(x)?8:1
  q+=x%3===0?8:x%3===1?1:0
 }
 return [big,odd,z,Math.floor((s-(ss?92:80))/20)+4,Math.floor((M-m)/5),p,q]
}
function combos63(a,k){
 const list=[]
 function add(j,arr){
  if(arr.length===k){list.push(arr);return}
  for(let i=j;i<=a.length-(k-arr.length);i++)add(i+1,[...arr,a[i]])
 }
 add(0,[]);return list
}
// Estimate the next shape following the last L states, with L = min(observed run,3).
// Shrink each conditional histogram using 30 draws' worth of historical marginal frequencies.
function condition63(ss,rows){
 const states=rows.map(r=>shape63(ss,r.main)),last=states.at(-1)
 return aug63.map((f,j)=>{
  let length=1,n=0
  while(length<3&&states.at(-1-length)?.[j]===last[j])length++
  const marginal=new Float64Array(64),conditional=new Float64Array(64)
  for(let i=0;i<states.length;i++){
   const b=states[i][j];marginal[b]++
   if(i<length)continue
   let ok=true
   for(let l=1;l<=length;l++)if(states[i-l][j]!==last[j]){ok=false;break}
   if(ok){n++;conditional[b]++}
  }
  const distribution=conditional.map((c,b)=>(c+30*marginal[b]/states.length)/(n+30))
  return {f,length,n,distribution}
 })
}
// Only for deciding between similarly fitting options. For each x, average all
// latest A -> x frequencies. If a two-draw upward/downward diagonal is active,
// average the previous statistic with the mean of the active diagonal rates.
function signal63(rows,pool,N,k){
 const last=rows.at(-1).main,previous=rows.at(-2).main,expected=k/N
 const p=new Float64Array(N+1),n=new Float64Array(N+1)
 for(const a of last){
  const counts=new Float64Array(N+1)
  let total=0
  for(let i=1;i<rows.length;i++)if(rows[i-1].main.includes(a)){
   total++;for(const x of rows[i].main)counts[x]++
  }
  for(const x of pool)p[x]+=(counts[x]+30*expected)/(total+30)/k
 }
 const detail={}
 for(const x of pool){
  const diag=[]
  for(const step of [-1,1]){
   const a=x-step*2,b=x-step
   if(!previous.includes(a)||!last.includes(b))continue
   let hits=0,total=0
   for(let i=2;i<rows.length;i++)if(rows[i-2].main.includes(a)&&rows[i-1].main.includes(b)){
    total++;hits+=+rows[i].main.includes(x)
   }
   diag.push({a,b,hits,total,rate:(hits+30*expected)/(total+30)})
  }
  n[x]=diag.length?(p[x]+diag.reduce((acc,d)=>acc+d.rate,0)/diag.length)/2:p[x]
  detail[x]={lead:p[x],diag,score:n[x]}
 }
 return detail
}
function profile63(ss,main,k,extra,singles,state,signals){
 const groups=combos63(main,k),freq=aug63.map(()=>new Uint16Array(64))
 for(const g of groups){
  const shape=shape63(ss,g)
  for(let j=0;j<shape.length;j++)freq[j][shape[j]]++
 }
 const by={},count={}
 let sum=0
 for(let j=0;j<aug63.length;j++){
  let u=0,c=0
  for(let b=0;b<64;b++)if(freq[j][b]){u+=Math.min(freq[j][b]/groups.length,state[j].distribution[b]);c++}
  by[aug63[j]]=u;count[aug63[j]]=c;sum+=u
 }
 const duplicates=singles.filter(t=>subset63(t.main,main)&&subset63(t.extra,extra)).length
 const signal=main.reduce((v,x)=>v+signals[x].score,0)/main.length
 return {fit:sum/aug63.length,by,count,duplicates,signal,groups:groups.length}
}
export function trial63(g,rows,pool,main,extra,singles){
 if(g!=='ssq'&&g!=='dlt')throw Error('彩种错误')
 const ss=g==='ssq',N=ss?33:35,k=ss?6:5,b=ss?1:2,B=ss?16:12
 if(!Array.isArray(rows)||rows.length<3||rows.some((r,i)=>!verify63(r.main,N,k)||!Number.isFinite(+r.issue)||(i>0&&+r.issue<=+rows[i-1].issue)))throw Error('需按期号升序传入已核验的往期开奖。')
 if(!verify63(pool,N,pool?.length)||!verify63(main,N,main?.length)||main.length<k||main.length>k+2||!subset63(main,pool)||!verify63(extra,B,extra?.length)||extra.length<b||!Array.isArray(singles)||singles.some(t=>!verify63(t.main,N,k)||!verify63(t.extra,B,b)))throw Error('请核对精选、复式与单式。')
 const state=condition63(ss,rows),signals=signal63(rows,pool,N,k)
 const base=[...main].sort(asc63),profile=m=>profile63(ss,m,k,extra,singles,state,signals)
 const before=profile(base),candidates=[]
 const lockedDuplicates=singles.length-new Set(singles.map(t=>[...t.main].sort(asc63).join(',')+'+'+[...t.extra].sort(asc63).join(','))).size
 for(const out of base)for(const add of [...pool].sort(asc63)){
  if(base.includes(add))continue
  const candidate=[...base.filter(x=>x!==out),add].sort(asc63),after=profile(candidate)
  if(after.duplicates)continue
  if(before.duplicates===0&&after.fit+1e-12<before.fit+.01)continue
  candidates.push({main:candidate,out,in:add,after})
 }
 // A 0.5-point band limits the influence of lead/diagonal fluctuations.
 const best=Math.max(...candidates.map(t=>t.after.fit))
 const finalists=candidates.filter(t=>t.after.fit+1e-12>=best-.005)
 finalists.sort((a,b)=>b.after.signal-a.after.signal||b.after.fit-a.after.fit||a.out-b.out||a.in-b.in)
 const pick=finalists[0]||{main:base,out:null,in:null,after:before}
 let reason
 if(pick.in===null)reason=before.duplicates?'在单换一号的限制内无法消除与单式的重合，保留原案。':'没有满足去重且形态贴合度提高至少 1 个百分点的单换方案，保留原案。'
 else{
  const item=signals[pick.in],diag=item.diag.map(d=>fmt63(d.a)+'→'+fmt63(d.b)+'→'+fmt63(pick.in)+' 为 '+d.hits+'/'+d.total).join('，')
  reason='换出 '+fmt63(pick.out)+'，换入 '+fmt63(pick.in)+'。'+(before.duplicates?'先消除复式与单式的重合。':'')+'七项形态贴合度 '+pct63(before.fit)+' → '+pct63(pick.after.fit)+'。'
  if(finalists.length>1)reason+='与最优相差不超过 0.5 个百分点的 '+finalists.length+' 个方案中，按带号与斜连参考分择优。'
  if(diag)reason+='历史斜连 '+diag+'。'
 }
 if(lockedDuplicates)reason+='原单式之间有 '+lockedDuplicates+' 注重复，按原档保留。'
 return {...pick,reason,before,lockedDuplicates,signals,finalists:finalists.length,eligible:candidates.length,conditions:Object.fromEntries(state.map(({f,length,n})=>[f,{length,n}]))}
}

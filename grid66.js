// Numeric model shared by the full-history chart and editable selection rows.
// Compute on the chronological history first. Slicing, filtering and flipping are view operations.
export function cfg66(g){
 if(g==='ssq')return {N:33,K:6,B:16,E:1,bounds:[11,22],big:17,main:'红球',extra:'蓝球'}
 if(g==='dlt')return {N:35,K:5,B:12,E:2,bounds:[12,24],big:18,main:'前区',extra:'后区'}
 throw Error('无法识别彩种')
}

const primes66=new Set([2,3,5,7,11,13,17,19,23,29,31])
function validNumbers66(numbers,limit,label,count=null){
 if(!Array.isArray(numbers)||count!==null&&numbers.length!==count)throw Error(label+'号码数量有误')
 const seen=new Set()
 for(const n of numbers){
  if(!Number.isInteger(n)||n<1||n>limit)throw Error(label+'号码超出范围')
  if(seen.has(n))throw Error(label+'号码重复')
  seen.add(n)
 }
}

function stats66(cfg,nums){
 const n=nums.length,[a,b]=cfg.bounds,zone=[0,0,0],prime=[0,0,0],road=[0,0,0]
 let sum=0,lo=cfg.N,hi=0,big=0,odd=0
 for(const x of nums){
  sum+=x;lo=Math.min(lo,x);hi=Math.max(hi,x)
  odd+=x%2;big+=Number(x>=cfg.big)
  zone[x<=a?0:x<=b?1:2]++
  prime[x===1?2:primes66.has(x)?0:1]++
  road[x%3]++
 }
 return {sum,span:n?hi-lo:0,zone:zone.join(':'),odd:odd+':'+(n-odd),big:big+':'+(n-big),prime:prime.join(':'),road:road.join(':')}
}

export function shape66(g,nums){
 const cfg=cfg66(g)
 validNumbers66(nums,cfg.N,cfg.main)
 return stats66(cfg,nums)
}

function choose66(n,k){
 if(n<k)return 0
 let x=1
 for(let i=1;i<=k;i++)x=x*(n-k+i)/i
 return x
}

export function fees66(g,main,extra){
 const c=cfg66(g)
 validNumbers66(main,c.N,c.main)
 validNumbers66(extra,c.B,c.extra)
 const bets=choose66(main.length,c.K)*choose66(extra.length,c.E)
 return {bets,cost:bets*2,ready:bets>0}
}

function clean66(g,c,r){
 if(!r||typeof r!=='object')throw Error('历史记录格式错误')
 const numeric=String(r.issue)
 const issue=g==='dlt'&&/^\d{5}$/.test(numeric)?'20'+numeric:numeric
 if(!/^20\d{5}$/.test(issue)||issue.endsWith('000'))throw Error('历史期号无效')
 const date=r.date
 if(typeof date!=='string'||!/^20\d\d-\d\d-\d\d$/.test(date)||date.slice(0,4)!==issue.slice(0,4))throw Error(issue+' 期日期无效')
 const utc=new Date(date+'T00:00:00Z')
 if(!Number.isFinite(+utc)||utc.toISOString().slice(0,10)!==date)throw Error(issue+' 期日期无效')
 validNumbers66(r.main,c.N,issue+' 期'+c.main,c.K)
 validNumbers66(r.extra,c.B,issue+' 期'+c.extra,c.E)
 const main=r.main.slice().sort((a,b)=>a-b),extra=r.extra.slice().sort((a,b)=>a-b)
 return {issue,date,weekday:'日一二三四五六'[utc.getUTCDay()],main,extra,stats:stats66(c,main)}
}

function track66(rows,zone,limit){
 const suffix=zone==='main'?'Main':'Extra'
 const missKey='miss'+suffix,repeatKey='repeat'+suffix,hotKey='hot'+suffix
 const misses=Array(limit).fill(0),run=Array(limit).fill(0)
 for(let i=0;i<rows.length;i++){
  const r=rows[i],drawn=new Set(r[zone])
  r[repeatKey]=[];r[hotKey]=[]
  for(let j=0;j<limit;j++){
   const number=j+1
   if(!drawn.has(number)){
    misses[j]++;run[j]=0
    continue
   }
   misses[j]=0
   if(++run[j]>=2)r[repeatKey].push(number)
   // Dark circles describe the whole run, including its first two appearances.
   if(run[j]===3){
    rows[i-2][hotKey].push(number)
    rows[i-1][hotKey].push(number)
   }
   if(run[j]>=3)r[hotKey].push(number)
  }
  r[missKey]=misses.slice()
 }
 for(const r of rows)if(r[hotKey].length>1)r[hotKey].sort((a,b)=>a-b)
}

export function draws66(g,raw){
 const c=cfg66(g)
 if(!Array.isArray(raw))throw Error('无法读取历史记录')
 const rows=Array.from(raw,r=>clean66(g,c,r)).sort((a,b)=>Number(a.issue)-Number(b.issue))
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  if(a.issue===b.issue)throw Error(b.issue+' 期记录重复')
  if(b.date<=a.date)throw Error(b.issue+' 期日期重复或次序异常')
  const year=Number(b.issue.slice(0,4))-Number(a.issue.slice(0,4))
  const next=year===0?Number(b.issue)===Number(a.issue)+1:
   year===1&&b.issue.endsWith('001')&&a.date.slice(5,7)==='12'&&b.date.slice(5,7)==='01'
  if(!next)throw Error(a.issue+' 至 '+b.issue+' 期号不连续')
 }
 track66(rows,'main',c.N)
 track66(rows,'extra',c.B)
 return rows
}

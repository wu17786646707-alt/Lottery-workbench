// The published research record must stay reproducible. This decision is separate
// from construction, uses only the preceding draw and does not generate a fallback.
const valid=(values,n,max)=>Array.isArray(values)&&values.length===n&&new Set(values).size===n&&values.every(v=>Number.isInteger(v)&&v>=1&&v<=max)
const ticket=(p,m,b)=>valid(p?.main,m,35)&&valid(p?.extra,b,12)
const key=t=>[t.main,t.extra].map(ns=>ns.slice().sort((a,b)=>a-b).join(',')).join('|')
const contained=(q,p)=>['main','extra'].every(s=>q[s].every(n=>p[s].includes(n)))
const same=(p,q)=>p&&q&&key(p)===key(q)
const unaffected=()=>({hold:false,flags:[],reasons:[]})
const invalid=()=>({hold:true,flags:['data'],reasons:['无法逐项核对上一期开奖、主复式与原始记录。请先同步数据。']})
function choose(n,k){
 if(n<k||k<0)return 0
 let c=1
 for(let i=0;i<k;i++)c=c*(n-i)/(i+1)
 return c
}
export function audit68(g,last,comp,singles=[]){
 if(g!=='dlt')return unaffected()
 const m=comp?.main?.length,b=comp?.extra?.length
 if(!ticket(last,5,2)||!(m>=5&&m<=35&&b>=2&&b<=12)||!ticket(comp,m,b)||
    !Array.isArray(singles)||!singles.every(t=>ticket(t,5,2)))return invalid()
 const overlap=comp.main.filter(n=>last.main.includes(n)).length
 const min=Math.max(0,5-(m-overlap)),max=Math.min(5,overlap)
 const odd=comp.extra.filter(n=>n%2).length,even=b-odd
 const pairs=choose(b,2),compound=choose(m,5)*pairs
 const distribution=Array.from({length:6},(_,i)=>choose(overlap,i)*choose(m-overlap,5-i)*pairs)
 const seen=new Set(),duplicates=[],inside=[]
 singles.forEach((s,i)=>{
  const k=key(s),included=contained(s,comp)
  if(included)inside.push(i)
  if(included||seen.has(k))duplicates.push(i)
  seen.add(k)
 })
 const total=compound+singles.length,unique=total-duplicates.length
 const flags=[],reasons=[]
 if(min>=3){
  flags.push('repeat')
  reasons.push('前区 '+m+' 个号里有 '+overlap+' 个上期号。主复式拆成 '+compound+' 注后，每注至少带 '+min+' 个重号。')
 }
 if(!odd||!even){
  flags.push('parity')
  reasons.push('主复式后区 '+b+' 个号码全'+(odd?'奇':'偶')+'，'+pairs+' 种后区配对都没有一奇一偶。')
 }
 if(duplicates.length){
  flags.push('duplicate')
  reasons.push('单式 '+duplicates.map(i=>'ABC'[i]||String(i+1)).join('、')+' 与已计入的整注重复。'+total+' 注只覆盖 '+unique+' 种组合。')
 }
 return {hold:!!flags.length,flags,reasons,overlap,min,max,m,b,odd,even,pairs,compound,distribution,total,unique,duplicates,inside}
}
// The signed-off slots and the display panel must agree. Never trust a cached
// publication flag, a study variant, or a different draw with the same date.
export function review68(r,rows){
 if(r?.game==='ssq')return unaffected()
 if(!r||r.game!=='dlt'||!rows?.[0]?.issue||rows[0].issue!==r.baseIssue)return invalid()
 try{
  const j=r.joint,panels=j.review.panel,c=j.stages[2],s=panels.map(q=>q[3])
  if(j.lead!=='analyst'||r.primaryCompoundMode!=='analyst'||!ticket(c,7,3)||s.length!==3||
     !same(c,panels[0][2])||!same(j.stages[3],s[0])||
     !Array.isArray(r.compoundPicks)||!Array.isArray(r.picks))return invalid()
  const main=r.compoundPicks.filter(p=>p.mode==='analyst')
  if(main.length!==1||!same(c,main[0])||main[0].bets!==63||main[0].cost!==126)return invalid()
  for(const [i,mode] of ['analyst','veteran','trend'].entries()){
   const picks=r.picks.filter(t=>t.mode===mode)
   if(picks.length!==1||!same(s[i],picks[0]))return invalid()
  }
  return audit68('dlt',rows[0],c,s)
 }catch{return invalid()}
}
export function card68(a){
 if(!a?.hold)return ''
 const reason=a.reasons.map(s=>'<li>'+s+'</li>').join('')
 const line=a.total?'<p class="tally68">按基本投注一倍计算，共 '+a.total+' 注，'+(2*a.total)+' 元。去重后有 '+a.unique+' 种整注。</p>':''
 return '<section class="focus61" data-ready50="paused" data-hold68="true"><article class="tile61 guard68" role="status">'+
 '<small>大乐透　·　发布检查</small><h2>本期暂停展示自动方案</h2><ul>'+reason+'</ul>'+line+
 '<p>暂停复制和导出，不自动换号。原档保留，开奖后可复盘。此检查只控制组合集中和重复，不能提高单注中奖概率。</p>'+
 '<a href="./review26148.html?game=dlt">查看 26148 期复盘与检查依据 ›</a></article></section>'
}
export function summary68(a){
 if(!a?.total||a.hold)return ''
 return '<div class="tile61 guard68 summary68"><b>大乐透 · 主复式与上期重合 '+a.overlap+' 个前区号</b>'+
 '<p>拆开后每注含 '+a.min+' 至 '+a.max+' 个重号。后区 '+a.odd+' 奇 '+a.even+' 偶。含三单共 '+a.total+' 注，'+a.unique+' 种组合，基本投注一倍 '+2*a.total+' 元。</p>'+
 '<details><summary>展开看重号分布与暂停条件</summary><p>主复式 '+a.compound+' 注中，'+a.distribution.map((n,i)=>n?i+' 个重号 '+n+' 注':'').filter(Boolean).join('，')+'。</p>'+
 '<p>主复式每注至少带 3 个上期前区号、后区全奇或全偶、整套出现重复单注，任一项出现就暂停展示。锁定只表示记录已保存，不代表更可能中奖。</p></details></div>'
}

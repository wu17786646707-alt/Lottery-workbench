function choose(n,k){if(k>n||k<0)return 0;let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return z}
const memo=new Map()
function tail(n,p,h){
 const key=n+':'+p+':'+h;if(memo.has(key))return memo.get(key)
 let z=0;for(let i=h;i<=n;i++)z+=choose(n,i)*p**i*(1-p)**(n-i)
 memo.set(key,z);return z
}
function overlaps(n,a,b,h){let z=0;for(let i=h;i<=Math.min(a,b);i++)z+=choose(a,i)*choose(n-a,b-i)/choose(n,b);return Math.min(1,z)}
function sum(x){return x[0]+x[1]+x[2]}
export function scan(history,game){
 const [n,m]=game==='ssq'?[33,6]:[35,5],obs=history.slice(-31).map(x=>x.main)
 if(obs.length!==31)throw Error('需连续 31 期')
 const freq=Array.from({length:36},()=>[0,0,0]),combo=new Map(),lag=[],last=obs[30]
 function add(k,i){if(!combo.has(k))combo.set(k,[0,0,0]);combo.get(k)[i]++}
 for(let i=1;i<31;i++){
  const v=obs[i],j=Math.floor((i-1)/10)
  for(let u=0;u<m;u++){
   const x=v[u];freq[x][j]++
   for(let l=0;l<u;l++){
    let key=v[l]*36+x;add(key,j)
    for(let h=0;h<l;h++)add(v[h]*1296+key,j)
   }
  }
 }
 let out=[]
 function test(type,group,k,d,p,contrast){
  let H=sum(k),N=sum(d)
  if(H<2||N<5||tail(N,p,H)>.05)return
  let rising=k[2]>=2&&d[1]>=2&&d[2]>=2&&k[2]*d[1]>k[1]*d[2]&&k[2]*(d[0]+d[1])>(k[0]+k[1])*d[2]
  let q=tail(N,p,H),c=contrast()
  out.push({type,group,k,d,p,q,c,rising,specific:rising&&c<=.05})
 }
 for(let [key,k] of combo){
  let x=key%36,b=Math.floor(key/36)%36,a=Math.floor(key/1296)
  let group=a?[a,b,x]:[b,x]
  test(a?1:0,group,k,[10,10,10],choose(m,group.length)/choose(n,group.length),()=>Math.max(...group.map(z=>{
   let other=group.filter(t=>t!==z),f=other.length===1?freq[other[0]]:combo.get(other[0]*36+other[1])
   return overlaps(30,sum(freq[z]),sum(f),sum(k))
  })))
 }
 for(let i=0;i<m;i++){
  let a=last[i];lag.push([a])
  for(let j=0;j<i;j++)lag.push([last[j],a])
 }
 for(let trig of lag){
  const d=[0,0,0],w=Array.from({length:n+1},()=>[0,0,0])
  for(let i=1;i<31;i++)if(trig.every(x=>obs[i-1].includes(x))){
   const j=Math.floor((i-1)/10);d[j]++;for(let v of obs[i])w[v][j]++
  }
  if(sum(d)<5)continue
  for(let z=1;z<=n;z++)test(trig.length+1,[...trig,z],w[z],d,m/n,()=>overlaps(30,sum(freq[z]),sum(d),sum(w[z])))
 }
 return out.sort((a,b)=>a.q-b.q||a.c-b.c||a.type-b.type||a.group.join(',').localeCompare(b.group.join(',')))
}
function decide(list,base,level){
 const {big,mid,pool,rank,gold}=base
 const flag=r=>level===0||level===1&&r.rising||level===2&&r.specific
 for(let r of list){
  if(!flag(r))continue
  let missing=r.type<2?r.group.filter(x=>!pool.includes(x)):[r.group.at(-1)]
  if(missing.length!==1)continue
  const x=missing[0];if(!big.includes(x)||pool.includes(x))continue
  const y=rank.slice().reverse().find(v=>pool.includes(v)&&!gold.includes(v)&&(r.type>=2||!r.group.includes(v)))
  if(!y)continue
  let z=mid.includes(x)?0:rank.slice().reverse().find(v=>mid.includes(v)&&!pool.includes(v)&&!gold.includes(v))
  if(z===undefined)continue
  const replace=(arr,y)=>arr.map(v=>v===y?x:v).sort((a,b)=>a-b)
  return {r,x,y,z,mid:z?replace(mid,z):mid,pool:replace(pool,y)}
 }
 return {mid,pool,x:0,y:0,z:0}
}

export const VERSION47='18.47'
export const pad47=x=>String(x).padStart(2,'0')
export const nums47=a=>a.map(pad47).join(' ')||'—'
export const ticket47=t=>nums47(t.main)+' ＋ '+nums47(t.extra)
export const score47=(t,d)=>d?[t.main.filter(x=>d.main.includes(x)).length,t.extra.filter(x=>d.extra.includes(x)).length]:[]
export const esc47=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const key47=t=>[t.main,t.extra].map(q=>[...q].sort((x,y)=>x-y).join(',')).join('|')
export const label47=r=>r.type<2?nums47(r.group):nums47(r.group.slice(0,-1))+' → '+pad47(r.group.at(-1))
export const flow47=r=>r.type<2?r.k.join(' → '):r.k.map((x,i)=>r.d[i]?x+'/'+r.d[i]:'—').join(' → ')
export function combinations47(v,k){
 let out=[]
 function walk(i,a){
  if(a.length===k){out.push(a);return}
  for(let j=i;j<=v.length-k+a.length;j++)walk(j+1,[...a,v[j]])
 }
 walk(0,[])
 return out
}
export function types47(q,g){
 const n=q.length,z=g==='ssq'?11:12,odd=q.filter(v=>v%2).length,big=q.filter(v=>v>=z+6).length,
 a=q.filter(v=>v<=z).length,c=q.filter(v=>v>z*2).length,x=q.reduce((a,b)=>a+b,0),v=Math.max(...q)-Math.min(...q),
 o=g==='ssq'?92:80,lo=o+Math.floor((x-o)/20)*20,sp=Math.floor(v/5)*5
 return [odd+':'+(n-odd),big+':'+(n-big),lo+'–'+(lo+19),sp+'–'+Math.min(sp+4,g==='ssq'?32:34),[a,n-a-c,c].join(':')]
}
export function expand47(compound,g){
 const main=combinations47(compound.main,g==='ssq'?6:5),extra=combinations47(compound.extra,g==='ssq'?1:2)
 const keys=new Set(main.flatMap(m=>extra.map(e=>key47({main:m,extra:e}))))
 const shapes=main.map(q=>types47(q,g))
 return {keys,shapes}
}
function test47(ok,msg){if(!ok)throw Error(msg)}
export function valid47(t,g,m,e){
 const good=(a,n,lim)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=lim)
 return good(t?.main,m,g==='ssq'?33:35)&&good(t?.extra,e,g==='ssq'?16:12)
}
export function consecutive47(h,g){
 const m=g==='ssq'?6:5
 return h.every((r,i)=>{
  if(!/^20\d{5}$/.test(r.issue)||!/^20\d{2}-\d\d-\d\d$/.test(r.date)||r.issue.slice(0,4)!==r.date.slice(0,4)||!valid47(r,g,m,7-m))return false
  if(!i)return true
  const a=h[i-1],dy=+r.issue.slice(0,4)-Number(a.issue.slice(0,4))
  return a.date<r.date&&(!dy?+r.issue===+a.issue+1:dy===1&&r.issue.endsWith('001')&&a.date.slice(5,7)==='12'&&r.date.slice(5,7)==='01')
 })
}
// h is chronological and ends at the basis issue. Only the archive's own 15-number pools are eligible.
export function make47(g,h,j){
 const m=g==='ssq'?6:5,e=7-m
 test47(['ssq','dlt'].includes(g)&&h.length>=31&&consecutive47(h.slice(-31),g),'近 31 期有缺期或号码异常')
 const chains=j.review.panel,main=j.stages[2],singles=chains.map(c=>c[3])
 test47(j.lead==='analyst'&&chains.length===3&&valid47(main,g,m+2,e+1),'当前记录没有对应的 A 主复式')
 const ban=j.exclusions.main.map(v=>v.number),rear=j.exclusions.extra.map(v=>v.number)
 const rank=j.evidence.map(v=>v[0]).filter(x=>!ban.includes(x))
 const b={pool:main.main,mid:j.stages[1].main,big:j.stages[0].main,gold:j.gold||[],rank}
 const valid=(t)=>!t.main.some(n=>ban.includes(n))&&!t.extra.some(n=>rear.includes(n))
 test47(valid(main)&&singles.every(t=>valid47(t,g,m,e)&&valid(t))&&chains.every(c=>valid47(c[1],g,15,4)&&valid(c[1])),'方案与排除号或号码范围冲突')
 const list=scan(h.slice(-31).map(w=>({main:[...w.main].sort((a,b)=>a-b)})),g)
 const t=decide(list,b,2)
 test47(t.pool.every(x=>t.mid.includes(x))&&t.mid.every(x=>b.big.includes(x))&&b.gold.every(x=>t.pool.includes(x)),'缩号层级或保护号冲突')
 const {keys}=expand47(main,g),count=keys.size
 test47(count===(m===6?56:63),'复式组合数不正确')
 const reserved=new Set(singles.map(key47)),used=new Set([main,...singles].flatMap(t=>t.main)),changes=[],fixed=[]
 for(const [i,raw]of singles.entries()){
  let pick=raw
  if(keys.has(key47(raw))){
   const gold=new Set([...b.gold,...(j.review.choices?.[i]?.gold||[])])
   const out=[...raw.main].filter(x=>!gold.has(x)).sort((a,b)=>rank.indexOf(b)-rank.indexOf(a))
   const inc=chains[i][1].main.filter(x=>!main.main.includes(x)&&!raw.main.includes(x)&&!ban.includes(x))
    .sort((a,b)=>Number(used.has(a))-Number(used.has(b))||rank.indexOf(a)-rank.indexOf(b))
   seek: for(const x of inc)for(const y of out){
    const v={main:raw.main.map(z=>z===y?x:z).sort((a,b)=>a-b),extra:[...raw.extra]}
    if(keys.has(key47(v))||reserved.has(key47(v)))continue
    changes.push([i,y,x]);pick=v;used.add(x);break seek
   }
  }
  test47(!keys.has(key47(pick))&&valid(pick)&&pick.main.every(n=>chains[i][1].main.includes(n)),'本期没有符合保护约束的去重方案')
  keys.add(key47(pick));fixed.push({main:[...pick.main],extra:[...pick.extra]})
 }
 return {version:VERSION47,basis:h.at(-1).issue,count,changes,fixed,flags:list.length,rising:list.filter(r=>r.rising),trial:{pool:t.pool,mid:t.mid,enter:t.x,out:t.y,midOut:t.z,source:t.r?label47(t.r):''}}
}
export function inspect47(g,h,j,saved){
 let result=make47(g,h,j)
 if(saved){
  test47(saved.version===VERSION47&&JSON.stringify(saved)===JSON.stringify(result),'存档与当前历史不一致，已停止展示重算结果')
  result=saved
 }
 return result
}
export function reason47(r,j,s){
 if(!r.specific)return '单号热度复核未过'
 const missing=(r.type<2?r.group:r.group.slice(-1)).filter(n=>!j.stages[2].main.includes(n))
 if(!missing.length)return '原复式已覆盖'
 if(missing.length>1)return '缺 '+missing.length+' 号，超过换号上限'
 if(j.exclusions.main.some(v=>v.number===missing[0]))return '触及排除号'
 if(!j.stages[0].main.includes(missing[0]))return '不在 23 码内'
 return s.trial.source===label47(r)?'已进入试验':'优先保留排名靠前的关系'
}
export function packText47(g,id,j,s){
 return [(g==='ssq'?'双色球':'大乐透')+' '+id+' · 整注去重对照',...([j.stages[2],...s.fixed].map((t,i)=>(i?'ABC'[i-1]+' 单式':'主复式')+'  '+ticket47(t)))].join('\n')
}
export function link47(g,base){return './combo47.html?game='+g+'&amp;base='+encodeURIComponent(base)}
export function compact47(rec,rows){
 let url=link47(rec.game,rec.baseIssue)
 const link='<a class="c47go" href="'+url+'">查看增强依据、五项形态与逐期损失 ›</a>'
 try{
  const h=rows.filter(r=>r.issue<=rec.baseIssue).sort((x,y)=>x.issue.localeCompare(y.issue)).slice(-60)
  test47(h.at(-1)?.issue===rec.baseIssue,'等待对应的开奖基准')
  const u=inspect47(rec.game,h,rec.joint,rec.combo47),t=u.trial
  const moves=u.changes.map(([i,y,x])=>'ABC'[i]+' 单式 '+pad47(y)+' → '+pad47(x)).join('，')
  const compare=rec.actual?' · 对照命中 '+score47({main:t.pool,extra:rec.joint.stages[2].extra},rec.actual).join('+'):''
  return '<section class="c47box"><b>组合信号 · V18.47</b> <small>'+(rec.combo47?'开奖前存档':'按当时数据重算')+'</small><p>偏强 '+u.flags+' 组　增强 '+u.rising.length+' 组　复核通过 '+u.rising.filter(r=>r.specific).length+' 组</p><p>增强试验　'+(t.enter?pad47(t.out)+' → '+pad47(t.enter):'主复式不变')+compare+'</p><p>整注去重　'+(u.count+3-u.changes.length)+' → '+(u.count+3)+' 种　'+moves+'</p><details><summary>同注数去重对照 · 与原档分开</summary><p>保留主复式，每个重复单式只从本人的 15 码替换一个非保护号。与原档二选一，不能相加。</p><pre data-c47text>'+esc47(packText47(rec.game,rec.actual?.issue||rec.targetDate,rec.joint,u))+'</pre><button type="button" data-c47copy>复制去重对照</button><small role="status"></small></details>'+link+'</section>'
 }catch(e){return '<p>组合对照暂不可用 · '+esc47(e.message)+'</p>'+link}
}
if(typeof document!=='undefined')document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-c47copy]');if(!btn)return
 const parent=btn.closest('details'),note=parent.querySelector('[role="status"]')
 try{await navigator.clipboard.writeText(parent.querySelector('[data-c47text]').textContent);note.textContent='已复制去重对照'}catch{note.textContent='请长按上方号码复制'}
})

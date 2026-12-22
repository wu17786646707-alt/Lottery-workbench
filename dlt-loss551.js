import {verifyAny56,RULE56,verify56} from './live56.js'
import {consecutive47,key47,combinations47,valid47} from './combo47.js?v=18.48'
import {choose} from './dist48.js'
import {decide54,verify54,RULE54} from './live54.js'
import {verify48} from './view48.js'
import {verify55,withJoint55,keys55,titles55} from './near55.js'
import {drawDeadline,nextRegularDate} from './issue-context.js'
import {allowed52} from './gate52.js'
const g='dlt',sides=['main','extra'],steps=['大底','精选','复式','单式']
const no=n=>String(n).padStart(2,'0')
const nums=a=>a.map(no).join(' ')||'无'
const join=t=>nums(t.main)+' ＋ '+nums(t.extra)
const table=(header,data)=>'<div class="scroll"><table><thead><tr>'+header.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const more=(title,html)=>'<details><summary>'+title+'</summary>'+html+'</details>'
const count=(a,d)=>sides.map(s=>a[s].filter(n=>d[s].includes(n)).length)
const label=(a,d)=>count(a,d).join('+')
const gone=(v,s,x)=>['未进大底','精选','复式','单式'][v.findIndex(t=>!t[s].includes(x))]||'保留'
function priority(run,z){
 const plans=z.plans.A.map(()=>({})),m=run.plans.analyst
 for(const s of sides){
  const seen=z.info[s].lists.O
  const byNum=(s==='main'?m.allMain:m.allRear).filter(x=>!m.exclusions[s].some(b=>b.number===x.n))
  const depth=x=>z.plans.A.filter(a=>a[s].includes(x.n)).length
  byNum.sort((x,y)=>Number(seen.includes(y.n))-Number(seen.includes(x.n))||depth(y)-depth(x)||y.score-x.score||x.n-y.n)
  plans.forEach((t,i)=>t[s]=byNum.slice(0,z.plans.A[i][s].length).map(x=>x.n).sort((a,b)=>a-b))
 }
 if(!allowed52(plans,g))throw Error('层级异常')
 return plans
}
function original(rows,log){
 const [draw,prev]=rows
 const locks=log.records.filter(q=>q.game===g&&q.targetDate===draw.date)
 if(locks.length!==1)return null
 const r=locks[0],stamp=Date.parse(r.createdAt),j=r.joint
 if(r.baseIssue!==prev.issue||!(stamp>=drawDeadline(g,prev.date)&&stamp<drawDeadline(g,draw.date))||!j)return null
 if(r.status==='settled'){
  if(!r.actual||r.actual.issue!==draw.issue||r.actual.date!==draw.date||key47(draw)!==key47(r.actual))return null
 }else if(r.status!=='pending'||r.actual)return null
 const fresh=j.rule===RULE54||j.rule===RULE56
 const v=j.rule===RULE56?verify56(r,rows)?.old:fresh?verify54(r,rows):verify48(r,rows)
 if(!v||!Array.isArray(r.picks)||!r.compoundPicks||!j.review?.panel||!j.stages)return null
 const pre=!!(fresh&&r.study55&&verify55(r,rows,r.status==='settled'))
 const singles=j.review.panel.map(p=>p[3])
 if(singles.length!==3||!singles.every(x=>valid47(x,g,5,2))||!valid47(j.stages[2],g,7,3))return null
 return {chain:j.stages,singles,pre,run:fresh?v:null,prePlans:pre?r.study55.plans:null}
}
function audit(chain,singles,d){
 const comp=chain[2]
 const bets=combinations47(comp.main,5).flatMap(main=>combinations47(comp.extra,2).map(extra=>({main,extra})))
 const won=t=>{const [a,b]=count(t,d);return b===2||a+b>=3}
 const n=bets.filter(won).length,s=singles.filter(won).length
 return {n,s,unique:new Set([...bets,...singles].map(key47)).size}
}
export function lossModel(rows,log,now=Date.now()){
 if(rows.length<61||!consecutive47(rows.slice().reverse(),g))return null
 const [d,...past]=rows
 if(!(now>=drawDeadline(g,d.date)))return null
 let lock=null
 try{lock=original(rows,log)}catch{}
 const run=lock?.run||decide54(past,g)
 const z=withJoint55(past,g,run.joint,false)
 const plans=z.plans
 const union=Object.fromEntries(sides.map(s=>[s,z.info[s].lists.O]))
 const tagged=!!(lock?.pre&&JSON.stringify(plans)===JSON.stringify(lock.prePlans))
 const h=priority(run,z)
 const rowsOut=sides.flatMap((s,i)=>d[s].map(n=>{
  const f=z.info[s].by[n].flags
  return [(i?'后 ':'前 ')+no(n),f.C?'两项':f.G?'图形':f.F?'频次':'无',lock?gone(lock.chain,s,n):'—',gone(plans.O,s,n)]
 }))
 const delayed=now>=drawDeadline(g,nextRegularDate(g,d.date))
 return {d,tagged,delayed,lock,plans,union,rowsOut,h,stats:lock?audit(lock.chain,lock.singles,d):null}
}
export function lossHTML(q){
 if(!q)return ''
 const {d,lock,union,tagged,stats,rowsOut,plans,h}=q
 const result=(name,chain)=>[name,...chain.map(x=>label(x,d))]
 const sizes=union.main.length+'＋'+union.extra.length
 const number=choose(union.main.length,5)*choose(union.extra.length,2)
 const ladder=(chain,n=4)=>steps.slice(0,n).map((t,i)=>'<p><b>'+t+'　'+label(chain[i],d)+'</b><br>'+join(chain[i])+'</p>').join('')
 const msg=lock?'<p>原单主复式达到奖级 '+stats.n+' / 63 注，三注单式中 '+stats.s+' 注达到奖级。整套共 '+stats.unique+' 种不同组合。按命中条件计，不估算奖金。</p>'+more('展开原单和三注单式',ladder(lock.chain,3)+lock.singles.map((t,i)=>'<p>单式 '+'ABC'[i]+'　'+label(t,d)+'<br>'+join(t)+'</p>').join('')):'<p class="caution">未能唯一核验本期原单，仅显示独立复算。</p>'
 return '<section id="loss551" data-ready551="'+d.issue+'"><div class="kicker">大乐透　/　逐层漏号核对 · 18.55.1</div><h2>第 '+d.issue.slice(2)+' 期　号码在哪一步丢了？</h2>'+
  (q.delayed?'<p class="caution">新一期开奖时间已到，以下仅为已同步的旧期复盘。</p>':'')+
  '<p>'+d.date+'　开奖 '+join(d)+'</p>'+msg+
  '<p class="call">图形和跨期频次合并为 '+sizes+'，覆盖 '+label(union,d)+'，相当于 '+number+' 种完整组合。合并池只计覆盖，不计原单中奖。</p>'+
  more('合并候选 · 正式排除之前','<p>'+join(union)+'</p>')+
  table(['方案',...steps],[...(lock?[result('原单',lock.chain)]:[]),result('任一条件',plans.O),result('优先保留',h)])+
  '<p class="note">“任一条件”'+(tagged?'已按本期新存档核验。':'为独立回放，不计入网站原单。')+'“优先保留”始终为事后试验。单式列只列 A。V18.56 的 A 单式可从补位路径产生，漏号列按主线第一次缺失计算。</p>'+
  table(['开奖号','来源','原单首漏','任一首漏'],rowsOut)+
  '<p class="note">“精选”表示在缩到 15＋4 时漏掉。原单中单式按 A 核对，可能与复式分支不同，首漏只表示首次缺失。“任一”指每层每区最多换一个号的试验。</p>'+
  more('查看八套规则的逐层命中',table(['试算',...steps],keys55.map(k=>result(titles55[k],plans[k]))))+
  more('查看两个试验的每层号码','<h3>任一条件</h3>'+ladder(plans.O)+'<h3>优先保留</h3>'+ladder(h)+'<p>先执行正式排除，随后优先纳入图形或频次圈到的号。同组先按基准方案保留到哪一层排序，再看综合分，最后按号码从小到大。只复盘已开奖数据，主选号规则不变。</p>')+'</section>'
}

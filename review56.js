import {stats56} from './stats56.js'
import {decide56,verify56,RULE56,sets56,text56} from './live56.js'
import {tally52} from './gate52.js'
import {drawDeadline} from './issue-context.js'
import {escapeHTML as esc} from './core.js?v=18.0'
const n=a=>a.map(x=>String(x).padStart(2,'0')).join(' ')||'无'
const show=t=>n(t.main)+' ＋ '+n(t.extra)
const pairs=v=>v.join('+')
const row=v=>v.map(pairs).join('　')
const details=(s,v)=>'<details><summary>'+s+'</summary>'+v+'</details>'
const p=s=>'<p>'+s+'</p>'
const table=(headers,data)=>'<div class="scroll"><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const id=(g,d)=>esc(g==='dlt'?d.issue.slice(-5):d.issue)
const label=['大底','精选','复式','单式']
const missing=(q,x)=>q.filter(n=>!x.includes(n))
function stageAudit(g,d,j){
 const sets=sets56(j),hit=tally52(d,sets)
 const list=(s,names)=>sets[s].map((q,i)=>{
  const gone=['main','extra'].map(f=>n(missing(d[f],q[f])))
  return '<p><strong>'+names[i]+'　'+pairs(hit[s][i])+'</strong><br>'+show(q)+'<br><small>本层未含　'+gone.join(' ＋ ')+'</small></p>'
 }).join('')
 const t=table(['同一期','大底','精选','复式或小池','单式'],[['原主线',...hit.main.map(pairs)],['补位路径',...hit.branch.map(pairs)]])
 const three=j.review.panel.map(c=>c[3])
 const bet=[j.stages[2],...three].map((q,i)=>p('<b>'+['主复式','单式 A','单式 B','单式 C'][i]+'　'+pairs(['main','extra'].map(s=>q[s].filter(x=>d[s].includes(x)).length))+'</b><br>'+show(q))).join('')
 const rule=j.lab56.meta
 const aside=['main','extra'].map((s,k)=>{
   const pool=[...new Set([...j.lab56.lists[s].G,...j.lab56.lists[s].F])].sort((a,b)=>a-b)
   const kills=j.exclusions[s].map(y=>y.number)
   const available=missing(pool,kills)
   const omitted=i=>missing(missing(available,sets.main[i][s]),sets.branch[i][s])
   return p('<b>'+(g==='ssq'?['红球','蓝球']:['前区','后区'])[k]+'</b>　线索 '+n(pool)+'<br>正式排除 '+n(kills)+'<br>两条大底都漏掉的可用线索　'+n(omitted(0))+'<br>两条精选都漏掉的可用线索　'+n(omitted(1)))
 }).join('')
 return p('实际开奖　'+show(d))+t+p(text56(j.lab56))+details('最终一组复式和三注单式',bet)+details('两条路径的号码与漏号',list('main',['主大底','主精选','主复式','原 A 单式'])+list('branch',['补位大底','补位精选','对照小池','备选 A 单式'])+aside)
}
export function compare56(g,d,old,past){
 const r=decide56(past,g,{baseRun:old}),j=r.joint,h=tally52(d,sets56(j))
 return details(id(g,d)+'　大底 '+pairs(h.main[0])+' / '+pairs(h.branch[0])+'　精选 '+pairs(h.main[1])+' / '+pairs(h.branch[1]),stageAudit(g,d,j))
}
export function audit56(g,rows,log,now=Date.now()){
 const all=log.records.filter(r=>r.game===g),a=all.filter(r=>r.policy===RULE56&&r.status==='settled')
 const valid=a.filter(r=>all.filter(t=>t.targetDate===r.targetDate).length===1&&drawDeadline(g,r.targetDate)<=now&&verify56(r,rows)).sort((a,b)=>b.targetDate.localeCompare(a.targetDate))
 const full=(r,k,i)=>r.hits56[k][i].reduce((a,b)=>a+b)===7
 const gains=[0,1].map(i=>[label[i],valid.filter(r=>full(r,'main',i)).length,valid.filter(r=>full(r,'branch',i)).length,valid.filter(r=>!full(r,'main',i)&&full(r,'branch',i)).length,valid.filter(r=>full(r,'main',i)&&!full(r,'branch',i)).length])
 const ids=valid.map(r=>details(id(g,r.actual)+'　原档 '+esc(r.id),stageAudit(g,r.actual,r.joint))).join('')
 return '<div class="kicker">V18.56　/　已开奖原档</div><h2>公开锁定后实际表现</h2>'+p('通过复核 '+valid.length+' 期。排除 '+(a.length-valid.length)+' 条不完整或重复记录。旧版原单另计。')+(valid.length?table(['全覆盖','主线','补位','仅补位','仅主线'],gains)+ids:p('还没有完成结算的新版记录。下方历史模拟不计入战绩。'))
}
export function overview56(g){
 const t=stats56[g],a=t.A,x=t.X,k=g==='ssq'?6:5
 const same=[0,1].map(i=>[label[i],a[i].both,x[i].both,x[i].add,x[i].drop,t.expected[i].toFixed(1)])
 const gap=t.gaps.map(([m,l,r,h],i)=>[label[i],m,m-l,r,r-h])
 const periods=t.segments.map((v,i)=>['第 '+(i+1)+' 段',v.n,v.A[0].both,v.X[0].both,...v.any])
 return '<div class="kicker">V18.56　/　同预算历史模拟</div><h2>保留主复式，检查补位价值</h2>'+
 p('固定 23+6 大底、15+4 精选、'+(k===5?'7+3':'8+2')+' 主复式和三注单式。主复式与 B、C 单式沿用原规则。补位小池只作比较，不加注。')+
 '<p class="call">'+t.n+' 期逐注核对，旧版整组失去 0 种。'+t.net+' 期各多覆盖 1 种。新旧方案均未命中一等奖。</p>'+
 table(['全覆盖','主线','补位','仅补位','仅主线','随机期望'],same)+
 p('每条路径独立统计同一期的 '+k+'+'+(7-k)+'。同一行的两池不能拼在一起计奖。补位单走没有稳定胜出，主线继续保留。')+
 details('主线漏掉的线索，补位留住多少',table(['层次','主区漏','接住','副区漏','接住'],gap)+p('逐期累计号码次数。仅统计已通过正式排除、具备图形或跨期频次线索的号码。线索含未开出的号码，不能当成命中数。')+p('全部线索在排除前共 '+t.raw+' 期收齐。补位大底实际留全 '+t.rawcarry[0]+' 期，精选留全 '+t.rawcarry[1]+' 期。'))+
 details('和随机补一注比较',p('至少一注达到统一门槛的期数由 '+t.any[0]+' 增至 '+t.any[1]+'。保留同一套原组合，换入均匀随机且未覆盖的一注，期望约 '+t.independent_excl[0].toFixed(1)+' 期。整套达标注数含重复由 '+t.prizes[0]+' 变为 '+t.prizes[1]+'。不计算收益。')+table(['先后','期数','主全','补全','旧达标','新达标'],periods)+p('主全和补全按两条大底分别统计。达标指'+(k===5?'后区全中或两区合计至少 3 个。':'蓝球命中或红球至少 4 个。')+'各期统一用这个门槛，跳过特殊活动。每期只多一种组合，在公平开奖下一等奖概率增加 1 / '+t.space.toLocaleString('en-US')+'。未证明走势能提高单注命中率。'))+
 details('入池、缩水与单式取舍',p('按最近两期相隔 1、2 位的路径延伸或折返。另统计上一期每个号与下一期各号的历史转移，扣除基础频率并平滑，取正值且位居前 1/3 者。')+p('两区独立。每层先接住主线同层没留的线索，再考虑其余线索。组间按已留占比从低到高分配，组内用原分和近 10、20、30 期频次平均排名各占一半。分数仅用于排序。')+p('从补位精选枚举合法的主区和副区子集。按排名 40%、线索覆盖 40%、冷热分布 20% 合分，另按主复式漏掉的五项形态分布与副区组合加分。先选单式，再扩出对照小池。只有新号码带线索、补到形态或副区、整注未覆盖时才允许替换原本重复的 A。')+p('固定样本从首 60 期之后至 '+t.date[1]+' 期。研发已参考历史结果，此处为回放。逐期输入止于上期。'))
}

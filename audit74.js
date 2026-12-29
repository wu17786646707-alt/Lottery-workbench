import {diag74} from './diag74.js'
import {dedup74} from './tickets74.js'
import {compact74} from './compact74.js'
import {study74,shapeStudy74} from './summary74.js?v=18.75'
import {RULE69,verify69} from './records69.js'
import {RULE75,verify75} from './records75.js'
const verifyPlan=(r,H,R)=>r.policy===RULE75?verify75(r,H,R):r.policy===RULE69?verify69(r,H,R):null
import {issueContext,drawDeadline,tentativeIssue} from './issue-context.js'
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const fmt=a=>a.map(n=>String(n).padStart(2,'0')).join(' ')
const detail=(label,body)=>'<details><summary>'+esc(label)+'</summary>'+body+'</details>'
const pct=x=>(100*x).toFixed(2)+'%'
const kpi=arr=>'<div class="kpi">'+arr.map(([k,v])=>'<div><b>'+esc(v)+'</b><small>'+esc(k)+'</small></div>').join('')+'</div>'
function table(head,rows){
 const tr=(a,c)=>'<tr>'+a.map(t=>'<'+c+'>'+esc(t)+'</'+c+'>').join('')+'</tr>'
 return '<div class="scroll"><table><thead>'+tr(head.split('|'),'th')+'</thead><tbody>'+rows.map(a=>tr(a,'td')).join('')+'</tbody></table></div>'
}
export function studyHTML(g){
 const f=shapeStudy74[g],s=study74[g],m=g==='ssq'?'红球':'前区',e=g==='ssq'?'蓝球':'后区',t=s.goalLabel
 const [a,b]=s.all,u=s.instant[1]
 const results=r=>table('规则|主复式有奖|主 ≥'+t+'|整套有奖|主'+e+'全中',r.map(x=>[x.name,x.main,x.goal,x.whole,x.extra]))
 const retention=arr=>table('环节|留下|流失|保留率|随机基准',arr.map(x=>[x.label+x.size,x.hits,x.loss,pct(x.keep),pct(x.fairKeep)]))
 return '<section><h2>历史研究 · 旧轮换规则同额逐期回测</h2><p class="note">以下均为旧规则的历史试验。本期已取消推荐复用扣分，<a href="./explain75.html?game='+g+'">查看本期评分与缩水 ›</a></p><p>'+s.first+'—'+s.last+'　每期 '+s.yuan+' 元，主复式加三组单式。各项按命中期数计。</p>'+
 kpi([['总期数',s.n],['原规则 ≥'+t,a.goal],['模拟 ≥'+t,b.goal]])+
 '<p>各自沿用前三期主复式时，模拟相对原规则新增 '+b.gain+' 期、失去 '+b.loss+' 期。若沿用相同的前三期原单，只变本期规则，达标期数为 '+a.goal+' → '+u.goal+'。</p>'+
 '<p class="note">两种回放回答不同的问题。各自滚动包含轮换历史变化，共用原单只看当期改动。这里不包含新规则的回测。</p>'+
 '<small>主 ≥'+t+' 要求主复式中至少一注达到该主区命中数，且'+e+'全中。有奖期数包含小奖，不等于净收益。</small>'+
 detail('各自滚动 · 全部 '+s.n+' 期',results(s.all))+detail('各自滚动 · 近 600 期',results(s.recent))+detail('共用前三期原单 · 仅调整当期',results(s.instant))+
 detail('缩水时哪些号码被留下','<h3>'+m+'命中球次</h3>'+retention(s.stages.main)+'<h3>'+e+'全中期数</h3>'+retention(s.stages.extra)+'<small>每一层对上一层计算保留率。首层从所有开奖开始，随机基准按各层名额等概率抽取计算。后区要求同一对同时保留。</small>')+
 detail('专门检验 · 补齐形态覆盖能否改善命中','<p>保持之前的推荐历史一致，在精选里最多替换 1 个主区号，只有主复式覆盖的首选形态种类增加才换。共试换 '+f.changes+' 期。形态覆盖是指至少一组展开组合符合该项首选。</p>'+table('形态|有首选|原未覆盖|换后未覆盖|实际符合',f.summary.map((q,i)=>[['奇偶','大小','和值','跨度','三区'][i],q.unique,q.missing,q.fixed,q.hit]))+'<p>主复式有奖 '+f.score[0]+' → '+f.score[1]+' 期，主 ≥'+t+' 为 '+f.score[2]+' → '+f.score[3]+' 期。近 600 期主 ≥'+t+' 为 '+f.recent[2]+' → '+f.recent[3]+' 期。仅标记未覆盖项，不据此强制换号。</p>')+
 detail('七种方法和比较边界','<p>以原轮换评分为对照。原 V18.73 模拟对双色球仅在红球大底取消复用扣分，对大乐透仅在后区末层取消。其余试验分别检验副区扣分封顶 0.12、主区从精选补入高分号码、副区全部组合评分、主复式避开上期副区整组、副区全程停扣。</p><p>预热 60 期。每次依据当期之前的数据，双色球 8+2 加 3 注，大乐透 7+3 加 3 注。副区组合评分检查全部 16 个蓝球或 66 对后区。历史样本反复用于研究，最近 600 期也在全量样本内。按统一常规条件判断有奖，未折算各年代派奖。历史模拟的轮换记录与实际留档可能不同。</p>')+'</section>'
}
export function proofHTML(g,log,alerts){
 const v=log?.paired74?.[g]||[]
 if(alerts.some(x=>x.startsWith(g+' 固定历史对照暂停')||x.startsWith(g+' 对照暂停')||x.startsWith('对照登记暂停')))return '<section><h2>历史研究 · 开奖前对照</h2><p>本彩种有登记未通过核验，暂不计分。</p></section>'
 const r=v.filter(x=>x.result),terms=[['原单','original'],['只改本期','single'],['各自滚动','rolling']]
 const tally=(key,set,item)=>r.filter(x=>x.result[key][set][item]>0).length
 return '<section><h2>历史研究 · 开奖前对照</h2><p>已核对 '+r.length+' 期，等待核对 '+(v.length-r.length)+' 期。三种方法均保持原金额。换版前已登记的原单和模拟保留核对，新规则不再加入这组试验。</p>'+
 (r.length?table('方法|主复式有奖|主 ≥'+study74[g].goalLabel+'|整套有奖',terms.map(([n,k])=>[n,tally(k,'compound','basic'),tally(k,'compound','goal'),tally(k,'whole','basic')])):'<p class="note">只统计换版前已登记的试验，不补写往期。暂时没有三组均在开奖前登记的已结算样本。</p>')+
 (v.length?detail('查看登记与各期命中',table('期号|北京时间|原单|只改本期|各自滚动',v.slice().reverse().map(x=>[x.lock.issue,new Date(Date.parse(x.lock.at)+28800000).toISOString().slice(0,16).replace('T',' '),...terms.map(([,k])=>x.result?x.result[k].pools[2].join('+'):'待核对')]))+'<small>各列为主复式命中。只改本期将三期历史推荐固定为原单，各自滚动沿用模拟自己的历史。</small>'):'')+
 '<a href="./trial73.html?game='+g+'">查看原单与滚动模拟的逐期对照 ›</a></section>'
}
export function entries74(g,H,L,B,now=new Date()){
 const h=B.games[g],rows=H[g],q=issueContext(g,rows,L,now),r=q.record
 const ok=!!(r&&q.canRecommend&&h.latestIssue===rows[0].issue&&h.activePlan?.id===r.id&&h.activePlan.targetDate===r.targetDate&&
  h.activePlan.createdAt===r.createdAt&&h.statusCode==='on-schedule'&&rows[0].verification==='cross-checked'&&!h.publication68?.hold&&
  !H.quarantine?.some(x=>x.game===g&&x.issue===r.baseIssue)&&L.records.filter(x=>x.game===g&&x.status==='pending').length===1&&verifyPlan(r,rows,L.records))
 const prior=L.records.filter(t=>t.game===g&&t.status==='settled'&&(t.policy===RULE75||t.policy===RULE69)&&t.shape62&&t.actual&&t.targetDate===t.actual.date&&
  t.grade62&&Date.parse(t.createdAt)<drawDeadline(g,t.targetDate)&&+now>=drawDeadline(g,t.targetDate)).sort((a,b)=>b.targetDate.localeCompare(a.targetDate))
 return {records:ok?[r,...prior]:prior,live:ok}
}
const title=r=>esc((r.actual?.issue||tentativeIssue(r.baseIssue,r.targetDate))+' 期　'+r.targetDate+(r.policy===RULE75?'　按开奖评分':'　旧轮换规则')+(r.status==='settled'?'　已开奖':'　预计 · 原单'))
export function formHTML(plan,g){
 const n=g==='ssq'?59:66,example=g==='ssq'?'01 02 03 04 05 06 + 01':'胆 01 02 拖 03 04 05 06 07 + 01 02 03'
 const show=q=>'<div class="nums">'+fmt(q.main)+' <span>+ '+fmt(q.extra)+'</span></div>'
 return '<section><div class="line"><h2>跨方案查重</h2><span class="badge">原单 '+n+' 注 · '+n*2+' 元</span></div><p>保留主复式和三组单式。补充方案逐注展开，重复项单列，剩余号码尽量合并回复式或胆拖。</p>'+
 detail('核对固定的主复式与三组单式',show(plan.comp)+plan.singles.map(show).join(''))+
 '<label for="input">粘贴同一期的补充方案，每行一组</label><textarea id="input" autocomplete="off" spellcheck="false" rows="3" placeholder="'+example+'"></textarea>'+
 '<div class="tools"><button class="primary" id="check">核对重复</button><button id="clear">清空</button></div><p class="dim">支持单式、复式、胆拖，前后区用 + 分隔。默认一倍基本投注，最多展开 10,000 注。只在当前设备计算。切换期次或刷新会清空输入。</p><div id="feedback" role="status"></div></section>'
}
export function compare74(plan,text,g){
 const a=dedup74(plan,text,g)
 if(!a.added)throw Error('请先粘贴同一期的补充号码。')
 const c=compact74(plan,text,g)
 return kpi([['补充注数',a.added],['重复注数',a.duplicates],['重复金额',a.saved+' 元']])+
 '<p>与原单重复 '+a.vsBase+' 注，补充方案内部另重复 '+a.internal+' 注。合计 '+a.total+' 注，去重后 '+a.unique+' 注，金额 '+a.cost+' → '+a.uniqueCost+' 元。</p>'+
 '<p class="note">保留原单 '+a.base+' 注，另保留 '+a.kept+' 注'+(c.groups?'，整理为 '+c.groups+' 组':'')+'。去掉重复会降低对应号码的投注倍数，不改变不同组合的集合。</p>'+
 (a.duplicates?detail('查看重复的完整单注','<pre>'+esc(a.duplicateText)+'</pre>'):'')+
 (a.kept?'<h3>去重后的补充方案</h3><small>以下不含工作台原单。合并后已逐注复核。已出票的号码无法通过这里更改。</small><textarea readonly id="kept" aria-label="补充方案" rows="'+Math.min(10,c.groups+1)+'">'+esc(c.text)+'</textarea><button id="copy">复制补充方案</button>'+detail('按单注逐行查看','<pre>'+esc(a.cleanText)+'</pre>'):'')
}
export function mount74(){
 const $=x=>document.getElementById(x)
 const games=[...document.querySelectorAll('button[data-game]')]
 let g=new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq',data,deadline
 function paint(){
  clearTimeout(deadline)
  games.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===g)))
  $('study').innerHTML=studyHTML(g);$('proof').innerHTML='';$('audit').innerHTML=''
  if(!data)return
  const [H,L,B]=data
  const {live,records}=entries74(g,H,L,B)
  $('status').textContent=(navigator.onLine?'':'离线缓存 · ')+(live?'本期原单已核对':'本期尚未满足展示条件，仅供查阅历史')+' · 数据至 '+H[g][0].issue+' 期'
  $('proof').innerHTML=proofHTML(g,L,B.alerts||[])
  if(!records.length)return
  $('audit').innerHTML='<select aria-label="选择期次" id="dates">'+records.map((t,i)=>'<option value="'+i+'">'+title(t)+'</option>').join('')+'</select><div id="body74"></div>'
  const select=()=>{
   const r=records[+$('dates').value]
   $('body74').textContent=''
   try{
    if(r.status==='pending'&&+new Date()>=drawDeadline(g,r.targetDate)){paint();return}
    if(!verifyPlan(r,H[g],L.records))throw Error('原档错误')
    const {html,summary}=diag74(g,H[g],r),plan=summary.plan
    $('body74').innerHTML=(r.status==='settled'?'<p class="note">历史复盘 · '+title(r)+'。下方仅用于核对这期原单。</p>':'')+formHTML(plan,g)+'<section>'+html+'</section>'
    const reset=()=>{$('feedback').textContent=''}
    $('input').oninput=reset
    $('clear').onclick=()=>{$('input').value='';reset()}
    $('check').onclick=()=>{
     if(r.status==='pending'&&Date.now()>=drawDeadline(g,r.targetDate)){paint();return}
     try{
      $('feedback').innerHTML=compare74(plan,$('input').value,g)
      if($('copy')&&r.status==='settled')$('copy').remove()
      else if($('copy'))$('copy').onclick=async ev=>{
       const el=$('kept'),b=ev.currentTarget
       try{await navigator.clipboard.writeText(el.value);b.textContent='已复制'}
       catch{el.focus();el.select();b.textContent='已选中，请手动复制'}
      }
     }catch(e){$('feedback').textContent=e.message}
    }
   }catch{$('body74').textContent='这期原单与基期无法核对，已停止展示。请刷新后重试。'}
  }
  $('dates').onchange=select;select()
  if(live)deadline=setTimeout(paint,Math.min(2147483600,Math.max(1,drawDeadline(g,records[0].targetDate)-Date.now()+100)))
 }
 async function load(){
  if($('reload').disabled)return
  $('reload').disabled=true;data=null;$('status').textContent='正在核对原单…';paint()
  try{
   data=await Promise.all(['history','research','health'].map(async n=>{
    const r=await fetch('./'+n+'.json',{cache:'no-store'})
    if(!r.ok)throw Error('data')
    return r.json()
   }))
   paint()
  }catch{data=null;paint();$('status').textContent='暂时无法读取原单，下面是截至两彩 2026149 期的历史研究。'}
  finally{$('reload').disabled=false}
 }
 for(const b of games)b.onclick=()=>{if(g!==b.dataset.game){g=b.dataset.game;history.replaceState(null,'','?game='+g);paint()}}
 $('reload').onclick=load
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&data&&$('dates')&&data[1].records.some(r=>r.game===g&&r.status==='pending'&&Date.now()>=drawDeadline(g,r.targetDate)))paint()})
 load()
}
if(typeof document!=='undefined')mount74()

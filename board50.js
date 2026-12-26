// Read-only presentation model. Compare the same input and the same prior public record.
import {scheduleContext as issueContext,drawDeadline} from './issue-context.js'
import {prior48,decide48,decide49,RULE48} from './five48.js'
import {profile49,RULE49} from './spread49.js'
import {valid47,key47,expand47,consecutive47} from './combo47.js?v=18.48'
import {verify48} from './view48.js'
import {escapeHTML as esc,numsText as nums,pad} from './core.js?v=18.0'

const identity={ssq:['双色球','红球','蓝球'],dlt:['大乐透','前区','后区']}
const modes=['analyst','veteran','trend'], names=['A 数据','B 经验','C 走势']
const partNames=['23 码大底','15 码精选','主复式','单式']
const different=(a,b)=>key47(a)!==key47(b)
const removed=(a,b)=>a.filter(v=>!b.includes(v))
const line=t=>nums(t.main)+' + '+nums(t.extra)
const version=j=>j.rule===RULE49?'V18.49':j.rule===RULE48?'V18.48':j.rule==='research-v18.44-lead'?'V18.44':'原版'
const require50=(ok,msg)=>{if(!ok)throw Error(msg)}
export const issue50=(g,id)=>g==='dlt'&&/^20\d{5}$/.test(id)?id.slice(2):id
function summarize(j,g,rec){
 const m=g==='ssq'?6:5
 const panel=j?.review?.panel
 require50(j?.lead==='analyst'&&panel?.length===3&&j.stages?.length===4,'档案缺少主方案')
 for(const [i,p] of panel.entries()){
  require50(p.length===4&&p.every((t,k)=>valid47(t,g,[23,15,m+2,m][k],[6,4,8-m,7-m][k])),'存档中的号码数量或范围有误')
  if(!i)require50(p.every((t,k)=>!different(t,j.stages[k])),'主复式与记录不一致')
  if(rec?.picks){
   const s=rec.picks.find(x=>x.mode===modes[i])
   require50(s&&!different(s,p[3]),'单式与原记录不一致')
  }
 }
 const comp=j.stages[2],singles=panel.map(p=>p[3]),{keys}=expand47(comp,g)
 const duplicates=[],inside=singles.flatMap((s,i)=>keys.has(key47(s))?["ABC"[i]]:[])
 singles.forEach((s,i)=>{if(keys.has(key47(s)))duplicates.push('ABC'[i]);keys.add(key47(s))})
 const {shared,pairs,tickets}=profile49(comp,singles,g)
 return {version:version(j),comp,singles,panel,unique:keys.size,shared,pairs,tickets,duplicates,inside}
}
export function board50(g,rows,log,health,now=new Date()){
 const c=issueContext(g,rows,log,now),h=health?.games?.[g],rec=c.record
 const base={g,latest:c.latest,id:issue50(g,c.targetIssue),date:c.targetDate,count:rows.length}
 const pause=msg=>({...base,pause:msg})
 if(!c.latest)return pause('正在读取开奖数据。若长时间没有显示，请点同步。')
 if(!c.canRecommend||h?.latestIssue>c.baseIssue||!c.targetIssue||!Number.isFinite(drawDeadline(g,c.targetDate)))return pause('上一目标时间已过或数据落后。同步最新开奖后再显示下期号码。')
 if(!Array.isArray(log?.records))return pause('公开记录暂未读取，正在等待核对。可点同步重试。')
 if(rows.length<60||!consecutive47(rows.slice(0,60).reverse(),g))return pause('最近 60 期不完整，请在数据中心核对。')
 if(log.records.filter(x=>x.game===g&&x.status==='pending'&&x.baseIssue===c.baseIssue).length>1||
    log.records.some(x=>x.game===g&&(x.baseIssue>c.baseIssue||x.actual?.issue>c.baseIssue)))return pause('公开档案和本机开奖进度不一致，请同步后再核对。')
 try{
  const prev=prior48(log.records,g,c.latest)
  if(rec){
   require50(rec.targetDate===c.targetDate&&Date.parse(rec.createdAt)<drawDeadline(g,c.targetDate),'档案时间异常')
   base.lock=summarize(rec.joint,g,rec);base.ref=rec.id
   if([RULE49,RULE48].includes(rec.joint.rule)){
    require50(!!verify48(rec,rows),'锁定方案与本期数据校验不符')
    require50(JSON.stringify(rec.joint.five.result.repeat.previous??null)===JSON.stringify(prev),'上期参照尚未同步')
   }
  }
  const old=rec?.joint?.rule===RULE48?rec.joint:decide48(rows,g,{previous:prev}).joint
  const fresh=rec?.joint?.rule===RULE49?rec.joint:decide49(rows,g,{previous:prev}).joint
  const a=summarize(old,g),b=summarize(fresh,g)
  require50(fresh.five.spread.before.every((t,i)=>!different(t,a.singles[i])),'旧版还原不一致')
  return {...base,a,b,current:rec?.joint?.rule===RULE49,active:fresh.five.dims.filter(x=>x.active).length,signals:fresh.five.signal.groups.length}
 }catch(e){return pause('无法确认同一期的版本依据，已暂停展示。请同步后重试。'+e.message)}
}
const iconCopy='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/></svg>'
const compact=t=>'<span class="n50">'+nums(t.main)+'</span> <span class="blue50">+ '+nums(t.extra)+'</span>'
const numBalls=(t,g)=>'<div class="balls50" aria-label="'+identity[g][1]+' '+nums(t.main)+'，'+identity[g][2]+' '+nums(t.extra)+'">'+t.main.map(n=>'<b>'+pad(n)+'</b>').join('')+'<i>+</i>'+t.extra.map(n=>'<b class="x50">'+pad(n)+'</b>').join('')+'</div>'
const swap=(a,b)=>nums(removed(a,b))+' → '+nums(removed(b,a))
export const moves50=(a,b,g)=>['main','extra'].map((p,i)=>removed(a[p],b[p]).length?identity[g][i+1]+' '+swap(a[p],b[p]):'').filter(Boolean).join('，')||'不变'
const drawTitle=d=>identity[d.g][0]+' · 预计第 '+d.id+' 期 · '+d.date
function sheet(d,p,locked,archive){
 const g=d.g,label=locked?'公开锁定':'新版试算'
 const copy=[(archive?'历史快照 · ':'')+drawTitle(d),p.version+' '+label,'主复式  '+line(p.comp),...p.singles.map((s,i)=>names[i]+'  '+line(s))].join('\n')
 const warning=p.duplicates.length?'<p class="warn50">'+p.duplicates.join('、')+(p.inside.length===p.duplicates.length?' 单式已包含在主复式里。':' 单式与其他整注重复。')+'</p>':''
 const subtitle=locked?p.version+' · '+esc(d.ref):'仅供对照，不计入战绩'
 const dims=p.comp.main.length+' + '+p.comp.extra.length
 return '<article class="sheet50 '+(locked?'locked50':'trial50')+'" data-kind50="'+(locked?'record':'simulation')+'">'+
 '<div class="top50"><div class="line50"><strong class="status50">'+label+'</strong><small>'+subtitle+'</small></div>'+
 '<div class="line50 lead50"><h3>主复式 <em>'+dims+'</em></h3><span>A 数据派</span></div>'+numBalls(p.comp,g)+'</div>'+
 '<div class="bottom50"><div class="line50"><h3>三注单式</h3><button type="button" class="copy50" aria-live="polite" data-copy50>'+iconCopy+'复制整组</button></div>'+
 p.singles.map((t,i)=>'<div class="row50"><strong>'+names[i]+'</strong>'+numBalls(t,g)+'</div>').join('')+
 '<div class="count50">共 '+p.tickets+' 注<span>·</span>去重后 '+p.unique+' 种<span>·</span>'+identity[g][2]+(g==='ssq'?' ':'组合 ')+p.pairs+' 种</div>'+warning+
 '<textarea aria-label="手动复制当前方案" class="manual50" rows="6" hidden readonly>'+esc(copy)+'</textarea>'+
 '<details class="pools50"><summary>A 方案的大底与缩水</summary>'+p.panel[0].slice(0,2).map((q,i)=>'<h4>'+partNames[i]+'</h4><div>'+compact(q)+'</div>').join('')+'<p>三注单式来自各自的候选池。</p></details></div></article>'
}
const displayChanges=(a,b,g)=>'<div class="list50">'+
 [a.comp,...a.singles].map((s,i)=>{
  const n=[b.comp,...b.singles][i]
  return '<div class="edit50"><div class="line50"><strong>'+(i?'单式 '+('ABC'[i-1]):'主复式')+'</strong><span>'+moves50(s,n,g)+'</span></div>'+
  (different(s,n)?'<div><small>原</small>'+compact(s)+'</div><div><small>新</small>'+compact(n)+'</div>':'')+'</div>'
 }).join('')+'</div>'
function compare(d){
 const {a,b,lock,g}=d,p=identity[g]
 const rows=a.panel.map((branch,i)=>branch.slice(0,3).map((s,k)=>'<div class="poolEdit50"><b>'+names[i][0]+' · '+(k===2&&i?'个人小池':partNames[k])+'</b><span>'+moves50(s,b.panel[i][k],g)+'</span></div>').join('')).join('')
 const n=a.singles.filter((s,i)=>different(s,b.singles[i])).length
 const kept=a.panel[0].slice(0,3).filter((t,i)=>!different(t,b.panel[0][i])).length===3
 const h=kept?'主复式不变':'主方案有调整'
 const label=n===3?'三注单式都调整':n===0?'单式不变':n+' 注单式调整'
 const diff=lock&&!d.current?'<details class="lockVs50"><summary>原锁定与新版试算有何不同</summary><p>'+lock.version+' → V18.49 · 原档继续用于复盘</p>'+displayChanges(lock,b,g)+'</details>':''
 return '<section class="paper50 compare50"><div class="line50"><h3>版本对比</h3><span>V18.48 → V18.49</span></div>'+
 '<h4>'+h+'，'+label+'</h4>'+(kept?'<p>A 的 23 码大底、15 码精选和主复式全部保留。</p>':'')+
 '<div class="stat50"><div>三注共有'+p[1]+'<strong>'+a.shared.length+' → '+b.shared.length+'</strong></div><div>'+(g==='ssq'?'不同蓝球':'后区组合')+'<strong>'+a.pairs+' → '+b.pairs+'</strong></div><div>去重整注<strong>'+a.unique+' → '+b.unique+'</strong></div></div>'+
 '<p>旧版三注'+(a.shared.length?'都含 '+nums(a.shared):'没有共同主号')+'。'+p[2]+'种数和整注数包含复式和三注单式。</p>'+
 '<details class="compareDetails50"><summary>逐注看换入、换出</summary>'+displayChanges(a,b,g)+'<details><summary>查看三位研究员各层变化</summary>'+rows+'</details></details>'+diff+'</section>'
}
export function html50(d,{archive=false,root='./'}={}){
 const {g,latest:t,lock,current}=d
 const previous=t?'<section class="paper50 latest50"><div class="line50"><h3>上期开奖</h3><span>第 '+esc(issue50(g,t.issue))+' 期 · '+esc(t.date)+'</span></div>'+numBalls(t,g)+'</section>':''
 if(d.pause)return '<div class="board50" data-ready50="paused"><section class="paper50"><h3>等待核对</h3><p>'+esc(d.pause)+'</p></section>'+previous+'</div>'
 const dual=lock&&!current
 const message=dual?'<p class="explain50">本期已按 '+lock.version+' 锁定，复盘沿用原档。新版试算的主复式'+(different(lock.comp,d.b.comp)?'调整了':'')+moves50(lock.comp,d.b.comp,g)+'。</p>':!lock?'<p class="explain50">本期尚无公开锁定记录，当前显示 V18.49 试算。</p>':''
 const group='scheme50-'+g
 const tabs=dual?'<input class="rad50 orig50" type="radio" name="'+group+'" id="'+group+'-a" checked><input class="rad50 new50" type="radio" name="'+group+'" id="'+group+'-b"><div class="switch50"><label for="'+group+'-a">公开锁定</label><label for="'+group+'-b">V18.49 试算</label></div>':''
 const study=root+'five.html?game='+g+'&amp;base='+t.issue
 const dow='日一二三四五六'[new Date(d.date+'T00:00:00Z').getUTCDay()]
 return '<div class="board50" data-ready50="'+(lock?'locked':'trial')+'" data-game50="'+g+'">'+
 '<div class="line50 issue50"><h2>'+(archive?'快照':'预计')+'第 '+esc(d.id)+' 期</h2><span>'+esc(d.date.slice(5).replace('-',' 月 '))+' 日　周'+dow+'</span></div>'+
 '<div class="cols50"><div class="primary50">'+tabs+(lock?sheet(d,lock,true,archive):'')+(!current?sheet(d,d.b,false,archive):'')+message+'</div>'+
 '<div class="side50">'+compare(d)+previous+
 '<a class="go50" href="'+study+'"><span><strong>查看五层形态与逐号依据</strong><small>V18.49 · 条件转移启用 '+d.active+' / 5 项 · 增强组合 '+d.signals+' 组</small></span><b>›</b></a></div></div>'+
 '<div class="foot50">基于第 '+esc(issue50(g,t.issue))+' 期及之前共 '+d.count+' 期开奖。分散选号改变覆盖结构，同样数量的不同整注在公平开奖下中头奖的概率相同。</div></div>'
}
export async function copy50(button,clipboard){
 const area=button.closest('article').querySelector('textarea')
 try{
  await clipboard.writeText(area.value)
  const old=button.innerHTML
  button.disabled=true
  button.textContent='已复制'
  setTimeout(()=>{button.innerHTML=old;button.disabled=false},1550)
 }catch{area.hidden=false;area.focus();area.select();button.textContent='长按复制'}
}

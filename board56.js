import {release69} from './source69.js'
import {draw75,current69,checked69,link69} from './view69.js'
import {decide56,verify56,RULE56,reason56,text56} from './live56.js'
import {RULE54,verify54,decide54,reason54,text54} from './live54.js'
import {decide51,verify51,RULE51} from './retain51.js'
import {compact52} from './gate52.js'
import {RULE52,verify52,decide52} from './live52.js'
import {real51,short51,shapes51} from './audit51.js'
// Read-only presentation model. Compare the same input and the same prior public record.
import {issueContext,drawDeadline} from './issue-context.js?v=18.75'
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
const version=j=>draw75({joint:j})?'V18.75':current69({joint:j})?'V18.69':j.rule===RULE56?'V18.56':j.rule===RULE54?'V18.54':j.rule===RULE52?'V18.52':j.rule===RULE51?'V18.51':j.rule===RULE49?'V18.49':j.rule===RULE48?'V18.48':j.rule==='research-v18.44-lead'?'V18.44':'原版'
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
 if(c.update70)return pause(c.update70)
 if(c.canRecommend&&+now>=release69){
  if(!rec)return pause('等待后台发布本期方案。同步后将按最新规则核对。')
  const active=h?.activePlan
  if(active&&(active.id!==rec.id||active.rule!==rec.policy||active.baseIssue!==c.baseIssue||
     active.targetDate!==rec.targetDate||active.createdAt!==rec.createdAt))return pause('后台与本机记录版本不一致，请点同步。')
 }
 if(c.publication68?.hold&&c.stage!=='overdue'&&!(h?.latestIssue>c.baseIssue))return {...pause('本期暂停展示自动方案。'+c.publication68.reasons.join(' ')),publication68:c.publication68}
 if(!c.canRecommend||h?.latestIssue>c.baseIssue||!c.targetIssue||!Number.isFinite(drawDeadline(g,c.targetDate)))return pause('上一目标时间已过或数据落后。同步最新开奖后再显示下期号码。')
 if(!Array.isArray(log?.records))return pause('公开记录暂未读取，正在等待核对。可点同步重试。')
 if(rows.length<60||!consecutive47(rows.slice(0,60).reverse(),g))return pause('最近 60 期不完整，请在数据中心核对。')
 if(log.records.filter(x=>x.game===g&&x.status==='pending'&&x.baseIssue===c.baseIssue).length>1||
    log.records.some(x=>x.game===g&&(x.baseIssue>c.baseIssue||x.actual?.issue>c.baseIssue)))return pause('公开档案和本机开奖进度不一致，请同步后再核对。')
 try{
  if(current69(rec)){
   require50(Date.parse(rec.createdAt)<=now.getTime()&&log.records.filter(x=>x.id===rec.id).length===1,'原档时间或编号异常')
   const engine=checked69(rec,rows,log.records)
   require50(engine,'主复式、三张单式或历史依据无法复现')
   const lock=summarize(rec.joint,g,rec)
   require50(lock.tickets===lock.unique,'整注重复')
   const original=Array.isArray(log.superseded)&&rec.replaces&&log.superseded.find(r=>
    r.id===rec.replaces.id&&r.game===g&&r.baseIssue===rec.baseIssue&&r.targetDate===rec.targetDate&&
    r.policy===rec.replaces.policy&&r.createdAt===rec.replaces.createdAt&&r.status==='pending')
   const earlierRun=original&&(current69(original)?checked69(original,rows,log.records):original.policy===RULE56&&verify56(original,rows))
   const former=earlierRun?summarize(original.joint,g,original):null
   return {...base,ref:rec.id,lock,engine,current:true,j:rec.joint,b:lock,former}
  }
  const prev=prior48(log.records,g,c.latest)
  if(rec){
   require50(rec.targetDate===c.targetDate&&Date.parse(rec.createdAt)<drawDeadline(g,c.targetDate),'档案时间异常')
   base.lock=summarize(rec.joint,g,rec);base.ref=rec.id
   if([RULE49,RULE48].includes(rec.joint.rule)){
    require50(!!verify48(rec,rows),'锁定方案与本期数据校验不符')
    require50(JSON.stringify(rec.joint.five.result.repeat.previous??null)===JSON.stringify(prev),'上期参照尚未同步')
   }
  }
  const earlier=rec?.joint?.rule===RULE48?rec.joint:decide48(rows,g,{previous:prev}).joint
  const old=rec?.joint?.rule===RULE49?rec.joint:decide49(rows,g,{previous:prev}).joint
  const prior=rec?.joint?.rule===RULE51?verify51(rec,rows):decide51(rows,g)
  require50(prior,'旧版记录无法核对')
  if(rec?.joint?.rule===RULE52)require50(verify52(rec,rows),'上一版原档无法核对')
  if(rec?.joint?.rule===RULE54)require50(verify54(rec,rows),'原档无法核对')
  const run=rec?.joint?.rule===RULE56?verify56(rec,rows):decide56(rows,g,{records:log.records})
  require50(run,'公开记录与本期数据校验不符')
  const fresh=run.joint
  return {...base,earlier:summarize(earlier,g),old:summarize(old,g),engine:run,legacy:summarize(prior.joint,g),a:summarize(run.baseline,g),b:summarize(fresh,g),current:rec?.joint?.rule===RULE56,previousReal:real51(g,rows,log)[0],j:fresh,active:fresh.retention.dims.filter(x=>x.active).length,signals:fresh.retention.signal.groups.length}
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
 const mark=['V18.56','V18.54','V18.52'].includes(p.version)?' · B、C 试验':''
 const copy=[(archive?'历史快照 · ':'')+drawTitle(d),p.version+' '+label+mark,'主复式  '+line(p.comp),...p.singles.map((s,i)=>names[i]+'  '+line(s))].join('\n')
 const dedup=compact52(g,p.comp,p.singles)
 const once=[drawTitle(d),p.version+' '+label+mark+' · 去重 '+dedup.unique+' 种','主复式  '+line(p.comp),...dedup.kept.map(i=>names[i]+'  '+line(p.singles[i]))].join('\n')
 const extraCopy=dedup.skip.length?'<div class="unique52"><p>仅保留不同整注可少计 '+dedup.skip.length+' 注，覆盖仍为 '+p.unique+' 种。重复部分的倍数也会减少。</p><button type="button" class="copy50" data-copy50 data-unique52>'+iconCopy+'复制去重版</button><textarea aria-label="去重后的方案" class="manual50" rows="5" hidden readonly>'+esc(once)+'</textarea></div>':''
 const overlap54=p.singles.length===3&&new Set(p.singles.map(t=>t.extra.join(','))).size===1?'<p class="warn50">三注单式的'+(g==='ssq'?'蓝球':'后区组合')+'相同。三注的'+(g==='ssq'?'蓝球':'后区')+'命中数将相同，已保留原选。</p>':''
 const warning=p.duplicates.length?'<p class="warn50">'+p.duplicates.join('、')+(p.inside.length===p.duplicates.length?' 单式已包含在主复式里。':' 单式与其他整注重复。')+'</p>':''
 const subtitle=locked?p.version+' · '+esc(d.ref):'仅供对照，不计入战绩'
 const dims=p.comp.main.length+' + '+p.comp.extra.length
 return '<article class="sheet50 '+(locked?'locked50':'trial50')+'" data-kind50="'+(locked?'record':'simulation')+'">'+
 '<div class="top50"><div class="line50"><strong class="status50">'+label+'</strong><small>'+subtitle+'</small></div>'+
 '<div class="line50 lead50"><h3>主复式 <em>'+dims+'</em></h3><span>A 数据派</span></div>'+numBalls(p.comp,g)+'</div>'+
 '<div class="bottom50"><div class="line50"><h3>三注单式'+(mark?'<small class="exp52">Ｂ、Ｃ 试验</small>':'')+'</h3><button type="button" class="copy50" aria-live="polite" data-copy50>'+iconCopy+'复制整组</button></div>'+
 p.singles.map((t,i)=>'<div class="row50"><strong>'+names[i]+'</strong>'+numBalls(t,g)+'</div>').join('')+
 '<div class="count50">展开 '+p.tickets+' 注<span>·</span>去重 '+p.unique+' 种<span>·</span>'+identity[g][2]+(g==='ssq'?' ':'组合 ')+p.pairs+' 种</div>'+overlap54+warning+extraCopy+
 '<textarea aria-label="手动复制当前方案" class="manual50" rows="6" hidden readonly>'+esc(copy)+'</textarea>'+
 '<details class="pools50"><summary>A 方案的大底与缩水</summary>'+p.panel[0].slice(0,2).map((q,i)=>'<h4>'+partNames[i]+'</h4><div>'+compact(q)+'</div>').join('')+(p.version==='V18.56'?'<p>'+text56(d.engine.z)+'补位小池只生成单式，界面仅列一组正式复式。</p>':['V18.69','V18.75'].includes(p.version)?'<p>三张单式共用主区精选和副区大底。</p>':'<p>三注单式来自各自的候选池。</p>')+'</details></div></article>'
}
const displayChanges=(a,b,g)=>'<div class="list50">'+
 [a.comp,...a.singles].map((s,i)=>{
  const n=[b.comp,...b.singles][i]
  return '<div class="edit50"><div class="line50"><strong>'+(i?'单式 '+('ABC'[i-1]):'主复式')+'</strong><span>'+moves50(s,n,g)+'</span></div>'+
  (different(s,n)?'<div><small>原</small>'+compact(s)+'</div><div><small>新</small>'+compact(n)+'</div>':'')+'</div>'
 }).join('')+'</div>'
function branch56(d){
 const z=d.engine.z
 return '<h4>补位路径 · 不另投复式</h4>'+z.path.map((q,k)=>'<div class="stage54"><b>'+['补位大底','补位精选','对照小池','备选单式'][k]+'</b>'+compact(q)+'</div>').join('')+
 '<p>各层优先接住原主线同层漏掉的有效线索。其余席位再考虑主线已有的线索。按仅图形、仅跨期频次、两者都有分三组。名额不足时，优先保留占比较低的组，再比较近 10、20、30 期频次名次和原评分。</p>'+
 ['main','extra'].map((s,k)=>{
  const q=z.detail[s]
  const step=(v,i)=>['大底','精选'][i]+'遗漏优先 '+v.priority.length+' 个，全部线索需 '+v.need+' 席，容量 '+v.out.length+'。'+(v.excluded.length?'因名额未留 '+nums(v.excluded)+'。':'线索均保留。')
  return '<p><strong>'+identity[d.g][k+1]+'</strong>　'+step(q.o,0)+step(q.m,1)+'</p>'
 }).join('')+'<p>需求量指本层能使用的全部线索。先从补位精选选出单式，再扩成同规模对照小池核算。小池不计入整注覆盖。点下方号码查看两条路径。</p>'
}
function process54(d){
 return d.b.panel.map((chain,i)=>{
  const count=d.j.lab54.info[i]
  const parts=['main','extra']
  const grouped=i?parts.map((s,k)=>{
   const r=count[s]
   return '<p><strong>'+identity[d.g][k+1]+'</strong>　可选 '+r.eligible.join(' / ')+'，大底 '+r.outer.join(' / ')+'，精选 '+r.mid.join(' / ')+'。</p>'
  }).join(''):''
  const numbers=parts.map((s,k)=>{
    const max=d.g==='ssq'?[33,16][k]:[35,12][k]
    return '<details class="pick54"><summary>'+identity[d.g][k+1]+' · 逐号查看依据</summary>'+Array.from({length:max},(_,a)=>{
     const n=a+1,depth=chain.filter(t=>t[s].includes(n)).length
     return '<details><summary>'+pad(n)+'　'+((chain[3][s].includes(n)?'进入最终单式':['未进主池','止于大底','止于精选','进入复式'][depth]))+'</summary>'+reason56(d.j,i,s,n,d.engine)+'</details>'
    }).join('')+'</details>'
  }).join('')
  return '<details class="chain54"><summary>'+names[i].slice(0,1)+' · '+['主线和补位','冷热分组','只改缩水'][i]+'　四层号码与取舍</summary><p>'+(i?text54[i]:text56(d.engine.z))+'</p>'+
    (i?'<p>按近 10 期未开、常温、活跃的顺序列出。活跃指近 10 期至少出现 3 次，双色球蓝球为至少 2 次。</p>'+grouped:'')+
    chain.map((q,k)=>'<div class="stage54"><b>'+(i&&k===2?'内部小池':partNames[k])+'</b>'+compact(q)+'</div>').join('')+
    (i?'':branch56(d))+
    '<p>'+ (i?'近 10、20、30 期频次排名各占 20%、25%、35%，升降和图形各占 10%。'+(i===2?'仅从精选阶段开始使用。':''):'主线按原 30 期频次与两段 10 期升降排名合分，权重为 55% 和 45%，另计图形分。')+'</p>'+numbers+'</details>'
 }).join('')
}
function compare(d){
 const {a,b,lock,g}=d
 const rows=a.panel.map((branch,i)=>branch.slice(0,3).map((s,k)=>'<div class="poolEdit50"><b>'+names[i][0]+' · '+(k===2&&i?'个人小池':partNames[k])+'</b><span>'+moves50(s,b.panel[i][k],g)+'</span></div>').join('')).join('')
 const diff=lock&&!d.current?'<details class="lockVs50"><summary>锁定记录与试算的差异</summary><p>'+lock.version+' → V18.56 · 复盘按原档</p>'+displayChanges(lock,b,g)+'</details>':''
 return '<section class="paper50 compare50">'+short51(g,d.previousReal)+'<a class="losslink51" href="./retention.html?game='+g+'">逐期查看漏号和保留情况 ›</a></section>'+
 '<section class="paper50 compare50"><a class="losslink51" href="./recent55.html?game='+g+'#branch56">查看近 30 期主线与补位得失 ›</a><div class="line50"><h3>逐层选号</h3><span>V18.56'+(d.current?' · 已锁定':' · 试算')+'</span></div>'+
 '<p>'+text56(d.engine.z)+'以下为 V18.56 的计算过程。</p>'+process54(d)+
 '<details><summary>五项形态如何参与缩水</summary>'+shapes51(g,d.j)+'</details>'+
 '<details class="compareDetails50"><summary>V18.54 → V18.56 逐注对比</summary>'+displayChanges(a,b,g)+'<details><summary>三位研究员各层变化</summary>'+rows+'</details><details><summary>早期版本 V18.48 → V18.49</summary>'+displayChanges(d.earlier,d.old,g)+'<h4>V18.49 → V18.51</h4>'+displayChanges(d.old,d.legacy,g)+'<h4>V18.51 → V18.54</h4>'+displayChanges(d.legacy,a,g)+'</details></details>'+diff+'</section>'
}
export function html50(d,{archive=false,root='./'}={}){
 const {g,latest:t,lock,current}=d
 const previous=t?'<section class="paper50 latest50"><div class="line50"><h3>上期开奖</h3><span>第 '+esc(issue50(g,t.issue))+' 期 · '+esc(t.date)+'</span></div>'+numBalls(t,g)+'</section>':''
 if(d.pause)return '<div class="board50" data-ready50="paused"><section class="paper50"><h3>等待核对</h3><p>'+esc(d.pause)+'</p></section>'+previous+'</div>'
 if(current69({joint:d.j})&&lock)return '<div class="board50" data-ready50="locked" data-game50="'+g+'" data-ref61="'+esc(d.ref)+'">'+sheet(d,lock,true,archive)+link69(g,{policy:d.j.rule})+previous+'</div>'
 const dual=lock&&!current
 const message=dual?'<p class="explain50">本期已按 '+lock.version+' 锁定，复盘沿用原档。新版试算的主复式'+(different(lock.comp,d.b.comp)?'调整了':'')+moves50(lock.comp,d.b.comp,g)+'。</p>':!lock?'<p class="explain50">本期尚无公开锁定记录，当前显示 V18.56 试算。</p>':''
 const group='scheme50-'+g
 const tabs=dual?'<input class="rad50 orig50" type="radio" name="'+group+'" id="'+group+'-a" checked><input class="rad50 new50" type="radio" name="'+group+'" id="'+group+'-b"><div class="switch50"><label for="'+group+'-a">公开锁定</label><label for="'+group+'-b">V18.56 试算</label></div>':''
 const study=root+'five.html?game='+g+'&amp;base='+t.issue
 const dow='日一二三四五六'[new Date(d.date+'T00:00:00Z').getUTCDay()]
 return '<div class="board50" data-ready50="'+(lock?'locked':'trial')+'" data-game50="'+g+'">'+
 '<div class="line50 issue50"><h2>'+(archive?'快照':'预计')+'第 '+esc(d.id)+' 期</h2><span>'+esc(d.date.slice(5).replace('-',' 月 '))+' 日　周'+dow+'</span></div>'+
 '<div class="cols50"><div class="primary50">'+tabs+(lock?sheet(d,lock,true,archive):'')+(!current?sheet(d,d.b,false,archive):'')+message+'</div>'+
 '<div class="side50">'+compare(d)+previous+
 '<a class="go50" href="'+study+'"><span><strong>五层研究与旧版对照</strong><small>条件转移启用 '+d.active+' / 5 项 · 增强组合 '+d.signals+' 组</small></span><b>›</b></a></div></div>'+
 '<div class="foot50">基于第 '+esc(issue50(g,t.issue))+' 期及之前共 '+d.count+' 期开奖。按实际不同整注数计算覆盖。公平独立开奖下，历史形态不能保证提高命中率。</div></div>'
}
export async function copy50(button,clipboard){
 const area=button.hasAttribute?.('data-unique52')?button.closest('.unique52').querySelector('textarea'):button.closest('article').querySelector('.bottom50 > textarea')
 try{
  await clipboard.writeText(area.value)
  const old=button.innerHTML
  button.disabled=true
  button.textContent='已复制'
  setTimeout(()=>{button.innerHTML=old;button.disabled=false},1550)
 }catch{area.hidden=false;area.focus();area.select();button.textContent='长按复制'}
}

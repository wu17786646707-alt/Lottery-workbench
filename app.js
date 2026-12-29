import {draw75,current69,link69} from './view69.js'
import {audit68} from './guard68.js';
import {mountTrend62} from './trend62.js';
import {render61,wire61} from './focus61.js?v=18.75';
import {board50,copy50} from './board56.js?v=18.75';
import {mountPatterns} from './pattern-ui.js?v=18.75';
import {wideTrend} from './wide-trend.js';
import {stageFlow} from './stage-flow.js?v=18.75';
import {jointCard} from './joint-view.js?v=18.75';
import {researcherPlan} from './selection-engine.js?v=18.75';
import {VERSION,POLICY,GAMES,pad,numsText,escapeHTML as E,hash,loadState,saveState,storageName,mergeDraws,auditIssues,parseCSV,parseBackup,fullBackup,downloadFile,syncData,syncLocalHistoryFirst,safeTicket,safeRecord,safeCompound,normalizeDraw} from './core.js?v=18.0';
import {pick,stats,shape,classifyKill,rollingBacktest,evaluateKills,sensitivity,scoreLabel,hit,nextDraw,summarizePred,makeCompound,compoundHit,rollingCompoundBacktest,historicPatterns,repeatAndAdjacent} from './engine.js?v=18.0';
import {pickV15,makeCompoundV15,backtestV15} from './multiwindow.js?v=18.0';
import {issueContext,fmtTarget,fmtBase,statusText,tentativeIssue,recordStage} from './issue-context.js?v=18.75';
import {selectCompound,validateCompound,COMPOUND_TYPES} from './decision-engine.js?v=18.49';
import {exactCoverage} from './evidence.js?v=18.0';
const el=id=>document.getElementById(id);const gameNames=Object.keys(GAMES);
const ui={compound:null,health:null,healthStatus:"后台状态读取中",autoPreview:false,researchCandidates:[],researchSignature:"",game:new URLSearchParams(location.search).get('game')==='dlt'?'dlt':'ssq',page:'home',state:null,generated:[],kill:null,lastBacktest:null,lastKill:null,filter:'',historyShown:30,board:{ssq:{main:new Set(),extra:new Set(),banMain:new Set(),banExtra:new Set()},dlt:{main:new Set(),extra:new Set(),banMain:new Set(),banExtra:new Set()}},busy:false,publicLog:null,publicStatus:"公开记录读取中"};
let persisting=Promise.resolve(),alertTimer=null,suppressOrb=false,pressTimer=null;
// 只向覆盖页暴露已用真实历史数据生成的候选；不会自动下注或修改研究档案。
window.getResearchPicksForCoverage=()=>{if(!ui.state||getRows().length<30||!currentIssue().canRecommend)return[];ensureCandidates();return ui.researchCandidates.map(p=>({mode:p.mode,main:[...p.main],extra:[...p.extra]}))};
const getRows=()=>ui.state?.draws?.[ui.game]??[];
// A local history snapshot can arrive before research.json. Only the board that
// verified this exact draw and lock may release either game's candidates to secondary views.
function currentIssue(){
 const rows=getRows(),c=issueContext(ui.game,rows,ui.publicLog);
 if(!['today','future'].includes(c.stage))return c;
 const latest=ui.health?.games?.[c.game]?.latestIssue;
 const canManual68=!(latest>c.baseIssue);
 const verified=c.record&&key50?.g===c.game&&key50.rows===rows&&key50.log===ui.publicLog&&
  key50.base===c.baseIssue&&key50.status===latest&&key50.verifiedId===c.record.id&&!!c.record.id;
 const canRecommend=!!(canManual68&&verified&&c.canRecommend);
 const message68=c.update70?c.update70:!canManual68?'本机开奖记录落后，请同步。':c.publication68?.hold?
  '本期自动方案未通过发布检查，已暂停展示、复制和导出。可在首页查看原因。':
  !canRecommend?'等待本期公开原档核验，不临时生成自动方案。':'';
 return {...c,canRecommend,canManual68,message68};
}
window.getLotteryIssueContext=()=>currentIssue();
window.getV15Context=()=>({game:ui.game,issue68:currentIssue(),rows:ui.state?.draws?.[ui.game]||[],version:VERSION,source:ui.state?.meta?.provenance?.[ui.game]||{},publicLog:ui.publicLog,health:ui.health});
window.useV17PrimaryCompound=(p)=>{if(!requireFreshPrediction())throw Error('目标期次已过或最新数据未同步');if(!validateCompound(ui.game,p))throw Error('复式结构、注数或成本校验失败');if(p.snapshot?.baseIssue!==getRows()[0]?.issue)throw Error('历史基准期号已改变，请重新生成');ui.compound=checkedCompound68(p,p.main.length+'+'+p.extra.length);const t=`${p.main.length}+${p.extra.length}`;if(el('compoundTemplate'))el('compoundTemplate').value=t;if(el('compoundMode'))el('compoundMode').value=p.mode;setPage('compound');renderCompound();};
const gameRule=()=>GAMES[ui.game];
function renderIssueBanner(){
 const node=el('issueContextPanel');if(!node||!ui.state)return;const c=currentIssue();
 if(!c.latest){node.className='issue-context issue-attention';node.textContent='当前没有已核验的历史开奖基准。请进入数据中心同步真实开奖数据，再生成号码。';return;}
 const h=ui.health?.games?.[ui.game];const behind=h?.latestIssue&&h.latestIssue>c.baseIssue;
 const ready=c.canRecommend&&!behind;if(!ready)el('basis51').open=true;
 node.className='issue-context '+(ready?'issue-ready':'issue-attention');
 if(c.message68){
  node.innerHTML='<strong>'+E(fmtBase(c))+'</strong><p class="issue-status">'+E(c.message68)+'</p><button type="button" data-issue-jump="home">查看工作台</button>';
  return;
 }
 node.innerHTML=`<div class="issue-grid"><div><span class="issue-tag">历史依据 · 已开奖</span><strong>${E(fmtBase(c))}</strong></div><div><span class="issue-tag">${c.canRecommend?'研究目标 · 待开奖（预计）':'历史目标 · 到期待核对'}</span><strong>${E(fmtTarget(c))}</strong></div></div><p class="issue-status">${E(statusText(c))}${c.source==='github-lock'?' · 本期研究员正式单式与公开记录使用同一组号码。':' · 当前仅按常规开奖日程推算，未找到与最新基准一致的公开锁定档案。'}${behind?` · ⚠ 后台已收录第${E(h.latestIssue)}期，本机历史落后，请同步。`:''}</p><div class="issue-actions"><button type="button" data-issue-jump="${ready?'insights':'data'}">${ready?'查看下一期即时研究':'先同步最新开奖'}</button><button type="button" data-issue-jump="research">查看 GitHub 提前锁定号码</button><button type="button" data-issue-jump="review">查看已开奖复盘</button></div>`;
}
function requireFreshPrediction(){const c=currentIssue(),h=ui.health?.games?.[ui.game];if(!c.canRecommend||(h?.latestIssue&&h.latestIssue>c.baseIssue)){notify(c.message68||'当前研究目标可能已开奖或本机数据过期，请先点右上角“同步”，再生成下一期号码。',true);return false;}return true;}

function notify(msg,error=false){const x=el('alert');x.textContent=msg;
 if(ui.page==='trend'&&!error&&msg.length>70){
  const fold=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='查看数据同步结果';fold.append(summary,msg);x.textContent='';x.append(fold);
 }x.className='alert'+(error?' error':'');clearTimeout(alertTimer);alertTimer=setTimeout(()=>x.classList.add('hidden'),7200)}
function persist(){persisting=persisting.then(()=>saveState(ui.state)).catch(e=>notify(e.message,true));return persisting}
const small=s=>`<span class="meta">${E(s)}</span>`;
const coloredBalls=(main,extra)=>`<div class="balls">${main.map(n=>`<span class="ball">${pad(n)}</span>`).join('')}${extra.map(n=>`<span class="ball extra">${pad(n)}</span>`).join('')}</div>`;
function syncLocation60(game,page){
 try{
  const url=new URL(location.href)
  url.searchParams.set('game',game)
  if(page==='home')url.searchParams.delete('page')
  else url.searchParams.set('page',page)
  if(page!==ui.page)url.hash=''
  history.replaceState(null,'',url.href)
 }catch{}
}
function setPage(p){
 if(!ui.state||!el(p)||!el(p).classList.contains('page'))return
 if(p!==ui.page)el('basis51').open=p!=='trend'||el('issueContextPanel').classList.contains('issue-attention')
 syncLocation60(ui.game,p)
 ui.page=p
 document.body.classList.toggle('onHome50',p==='home')
 if(el('menu50').open)el('menu50').close()
 if(p==='home')renderToday50()
 document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===p))
 for(const x of document.querySelectorAll('[data-page]')){
  x.classList.toggle('active',x.dataset.page===p)
  if(x.dataset.page===p)x.setAttribute('aria-current','page')
  else x.removeAttribute('aria-current')
 }
 if(['home','trend','review'].includes(p))el('more50').removeAttribute('aria-current')
 else el('more50').setAttribute('aria-current','page')
 window.scrollTo({top:0,behavior:'auto'})
 renderPage()
 if(p==='review'&&window.renderV17Review)window.renderV17Review()
}
function setGame(g){if(!GAMES[g]||!ui.state)return;el('archive50').open=false;
 syncLocation60(g,ui.page)
 if(g!==ui.game){
  if(!ui.busy){
   clearTimeout(syncNotice60)
   el('syncTop').lastChild.textContent='同步'
   el('syncTop').removeAttribute('aria-label')
  }
  el('alert').classList.add('hidden')
  for(const id of ['backtestResult','compoundBacktestResult','v15BacktestResult'])el(id).textContent=''
  el('historySearch').value=''
  ui.historyShown=Number(el('historyLimit').value)||30
 }
 ui.game=g;ui.compound=null;ui.generated=[];ui.researchCandidates=[];ui.researchSignature="";ui.autoPreview=false;ui.kill=null;ui.lastBacktest=null;ui.lastKill=null;el('killEval').textContent='';document.querySelectorAll('[data-game]').forEach(x=>x.classList.toggle('active',x.dataset.game===g));renderAll();if(window.renderV15Research)window.renderV15Research();if(window.renderV17Review)window.renderV17Review();if(window.renderV18Decision)window.renderV18Decision()}
function createCandidates(modes=['analyst','veteran','trend']){
 const rows=getRows(),record=currentIssue().record;
 return modes.map(mode=>{
  const plan=researcherPlan(rows,ui.game,mode,record,ui.publicLog?.records);
  const kill=record?.joint?.exclusions||plan.single.exclusions;
  return {...plan.single,source:plan.source,gold:plan.gold,stages:plan.stages,
   bans:{main:kill?.main.map(x=>x.number)||[],extra:kill?.extra.map(x=>x.number)||[]},
   killContext:kill?{method:kill.method,window:kill.window}:null};
 });
}
function ensureCandidates(){
 const rows=getRows();if(!currentIssue().canRecommend||(ui.health?.games?.[ui.game]?.latestIssue&&ui.health.games[ui.game].latestIssue>rows[0]?.issue)){ui.researchCandidates=[];ui.researchSignature='';ui.generated=[];return;}if(rows.length<30){ui.researchCandidates=[];ui.researchSignature='';return;}
 const size=Number(el('pickWindow').value)||60;
 const sample=rows,fingerprint=hash(JSON.stringify(sample.map(x=>[x.issue,x.date,x.main,x.extra])));
 const signature=`${ui.game}|${rows[0].issue}|${size}|${currentIssue().record?.id || 'preview'}|${fingerprint}`;
 if(ui.researchSignature!==signature){
  try{ui.researchCandidates=createCandidates();ui.researchSignature=signature}
  catch(e){ui.researchCandidates=[];notify('研究候选生成失败：'+e.message,true)}
 }
 const selected=ui.generated[0];
 // Manual single-strategy picks stay intact, but the dashboard always retains A/B/C independently.
 if(!selected || (ui.autoPreview && ui.generated.length!==ui.researchCandidates.length) || selected.snapshot.baseIssue!==rows[0].issue || (ui.autoPreview && (String(selected.main)!==String(ui.researchCandidates[0]?.main)||String(selected.extra)!==String(ui.researchCandidates[0]?.extra))) || (ui.autoPreview && selected.published!==ui.researchCandidates[0]?.published) || selected.snapshot.hash!==hash(JSON.stringify(rows.slice(0,selected.snapshot.window).map(x=>[x.issue,x.date,x.main,x.extra])))){
  ui.generated=ui.researchCandidates.map(p=>({...p,main:[...p.main],extra:[...p.extra]}));ui.autoPreview=true;
 }
}
function drawBallsSafe(main,extra){
 if(!Array.isArray(main)||!Array.isArray(extra)||main.some(n=>!Number.isInteger(n)||n<1||n>35)||extra.some(n=>!Number.isInteger(n)||n<1||n>16))return '<span class="sub">号码不合法</span>';
 return coloredBalls(main,extra);
}
function isPublicRecord(rec){
 if(!rec||!['ssq','dlt'].includes(rec.game)||!['pending','settled'].includes(rec.status)||!/^20\d{2}-\d{2}-\d{2}$/.test(rec.targetDate||''))return false;
 if(!Array.isArray(rec.picks)||rec.picks.length!==4||rec.picks.some(p=>!['analyst','veteran','trend','random'].includes(p.mode)))return false;
 const rule=GAMES[rec.game];return rec.picks.every(p=>p.main?.length===rule.mainCount&&p.extra?.length===rule.extraCount&&new Set(p.main).size===rule.mainCount&&new Set(p.extra).size===rule.extraCount&&p.main.every(n=>Number.isInteger(n)&&n>=1&&n<=rule.mainMax)&&p.extra.every(n=>Number.isInteger(n)&&n>=1&&n<=rule.extraMax));
}
let logRequest60=0,healthRequest60=0
async function loadPublicLog(){
 const request=++logRequest60
 try{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
  let response;try{response=await fetch('./research.json?fresh='+Date.now(),{cache:'no-store',signal:controller.signal})}finally{clearTimeout(timer)}
  if(!response.ok)throw Error('HTTP '+response.status);
  const obj=await response.json();if(obj?.schema!=='lottery-public-research-v1'||!Array.isArray(obj.records)||obj.records.length>10000)throw Error('公开记录格式异常');
  if(request!==logRequest60)return
  const pendingKey=log=>log?.records?.filter(r=>r.game===ui.game&&r.status==='pending')
   .map(r=>[r.id,r.policy,r.revisionKey,r.createdAt].join('/')).join('|')
  const previous=pendingKey(ui.publicLog)
  ui.publicLog={...obj,records:obj.records.filter(isPublicRecord)};
  if(previous!==pendingKey(ui.publicLog)){
   // Invalidate only transient output. Never touch a user's saved picks or drafts.
   ui.generated=[];ui.compound=null;ui.autoPreview=true;ui.researchSignature='';ui.researchCandidates=[]
  }
  ui.publicStatus=obj.generatedAt?'后台记录最近写入 '+new Date(obj.generatedAt).toLocaleString('zh-CN'):'公开记录已就绪，但尚未有定时采集提交';
 }catch(e){if(request!==logRequest60)return;ui.publicLog=null;ui.publicStatus='公开记录暂不可用：'+e.message+'。请检查 Actions 是否已安装并完成第一次运行。'}
 if(ui.state)renderAll();else renderPublicLog();renderIssueBanner();if(window.renderV18Decision)window.renderV18Decision();if(window.renderV17Review)window.renderV17Review();
}
async function loadHealth(){
 const request=++healthRequest60
 try{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000)
  let response;try{response=await fetch('./health.json?fresh='+Date.now(),{cache:'no-store',signal:controller.signal})}finally{clearTimeout(timer)}
  if(!response.ok)throw Error('HTTP '+response.status);
  const obj=await response.json();if(obj.schema!=='lottery-health-v1'||!Array.isArray(obj.alerts))throw Error('格式不正确');
  if(request!==healthRequest60)return;ui.health=obj;ui.healthStatus=obj.generatedAt?'已读取后台健康状态':'后台状态尚未实际生成';
 }catch(e){if(request!==healthRequest60)return;ui.health=null;ui.healthStatus='暂时不能读取后台 health.json：'+e.message;}
 renderHealth();if(ui.state){renderToday50();ensureCandidates();renderIssueBanner();const card=researchCardsHTML();el('homeCandidateList').innerHTML=card;for(const panel of document.querySelectorAll('[data-joint-panel]'))panel.innerHTML=card;}
 if(ui.state&&!currentIssue().canRecommend)renderPage();
 else if(ui.page==='trend'&&ui.state)mountTrend62(el('trend62'),ui.game,getRows(),ui.publicLog,ui.health);
 if(ui.page==='review'&&window.renderV17Review)window.renderV17Review();
}
function renderHealth(){
 const h=ui.health?.games?.[ui.game];
 let body='';
 const syncAt=h&&clock60(h.lastCheckAt||ui.health?.generatedAt)
 const remoteLate=remoteLate60(h)
 if(h){body=`<div class="item ${!remoteLate&&h.freshness?.startsWith('最新')?'health-good':'health-warn'}"><strong>${E(ui.healthStatus)} · ${E(GAMES[ui.game].name)}</strong><p class="small">最近收录 ${E(h.latestIssue||'—')}（${E(h.latestDate||'—')}），常规日程预期截至 ${E(h.expectedBySchedule||'—')}。</p><p class="small">① 数据时效：${E(remoteLate?'上次检查后，按常规日程已有新一期待核对':h.freshness||'未知')} · ② 本期开奖独立核验：${E(h.sourceVerification||'未知')}（累计核验${Number(h.independentlyVerified)||0}条）</p><p class="small">③ 预测核对：${E(h.settlement||'尚无')}。</p>${h.firstObservedAt?`<p class="small">本系统首次收录当前期次：${E(new Date(h.firstObservedAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'}))}（非开奖公告发布时间）。</p>`:''}${Number.isFinite(h.delayDays)&&h.delayDays>0?`<p class="small">按常规日程相差约 ${h.delayDays} 天；可能停开或采集滞后，需核对日程。</p>`:''}${h.officialError?`<p class="small">官方接口本轮不可用：${E(h.officialError)}</p>`:''}</div>`;}
 else body=`<div class="item health-warn">${E(ui.healthStatus)}；如仍是初始状态，请检查 GitHub Actions 是否已经运行。</div>`;
 if(ui.health?.alerts?.length)body+='<div class="item health-warn"><strong>当前数据质量提醒</strong><p class="small">'+ui.health.alerts.filter(v=>typeof v==='string').slice(0,8).map(E).join('；')+'</p></div>';
 if(syncAt)body='<p class="small">后台上次检查（北京时间） '+E(syncAt)+'</p>'+body
 for(const id of ['healthData','healthResearch'])if(el(id))el(id).innerHTML=body;
}
function renderPublicLog(){
 const records=(ui.publicLog?.records||[]).filter(r=>r.game===ui.game).sort((a,b)=>String(b.targetDate).localeCompare(String(a.targetDate)));
 const finished=records.filter(r=>r.status==='settled'),pending=records.filter(r=>r.status==='pending');
 const status=ui.publicStatus+`；${GAMES[ui.game].name} 已核对${finished.length}期、待核对${pending.length}期`;
 if(el('publicResearchStatus'))el('publicResearchStatus').textContent=status;
 if(el('publicDataStatus'))el('publicDataStatus').textContent=status;
 if(el('homeAutomation'))el('homeAutomation').textContent='GitHub 自动研究档案：'+status;
 if(el('publicLeaderboard')){
   if(!finished.length)el('publicLeaderboard').innerHTML='<div class="item"><strong>长期战绩尚未形成</strong><p class="small">没有已经开奖的真实提前记录，暂时不显示虚构命中率。历史模拟回测请在下方独立查看。</p></div>';
   else{
    const labels={analyst:'A 数据',veteran:'B 经验',trend:'C 走势',random:'随机基准'};
    const calc=mode=>{const v=finished.map(r=>r.outcome?.[mode]).filter(x=>x&&Number.isInteger(x.main)&&Number.isInteger(x.extra));return {n:v.length,m:v.length?v.reduce((a,b)=>a+b.main,0)/v.length:0,e:v.length?v.reduce((a,b)=>a+b.extra,0)/v.length:0};};
    const base=calc('random');
    el('publicLeaderboard').innerHTML='<div class="item"><strong>提前记录长期战绩（仅已核对的真实期次）</strong><div class="public-research-grid">'+['analyst','veteran','trend','random'].map(mode=>{const v=calc(mode);return `<div class="public-pick"><strong>${E(labels[mode])}</strong><p class="small">样本 ${v.n} 期 · 主区均中 ${v.m.toFixed(2)} · 后区均中 ${v.e.toFixed(2)}</p>${mode!=='random'?`<p class="public-meta">相对随机平均命中差 ${(v.m+v.e-base.m-base.e).toFixed(2)} /期（描述性，不代表统计优势）</p>`:''}</div>`}).join('')+'</div><p class="footnote">不能将命中差直接解释为中奖概率改善，样本有限时存在大幅随机波动。</p></div>';
   }
 }
 if(!el('publicResearchList'))return;
 if(!finished.length){el('publicResearchList').innerHTML='<div class="item">尚无已开奖的公开记录。待开奖只看首页锁定原单。</div>';return}
 const labels={analyst:'A 数据研究员',veteran:'B 经验老彩民',trend:'C 走势图研究员',random:'随机基准'};
 el('publicResearchList').innerHTML=finished.slice(0,12).map(rec=>`<article class="public-record"><h4>目标第 ${E(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate)||'待确认')} 期（${E(rec.targetDate)}）· ${E(rec.status==='settled'?'已开奖核对':recordStage(rec)==='overdue'?'目标日期已过·待数据补核':'当前方案·待开奖')}</h4><p class="public-meta">依据：已开奖第 ${E(rec.baseIssue)} 期；自动记录时间 ${E(rec.createdAt)}；策略版本 ${E(rec.policy)}。仅作研究对照，Git 提交历史可供核查但并非第三方不可篡改认证。</p>${rec.joint?jointCard(rec,ui.state?.draws?.[rec.game]||[])+'<h4>同期独立研究对照</h4>':''}<div class="public-research-grid">${rec.picks.map(p=>`<div class="public-pick"><strong>${E(labels[p.mode]||p.mode)}</strong>${drawBallsSafe(p.main,p.extra)}${rec.stagesByMode?.[p.mode]?`<details><summary>查看正式选号过程</summary>${rec.stagesByMode[p.mode].map((stage,i)=>`<p>${['候选池','预算内复式','最终单式'][i]}</p>${drawBallsSafe(stage.main,stage.extra)}`).join('')}</details>`:''}${Array.isArray(p.explanations)&&p.explanations.length?`<details><summary>查看这注提前记录的逐球依据</summary><p class="public-meta">${E(p.summary||'当时选球评分记录')}</p>${p.explanations.slice(0,12).map(v=>`<p class="small">${E(v.kind)} ${pad(v.number)}：${E(v.reason)}</p>`).join('')}</details>`:''}${rec.status==='settled'&&rec.outcome?.[p.mode]?`<p class="public-meta">主区命中 ${Number(rec.outcome[p.mode].main)||0} / 后区命中 ${Number(rec.outcome[p.mode].extra)||0}</p>`:''}</div>`).join('')}</div>${Array.isArray(rec.compoundPicks)&&rec.compoundPicks.length?`<details><summary>查看同期三位研究员复式</summary><div class="public-research-grid">${rec.compoundPicks.map(cp=>`<div class="public-pick"><strong>${E(scoreLabel[cp.mode]||cp.mode)} · ${Number(cp.bets)||'—'}注</strong>${drawBallsSafe(cp.main,cp.extra)}<p class="public-meta">基本金额 ${Number(cp.cost)||0}元 · 重号${Number(cp.pattern?.repeat)||0} · 连号对${Number(cp.pattern?.adjacent)||0}</p>${rec.compoundOutcome?.[cp.mode]?`<p class="public-meta">已核对：主区覆盖${Number(rec.compoundOutcome[cp.mode].mainHits)||0}、后区覆盖${Number(rec.compoundOutcome[cp.mode].extraHits)||0}</p>`:''}</div>`).join('')}</div></details>`:''}${rec.status==='settled'&&rec.actual?`<p class="public-meta">实际开奖 ${E(rec.actual.issue)}：${E((Array.isArray(rec.actual.main)?rec.actual.main:[]).filter(Number.isInteger).map(n=>pad(n)).join(' '))} + ${E((Array.isArray(rec.actual.extra)?rec.actual.extra:[]).filter(Number.isInteger).map(n=>pad(n)).join(' '))}（${E(rec.actual.verification||'单源待核验')}）</p>`:''}</article>`).join('');
}
function researchCardsHTML(){
 const c=currentIssue();
 const path='./selection.html?game='+ui.game;
 el('flowHistory').href=path;
 if(c.message68)return '<p>'+E(c.message68)+'</p><a href="'+path+'">查看往期选号过程</a>';
 if(!c.record&&c.canRecommend&&getRows().length>=60&&(!ui.health?.games?.[ui.game]?.latestIssue||ui.health.games[ui.game].latestIssue<=c.baseIssue))return '<p>等待本期公开锁定。<a href="./five.html?game='+ui.game+'">查看五层统计与逐期回测 ›</a></p>';
 return c.canRecommend&&(!ui.health?.games?.[ui.game]?.latestIssue||ui.health.games[ui.game].latestIssue<=c.baseIssue)?jointCard(c.record,getRows(),c.record?stageFlow(c.record,{rows:getRows()}):''):'<p>请同步最新开奖，核对目标期后显示本期记录。</p><a href="'+path+'">查看往期选号过程</a>';
}
function gameBar50(){
 const g=ui.game;
 for(const b of document.querySelectorAll('[data-game]')){
  const selected=b.dataset.game===g;
  b.setAttribute('aria-pressed',String(selected));b.classList.toggle('active',selected)
 }
 for(const id of ['compoundTemplate','v18ShapeTemplate']){
  const template=el(id)
  if(template.dataset.game60===g)continue
  template.innerHTML=COMPOUND_TYPES[g].map(type=>{
   const [m,e]=type.split('+').map(Number)
   return '<option value="'+type+'">'+type+' · '+exactCoverage(g,m,e).cost+' 元</option>'
  }).join('')
  template.value=COMPOUND_TYPES[g][0]
  template.dataset.game60=g
 }
 el('case59').hidden=g!=='ssq'
 el('lab60').href=el('compareMenu60').href='./compare60.html?game='+g
 el('auditMenu60').href='./audit58.html?game='+g+'#review'
 el('cost60').textContent=g==='ssq'?'双色球 · 59 注 · 118 元':'大乐透 · 66 注 · 132 元'
 el('lab60').setAttribute('aria-label',el('cost60').textContent+'，比较缩水、补位与号码组合的同注命中')
 
 if(el('lab58'))el('lab58').href='./audit58.html?game='+g+'#review';
 if(el('lab57'))el('lab57').href='./audit57.html?game='+g+'#review';
 if(el('lab55'))el('lab55').href='./recent55.html?game='+g;
 el('lab54').href='./retention.html?game='+g+'#new54';
 el('lab53').href='./study53.html?game='+g;
 el('loss51').href='./retention.html?game='+g;
 el('fiveGo50').href='./five.html?game='+g
}
function clock60(t){
 const ms=Date.parse(t)
 return Number.isFinite(ms)?new Date(ms+8*3600000).toISOString().slice(5,16).replace('T',' '):''
}
function remoteLate60(h){
 if(!h?.latestIssue||!h.latestDate)return false
 return issueContext(ui.game,[{issue:h.latestIssue,date:h.latestDate}],null).stage==='overdue'
}
function homeStatus60(c){
 const node=el('homeStatus60'),g=ui.game,h=ui.health?.games?.[g]
 const period=n=>g==='dlt'&&/^20\d{5}$/.test(n)?n.slice(2):n
 const behind=h?.latestIssue&&c.baseIssue&&h.latestIssue>c.baseIssue
 const remoteBehind=h?.latestIssue&&c.baseIssue&&h.latestIssue<c.baseIssue
 const warn=behind||remoteBehind||!c.canRecommend
 const text=c.latest?'收录至 '+period(c.baseIssue)+' 期 · '+c.latest.date.slice(5):'尚无开奖记录'
 const check=c.latest?.verification==='cross-checked'?'已交叉核验':'待独立核验'
 const stamp=clock60(h?.lastCheckAt||ui.health?.generatedAt)
 const stampNote=stamp?'后台检查 '+stamp+'（北京时间）。':''
 node.dataset.state=warn?'wait':'ready'
 const action='<button type="button" data-status60>数据中心</button>'
 let note=''
 if(!c.latest)note=ui.busy?'正在同步开奖…':'点右上角同步，或在数据中心导入历史开奖。'
 else if(behind)note='后台已至 '+period(h.latestIssue)+' 期，请同步本机。'
 else if(c.message68)note=c.message68;
 else if(!c.canRecommend)note=(c.targetDate?c.targetDate.slice(5)+' 目标已到期，':'')+'等待新开奖核对。同步后仍未更新，可在数据中心查进度。'
 else if(remoteBehind)note='本机记录领先后台。后台收录至 '+period(h.latestIssue)+' 期，公开复盘可能尚未更新。'
 node.innerHTML='<strong>'+E(text)+'</strong>'+(warn?action:'<small>'+E(check)+'</small>')+
  (note?'<span>'+E(note)+' '+E(stampNote)+'</span>':'')
}
let lastBoard50='',key50=null;
function renderToday50(){
 if(!ui.state)return;
 const slot=el('focus61'),g=ui.game;
 try{
  const rows=getRows(), c=issueContext(g,rows,ui.publicLog), status=ui.health?.games?.[g]?.latestIssue;
  if(key50&&key50.g===g&&key50.rows===rows&&key50.log===ui.publicLog&&key50.allow===c.canRecommend&&key50.status===status&&key50.base===c.baseIssue&&key50.stage===c.stage){
   homeStatus60(currentIssue());return;
  }
  const v=board50(g,rows,ui.publicLog,ui.health);
  const markup=render61(v,rows,c.record);
  const verifiedId=!v.pause&&v.lock&&markup.includes('data-ready50="locked"')?v.ref:null;
  key50={g,rows,log:ui.publicLog,allow:c.canRecommend,status,base:c.baseIssue,stage:c.stage,verifiedId};
  homeStatus60(currentIssue());
  const note58=el('state58');
  if(note58)note58.textContent=!v.pause&&v.lock?'原单 '+v.lock.tickets+' 注 · '+v.lock.unique+' 种 · '+(v.lock.tickets>v.lock.unique?'核对 '+(v.lock.tickets-v.lock.unique)+' 注重复':'逐层查漏号'):'回算与提前留档分开核对';
  if(markup!==lastBoard50){if(el('number61')?.open)el('number61').close();slot.innerHTML=markup;lastBoard50=markup}
 }catch(e){if(el('number61')?.open)el('number61').close();if(el('state58'))el('state58').textContent='查看历史回算';slot.textContent='等待核对原档，请先同步最新开奖。';lastBoard50='';key50=null}
}
function renderAll(){gameBar50();renderHealth();renderToday50();const nav48=el('nav48');if(nav48)nav48.href='./five.html?game='+ui.game;const nav47=el('combo47Nav');if(nav47)nav47.href='./combo47.html?game='+ui.game;for(const id of ['signalsNav','signalsTrend'])el(id).href='./signals.html?game='+ui.game;ensureCandidates();for(const n of document.querySelectorAll('[data-joint-panel]'))n.innerHTML=researchCardsHTML();const rows=getRows(),r=gameRule(),meta=ui.state.meta.provenance?.[ui.game]||{},records=ui.state.records.filter(x=>x.game===ui.game);el('topCount').textContent=rows.length+' 期';el('latestIssue').textContent=rows[0]?`最近已开奖 ${rows[0].issue}`:'未同步开奖';el('metricCount').textContent=rows.length.toLocaleString('zh-CN');el('metricIssue').textContent=rows[0]?.issue||'—';el('metricDate').textContent=rows[0]?.date||'等待数据';el('metricQuality').textContent=rows.length?(rows[0].verification==='cross-checked'?'已交叉核验':'单源/待核验'):'暂无数据';el('metricQualityExplain').textContent=(rows.filter(x=>x.verification==='cross-checked').length)+'期标记双源核验';el('metricRecords').textContent=records.length;
 el('latestInfo').textContent=rows[0]?`${rows[0].issue} 期 · ${rows[0].date}`:'请进入数据中心同步';el('latestBalls').innerHTML=rows[0]?coloredBalls(rows[0].main,rows[0].extra):'<span class="sub">尚无号码，不展示模拟开奖</span>';el('latestVerify').textContent=rows[0]?.verification==='cross-checked'?'双源核验':rows[0]?'非独立双源':'未取得数据';
 renderIssueBanner();el('homeCandidateList').innerHTML=researchCardsHTML();el('freshnessStatus').textContent=rows.length&&meta.stale?'⚠ 最近记录可能滞后，请到数据中心核验官方开奖':rows.length?'依据已收录真实数据生成':'请先同步历史开奖记录';
 const done=records.map(rec=>({rec,draw:nextDraw(ui.state.draws[rec.game],rec.baseIssue)}));const matched=done.filter(x=>x.draw).length;el('homeResearch').innerHTML=`<p><strong>下一目标：${E(fmtTarget(currentIssue()))}</strong>。以下本机锁定与 GitHub 公开提前研究档案彼此独立。</p><p><strong>${records.length}</strong> 份本机研究快照，<strong>${matched}</strong> 份已可核对下一期开奖。</p><p class="sub">本机时间锁定不可作第三方防篡改证明；历史模拟战绩不会混进实盘成绩。</p>`;
 el('boardMainLabel').textContent=r.mainName+'（选'+r.mainCount+'个）';el('boardExtraLabel').textContent=r.extraName+'（选'+r.extraCount+'个）';el('storeLabel').textContent=storageName();el('storageNotice').textContent=`当前持久化方式：${storageName()}。请定期导出完整备份。更新网页前先备份；清除 Safari 网站数据可能丢失本机研究档案。`;
 renderPublicLog();el('syncSummary').textContent=ui.state.meta.status||'尚未同步';el('versionInfo').textContent=`工作台 V18.75，开奖前按当前规则生成，已开奖记录保持原样 / 走势连线与整注核验 / ${storageName()}；前端同步为打开网页后尝试。`;renderPage();}
function renderPatternStats(){
 const rows=getRows();if(!el('patternStats'))return;
 if(rows.length<31){el('patternStats').textContent='至少需要31期才能比较重号和连号';return}
 const h=historicPatterns(rows,ui.game,Number(el('trendWindow').value)||60);
 const pct=n=>h.sample?((n/h.sample)*100).toFixed(1)+'%':'—';
 const recent=h.records[0];
 const blocks=[{label:'与上期重号',mean:h.meanRepeat,latest:recent.repeat,counts:h.repeatDistribution},{label:'同一期连号对',mean:h.meanAdjacent,latest:recent.adjacent,counts:h.adjacentDistribution}];
 el('patternStats').innerHTML=blocks.map(x=>`<div class="item"><strong>${E(x.label)}</strong><p class="small">最近一期：${x.latest} 个；观察窗口平均 ${x.mean.toFixed(2)}，有效样本 ${h.sample} 期。</p>${Object.entries(x.counts).map(([k,v])=>`<div class="small">${k} 个：${v}期 / ${pct(v)}<progress class="meter51" max="${h.sample}" value="${v}"></progress></div>`).join('')}</div>`).join('');
}
function compound60(rows,g,base,type){
 const selected=selectCompound(rows,g,base,type)
 if(!validateCompound(g,selected)||selected.main.length+'+'+selected.extra.length!==type)throw Error('所选结构与实际号码或金额不一致，暂停展示')
 const {main,extra}=selected,draw=rows[0]
 const changed=base.main.length!==main.length||base.extra.length!==extra.length
 const origin=changed?'按所选结构转换的本机试算，保留原锁单':base.origin||'原结构候选'
 const explain=[]
 for(const kind of ['main','extra'])for(const number of selected[kind]){
  if((base.exclusions?.[kind]||[]).some(t=>t.number===number))throw Error('候选中含已排除的号码，暂停展示')
  const known=selected.explain?.find(e=>e.number===number&&e.kind===kind)
  if(known){explain.push(known);continue}
  const sample=rows.slice(0,120),r=GAMES[g]
  const fromSingle=kind==='extra'&&base.singleExtra?.includes(number)
  const reason=fromSingle?'沿用研究员单式的副区号码。':kind==='extra'&&!base.extra.includes(number)?'按结构补入副区，按近 30 期频次排序，已排除本组重复号码。':'沿用原候选池号码。'
  const recent=rows.findIndex(t=>t[kind].includes(number))
  explain.push({kind,number,observed:sample.filter(t=>t[kind].includes(number)).length,expected:(sample.length*r[kind+'Count']/r[kind+'Max']).toFixed(1),miss:recent<0?rows.length:recent,reason})
 }
 return {...selected,explain,origin,additionalCost:g==='dlt'?3*selected.bets:null,
  pattern:{repeat:main.filter(n=>draw.main.includes(n)).length,adjacent:main.filter((n,i)=>i>0&&main[i-1]+1===n).length},
  snapshot:{...selected.snapshot,mainCount:main.length,extraCount:extra.length}}
}
function replayCompound60(rows,g,mode,type,windowSize){
 const test=Math.min(20,rows.length-300)
 if(test<5)throw Error('回放需要 300 期训练资料及至少 5 期后续记录')
 const [m,e]=type.split('+').map(Number),r=GAMES[g],items=[]
 const cost=exactCoverage(g,m,e)
 for(let i=test-1;i>=0;i--){
  const past=rows.slice(i+1,i+301),draw=rows[i]
  if(past[0].issue>=draw.issue)throw Error('开奖顺序异常，暂停回放')
  const base=makeCompoundV15(past,g,mode,{window:windowSize})
  const t=compound60(past,g,base,type)
  items.push({issue:draw.issue,main:hit(t.main,draw.main),extra:hit(t.extra,draw.extra),bets:t.bets})
 }
 const avg=k=>items.reduce((a,b)=>a+b[k],0)/items.length
 return {mode,periods:items.length,items,averages:{main:avg('main'),extra:avg('extra')},
  randomExpected:{main:m*r.mainCount/r.mainMax,extra:e*r.extraCount/r.extraMax},cost:cost.cost,
  disclaimer:'按 V15 方法和所选结构回放。每期只用此前 300 期中的数据，仅比较这组复式，不含三张单式。'}
}
// Check the actual converted template. Historical replay uses compound60 unchanged.
function checkedCompound68(base,type){
 const p=compound60(getRows(),ui.game,base,type);
 const check=audit68(ui.game,getRows()[0],p);
 if(check.hold)throw Error(check.reasons.join(' ')+' 本次试算已暂停。');
 return p;
}
function generateCompound(){
 if(!requireFreshPrediction())return;
 if(getRows().length<30){notify('历史数据不足30期，请先同步',true);return}
 try{
  const mode=el('compoundMode').value,windowSize=Number(el('compoundWindow').value)||60;
  const base=mode==='random'?makeCompoundV15(getRows(),ui.game,mode,{window:windowSize}):researcherPlan(getRows(),ui.game,mode,currentIssue().record).compound;
  if(!base)throw Error('该期公开档案只保存了单式。');
  const type=el('compoundTemplate').value;ui.compound=checkedCompound68(base,type);renderCompound();
  notify(`${GAMES[ui.game].name} 已生成${type}复式 ${ui.compound.bets}注／${ui.compound.cost}元；只展示这一组`);
 }catch(e){ui.compound=null;renderCompound();notify('复式生成失败：'+e.message,true)}
}
function compoundLine(p){return `目标${fmtTarget(currentIssue())}；历史依据第${p.snapshot.baseIssue}期 · ${GAMES[p.game].name} ${p.main.length}+${p.extra.length}复式 · ${scoreLabel[p.mode]} · ${numsText(p.main)} + ${numsText(p.extra)} · ${p.bets}注/${p.cost}元基本投注 · 本机即时研究，未自动公开锁定`}
function saveCompound(){
 if(!requireFreshPrediction())return;
 const x=ui.compound;if(!x){notify('请先生成一注复式号码',true);return}
 if(!validateCompound(ui.game,x)||x.snapshot.baseIssue!==getRows()[0]?.issue){notify('期次或复式结构已经变化，请重新生成',true);return}
 const t=safeCompound({game:x.game,main:x.main,extra:x.extra,created:new Date().toISOString(),startIssue:x.snapshot.baseIssue,targetDate:currentIssue().targetDate,mode:x.mode,policy:x.snapshot.policy,note:`${x.main.length}+${x.extra.length} · ${scoreLabel[x.mode]} · 目标${fmtTarget(currentIssue())}`},ui.game);
 if(!t){notify('复式格式校验失败',true);return}
 ui.state.compounds[ui.game].unshift(t);ui.state.compounds[ui.game]=ui.state.compounds[ui.game].slice(0,100);
 persist();renderCompound();notify('已保存本机复式守号，请定期导出备份');
}
function renderCompound(){
 const types=COMPOUND_TYPES[ui.game],type=el('compoundTemplate').value;
 if(!types.includes(type))el('compoundTemplate').value=types[0];
 const wanted=el('compoundTemplate').value,[m,e]=wanted.split('+').map(Number),expected=exactCoverage(ui.game,m,e);
 el('compoundPageSub').textContent=`${GAMES[ui.game].name}：可切换 ${types.join(' / ')}。所选结构为${expected.bets}注，每注2元，基本投注${expected.cost}元；只展示一组，不自动购票。`;
 el('compoundCostHint').textContent=`当前选择 ${wanted}：${expected.bets}注 × 2元 = ${expected.cost}元（大乐透不含追加）。`;
 if(ui.compound&&(ui.compound.snapshot?.baseIssue!==getRows()[0]?.issue||!currentIssue().canRecommend)){
  ui.compound=null;notify(currentIssue().message68||'上一期复式已结束研究，最新数据需要重新选号',true);
 }
 const x=ui.compound;
 if(x){const pat=historicPatterns(getRows(),ui.game,x.snapshot.window||120),typeNow=`${x.main.length}+${x.extra.length}`;
 const examples=(x.explain||[]).map(item=>`<div class="explain-item"><strong>${item.kind==='main'?GAMES[ui.game].mainName:GAMES[ui.game].extraName} ${pad(item.number)}</strong><p>近期出现${E(item.observed??'—')}次 / 均匀随机期望${E(item.expected??'—')}次，遗漏${E(item.miss??'—')}期。</p><p>${E(item.reason)}</p></div>`).join('');
 el('compoundResult').innerHTML=`<div class="compound-result"><div class="row wrap"><h3>${E(scoreLabel[x.mode])} · ${typeNow}复式候选</h3><span class="tag">目标${E(fmtTarget(currentIssue()))} · 基准${E(x.snapshot.baseIssue)}期</span></div>${coloredBalls(x.main,x.extra)}<div class="row wrap"><span class="compound-pill">重号 ${x.pattern.repeat}个</span><span class="compound-pill">连号对 ${x.pattern.adjacent}组</span><span class="compound-pill">组合展开 ${x.bets}注</span><span class="compound-pill">基本投注 ${x.cost}元</span></div><p class="small">最近${pat.sample}期单式历史均值：重号${pat.meanRepeat.toFixed(2)}个、连号对${pat.meanAdjacent.toFixed(2)}组；复式选球更多，不能直接比较。</p><p class="small">${E(x.origin||'研究员候选')}；本次仅一组，本机保存不等于购票或GitHub公开锁定。</p><details><summary>展开${x.main.length+x.extra.length}个球的选择依据</summary><div class="explain-list">${examples}</div></details><p class="footnote">策略版本${E(x.snapshot.policy)} · 历史指纹${E(x.snapshot.hash)}。候选结构可在上方切换，切换后必须重新生成，不会偷偷沿用旧号码。</p></div>`;
 }else if(currentIssue().message68)el('compoundResult').textContent=currentIssue().message68;
 else el('compoundResult').innerHTML='<p class="sub">请先选择研究员和复式结构，再点击“生成一组复式候选”。</p>';
 const records=(ui.state?.compounds?.[ui.game]||[]).slice(0,30);
 el('compoundSaved').innerHTML=records.length?records.map(t=>{
  const tt=`${t.main.length}+${t.extra.length}`,bx=exactCoverage(ui.game,t.main.length,t.extra.length);
  const later=nextDraw(getRows(),t.startIssue),review=later?compoundHit(t,later):null;
  return `<div class="item"><div class="row wrap"><strong>${E(t.note)}</strong><span class="tag">${E(t.startIssue)}起；${tt}</span></div>${coloredBalls(t.main,t.extra)}<p class="small">${tt}复式 ${bx.bets}注 / ${bx.cost}元 · 保存于${E(t.created.slice(0,10))}${t.targetDate?' · 原目标'+E(t.targetDate):''}</p>${review?`<p class="small">首次后续开奖 第${E(later.issue)}期 · 覆盖实际开奖号码：主区${review.mainHits}个、后区${review.extraHits}个；展开组合${review.total}注。</p><details><summary>展开后各类单式命中分布（不等于实际奖金）</summary><p class="small">${review.distributions.map(z=>`${z.main}+${z.extra}：${z.tickets}注`).join('；')}</p></details>`:'<p class="small">等待真实目标期开奖；记录不会跨期改写。</p>'}<button data-remove-compound="${E(t.id)}">删除这条本机方案</button></div>`;
 }).join(''):'<p class="sub">尚未保存复式方案；生成并核对后可保存到本机。</p>';
}

function renderPage(){if(ui.lastKill&&ui.lastKill.items.at(-1)?.issue!==getRows()[0]?.issue)ui.lastKill=null;if(ui.page==='coverage')window.renderCoverage68?.();if(ui.page==='trend')renderTrend();if(ui.page==='pick'){renderPicks();renderBoard();renderTickets()}if(ui.page==='compound'){renderCompound()}if(ui.page==='kill'){renderKill()}if(ui.page==='research'){renderResearch()}if(ui.page==='history'){renderHistory()}if(ui.page==='data'){renderQuality()}if(ui.page==='insights'&&window.renderV15Research)window.renderV15Research();if(ui.page==='shape'&&window.renderV17Shape)window.renderV17Shape();if(ui.page==='decision'&&window.renderV18Decision)window.renderV18Decision()}
function renderQuality(){const g=ui.game,rows=getRows(),p=ui.state.meta.provenance[g]||{},a=auditIssues(rows),qc=ui.state.meta.quarantine.filter(x=>x.game===g),verified=rows.filter(x=>x.verification==='cross-checked').length;el('qualityGrid').innerHTML=`<div class="item"><div class="row"><strong>${E(GAMES[g].name)} · ${rows.length} 期</strong><span class="tag">双源已核验 ${verified} 期</span></div><p class="small">最新期号：${E(rows[0]?.issue||'—')}，来源：${E(p.source||'旧版本机数据 / 手动导入')}</p><p class="small">校验说明：${E(p.verification||'尚未标注独立验证')}。上次同步：${E(ui.state.meta.lastSync||'无')}</p><p class="small">疑似断号：${a.suspectedGaps} 处（节假日及停开不等同缺失）；冲突隔离：${qc.length} 条。</p>${qc.length?'<details><summary>查看冲突记录</summary><p class="small">'+qc.slice(-15).map(x=>E(x.issue+' '+x.reason)).join('；')+'</p></details>':''}</div><div class="item"><h4>数据来源纪律</h4><p class="small">① 静态 JSON 快照优先；② 缺少快照时尝试第三方历史库的 CDN 和 raw 两条网络线路（同一来源，不构成双源）；③ 独立官方结果核验由自动采集工作流负责。任何数据冲突都保留旧记录并隔离，不静默覆盖。</p></div>`}
function syncOutcome60(c,h,received){
 if(!received)return 'offline'
 if(!c.canRecommend||h?.latestIssue>c.baseIssue)return 'wait'
 return 'ready'
}
let syncNotice60=null
async function performSync(){
 if(ui.busy)return;
 ui.busy=true;['syncData','syncTop'].forEach(id=>el(id).disabled=true);
 el('syncTop').setAttribute('aria-busy','true');
 clearTimeout(syncNotice60)
 const syncLabel=el('syncTop').lastChild
 syncLabel.textContent='同步中'
 el('syncTop').removeAttribute('aria-label')
 try{
  try{
   const fast=await syncLocalHistoryFirst(ui.state,14000);
   await persist();renderAll();
   el('syncTop').setAttribute('title','网站历史已读取，正在核对其他来源');
  }catch(e){
   el('syncSummary').textContent='本网站历史文件暂未读取成功（'+e.message+'），继续尝试其他数据源。';
  }
  const oldByGame=Object.fromEntries(gameNames.map(g=>[g,ui.state.draws[g]?.[0]?.issue])),res=await syncData(ui.state);
  await persist();
  if(res.reports.length){
   if(oldByGame[ui.game]!==getRows()[0]?.issue){ui.generated=[];ui.compound=null;}
   const c=currentIssue(),g=ui.game,report=res.reports.find(v=>v.startsWith(GAMES[g].name))
   const badge=syncOutcome60(c,ui.health?.games?.[g],res.remoteGames?.[g])
   if(badge==='ready'&&ui.page==='home'){
    el('syncTop').setAttribute('aria-label','已读取第 '+c.baseIssue+' 期开奖，点击刷新')
    syncLabel.textContent='已读取'
    syncNotice60=setTimeout(()=>{syncLabel.textContent='同步';el('syncTop').removeAttribute('aria-label')},2600)
   }else if(badge==='offline')notify(GAMES[g].name+'远程数据未读到，已保留本机已有历史。',true)
   else if(badge==='wait')notify(c.message68||GAMES[g].name+'已读取数据，新开奖仍待核对。可在数据中心检查收录期次。',true)
   else notify(report||GAMES[g].name+'已完成同步')
  }else notify('未取得新数据，仍可查看已经加载的历史；请检查数据中心。',true);
  renderAll();loadPublicLog();loadHealth();
 }catch(e){
  notify('同步未完成：'+e.message+'。已加载的数据不会被清空。',true);
  if(ui.state)try{renderAll()}catch{}
 }finally{ui.busy=false;if(syncLabel.textContent==='同步中')syncLabel.textContent='同步';if(ui.state)homeStatus60(currentIssue());el('syncTop').removeAttribute('aria-busy');el('syncTop').removeAttribute('title');['syncData','syncTop'].forEach(id=>el(id).disabled=false)}
}
const selectedWindow=()=>Number(el('pickWindow').value)||60;
function buildPicks(modes=['analyst','veteran','trend']){if(!requireFreshPrediction())return;const rows=getRows();if(rows.length<30){setPage('data');notify('历史数据不足30期，请先同步',true);return}
 try{ui.generated=createCandidates(modes);ui.autoPreview=false;setPage('pick');renderPicks();notify(`目标${fmtTarget(currentIssue())}，依据第${rows[0].issue}期；已显示${modes.length}注${ui.generated.every(p=>p.published)?"公开留档":"本机候选"}`)}catch(e){notify(e.message,true)}}
function renderPicks(){const rows=getRows(),c=currentIssue();
 if(c.message68){
  el('pickResults').textContent=c.message68;el('pickLockStatus').textContent='自动方案暂停';
  el('researchCompare').textContent='';return;
 }
 if(!ui.generated.length){el('pickResults').innerHTML='<div class="panel"><p class="sub">'+(!currentIssue().canRecommend?'⚠ 目标开奖时间已过或数据尚未同步：先更新历史开奖，禁止把旧号码误认为下一期。':'尚未选号。可以生成 A+B+C 三组，也可以单独点击“只按走势图生成一注”。')+'</p></div>';el('pickLockStatus').textContent='尚未生成研究候选';return}
 el('pickResults').innerHTML=ui.generated.map((p,i)=>{const q=p.snapshot,ex=p.explain,ident=p.mode==='trend'?'trend':'';return `<article class="result-card ${ident}"><div class="result-head"><h3>${E(scoreLabel[p.mode])}</h3><span class="tag">目标${E(fmtTarget(currentIssue()))} / 基准${E(q.baseIssue)}期 / ${q.window}期窗口</span></div>${coloredBalls(p.main,p.extra)}<p>${E(p.summ.text)}</p><div class="inline-actions"><button data-copy-pick="${i}">复制这注</button><button data-save-pick="${i}">保存守号</button><button data-download-pick="${i}">导出 CSV</button></div><details><summary>为什么选择这些号码？逐球量化解释</summary><div class="explain-list">${ex.map(x=>`<div class="explain-item"><strong>${x.kind==='main'?E(GAMES[ui.game].mainName):E(GAMES[ui.game].extraName)} ${pad(x.number)}</strong><div>历史出现 ${x.observed??'—'} / 理论期望 ${x.expected??'—'}</div><div>当前遗漏 ${x.lowerBound?'至少':''}${x.miss} 期；近窗 ${x.recent??'—'} / 前窗 ${x.previous??'—'}</div><div>${E(x.reason)}</div></div>`).join('')}</div><p class="footnote">这是算法评分解释，不等于该号码的真实概率大于其他号码。指纹：${E(q.hash)} · 策略 ${E(q.policy)}。杀号排除 ${p.bans.main.length}+${p.bans.extra.length} 个${p.killContext?`（${E(p.killContext.method??'原档排除清单')} / ${p.killContext.window??30}期）`:''}。</p></details></article>`}).join('');
 el('pickLockStatus').textContent=`目标：${fmtTarget(currentIssue())}；历史基准期号：${ui.generated[0].snapshot.baseIssue}。调整窗口不会改变已生成号码及其锁定解释。`;
 const cmp=(ui.generated||[]).map(p=>`${scoreLabel[p.mode]}：${numsText(p.main)} + ${numsText(p.extra)}`).join('；');el('researchCompare').textContent='当前研究员候选：'+cmp;
}
function copyText(s){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(s).then(()=>notify('已复制号码')).catch(()=>fallbackCopy(s));else fallbackCopy(s)}
function fallbackCopy(s){const t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();notify('已尝试复制，请检查粘贴结果')}
function pickLine(p){return `目标${fmtTarget(currentIssue())}；历史依据第${p.snapshot.baseIssue}期 · ${GAMES[p.game].name} · ${scoreLabel[p.mode]} | ${numsText(p.main)} + ${numsText(p.extra)} | 来源${p.snapshot.baseIssue}期`}
function savePick(p){const t=safeTicket({game:p.game,main:p.main,extra:p.extra,startIssue:p.snapshot.baseIssue,created:new Date().toISOString(),note:`${scoreLabel[p.mode]} · ${POLICY}`},p.game);ui.state.tickets[p.game].unshift(t);persist();renderTickets();notify('已保存守号；此操作未锁定研究档案')}
function lockCurrent(){if(!requireFreshPrediction())return;if(!ui.generated.length){notify('请先生成研究号码',true);return}const first=ui.generated[0].snapshot;if(ui.generated.some(p=>p.snapshot.baseIssue!==first.baseIssue||p.snapshot.hash!==first.hash)){notify('各组研究数据快照不一致，拒绝锁定',true);return}if(ui.state.records.some(x=>x.game===ui.game&&x.baseIssue===first.baseIssue)){notify('当前历史基准期已锁定过；同一期不允许重复锁定',true);return}if(nextDraw(getRows(),first.baseIssue)){notify('本地数据中已存在下一期开奖结果，不能作为提前锁定',true);return}
 const record={id:hash(`${ui.game}/${first.baseIssue}/${new Date().toISOString()}/${first.hash}`),game:ui.game,baseIssue:first.baseIssue,lockedAt:new Date().toISOString(),snapshotHash:first.hash,window:first.window,policy:first.policy,targetDate:currentIssue().targetDate,picks:ui.generated.map(p=>({mode:p.mode,main:[...p.main],extra:[...p.extra],explanations:p.explain.map(x=>x.reason),bans:p.bans,killContext:p.killContext})),localOnly:true};const clean=safeRecord(record);if(!clean){notify('锁定内容校验失败',true);return}ui.state.records.unshift(clean);persist();notify('已锁定目标'+fmtTarget(currentIssue())+'的本机研究快照；不是 GitHub 公开时间证明');renderAll()}
function renderBoard(){for(const kind of ['main','extra']){const max=kind==='main'?gameRule().mainMax:gameRule().extraMax,constName=kind==='main'?'boardMain':'boardExtra',b=ui.board[ui.game];el(constName).innerHTML=Array.from({length:max},(_,i)=>{const n=i+1,cls=b[kind].has(n)?'sel '+(kind==='extra'?'extra':''):b['ban'+kind[0].toUpperCase()+kind.slice(1)].has(n)?'banned':'';return `<button class="orb ${cls}" data-kind="${kind}" data-n="${n}" aria-label="${kind==='main'?gameRule().mainName:gameRule().extraName}${pad(n)}">${pad(n)}</button>`}).join('')}
 const b=ui.board[ui.game];el('boardStatus').textContent=`主区已选 ${b.main.size}/${gameRule().mainCount}，后区已选 ${b.extra.size}/${gameRule().extraCount}；已排除 ${b.banMain.size}+${b.banExtra.size} 个。`}
function toggleOrb(kind,n,ban=false){const b=ui.board[ui.game],a=b[kind],x=b['ban'+kind[0].toUpperCase()+kind.slice(1)],k=kind==='main'?gameRule().mainCount:gameRule().extraCount;if(ban){x.has(n)?x.delete(n):x.add(n);a.delete(n)}else if(a.has(n))a.delete(n);else{if(a.size>=k){notify('已达到该区域选球数量上限',true);return}a.add(n);x.delete(n)}renderBoard()}
function saveBoard(){const b=ui.board[ui.game],r=gameRule();if(b.main.size!==r.mainCount||b.extra.size!==r.extraCount){notify(`请选${r.mainCount}个主区、${r.extraCount}个后区`,true);return}const obj=safeTicket({game:ui.game,main:[...b.main],extra:[...b.extra],created:new Date().toISOString(),startIssue:getRows()[0]?.issue||'',note:'手动选号'},ui.game);ui.state.tickets[ui.game].unshift(obj);persist();renderTickets();notify('手动号码已保存守号')}
function renderTickets(){const tickets=ui.state.tickets[ui.game].slice(0,100);el('ticketList').innerHTML=tickets.length?tickets.map(t=>{const upcoming=getRows().filter(x=>!t.startIssue||x.issue>t.startIssue).sort((a,b)=>a.issue.localeCompare(b.issue)),recent=upcoming.slice(-5).reverse(),started=t.startIssue?`起始基准${E(t.startIssue)}`:'起始期号未记录';return `<div class="item"><div class="row wrap"><strong>${E(t.note||'守号')}</strong><span class="tag">${t.active?'跟踪中':'已暂停'}</span></div>${coloredBalls(t.main,t.extra)}<p class="small">${started} · 已核对 ${upcoming.length} 期 · ${E(t.created.slice(0,10))}</p><p class="small">${recent.length?recent.map(x=>`${E(x.issue)}：${hit(t.main,x.main)}+${hit(t.extra,x.extra)}`).join('；'):'暂无后续开奖可核对'}</p><div class="inline-actions"><button data-ticket-toggle="${E(t.id)}">${t.active?'暂停守号':'继续跟踪'}</button><button data-ticket-delete="${E(t.id)}">删除</button></div></div>`}).join(''):'<p class="sub">暂无守号。生成研究号码或使用手动球盘即可保存。</p>'}
function disagreementHTML(){const a=ui.generated.find(x=>x.mode==='analyst'),b=ui.generated.find(x=>x.mode==='veteran'),c=ui.generated.find(x=>x.mode==='trend');if(!a||!b)return '';const common=a.main.filter(n=>b.main.includes(n));return `<div class="item"><h4>本期 A / B / C 意见分歧</h4><p class="small">A与B主区共同选择：${common.length?numsText(common):'无'}；A独有${numsText(a.main.filter(n=>!common.includes(n)))}；B独有${numsText(b.main.filter(n=>!common.includes(n)))}。</p>${c?`<p class="small">C走势图方案主区：${numsText(c.main)}，与A重合${hit(c.main,a.main)}个、与B重合${hit(c.main,b.main)}个。</p>`:''}<p class="footnote">意见一致不等于更高中奖概率；分歧解释来源于不同的评分目标。</p></div>`}
function researchView(){const records=ui.state.records.filter(x=>x.game===ui.game),finished=records.map(rec=>({rec,draw:nextDraw(getRows(),rec.baseIssue)})).filter(x=>!!x.draw);const counts={};for(const x of finished){for(const p of x.rec.picks){const v=counts[p.mode]||(counts[p.mode]={n:0,main:0,extra:0});v.n++;v.main+=hit(p.main,x.draw.main);v.extra+=hit(p.extra,x.draw.extra)}}return {records,finished,counts}}
function renderResearch(){el('researchCurrent').innerHTML=researchCardsHTML();const {records,finished,counts}=researchView();el('recordSummary').innerHTML=[['锁定期数',records.length,'本机'],['已核对',finished.length,'下一期开奖'],['待开奖',records.length-finished.length,'尚无对应后续开奖']].map(([a,b,c])=>`<div class="metric"><div class="label">${E(a)}</div><div class="figure">${b}</div><small>${E(c)}</small></div>`).join('');el('recordList').innerHTML=records.length?records.slice(0,60).map(rec=>{const draw=nextDraw(getRows(),rec.baseIssue);return `<div class="item"><div class="row wrap"><strong>本机档案：历史基准第${E(rec.baseIssue)}期 · 目标第${E(draw?.issue||(rec.targetDate?tentativeIssue(rec.baseIssue,rec.targetDate):null)||'待确认')}期${rec.targetDate?'（'+E(rec.targetDate)+'）':''} · ${E(rec.policy)}</strong><span class="tag">${draw?'已核对 '+E(draw.issue):'等待下一期'}</span></div><p class="meta">锁定 ${E(rec.lockedAt.slice(0,19).replace('T',' '))} UTC · 指纹 ${E(rec.snapshotHash)} · 本机记录</p>${rec.picks.map(p=>`<div><p class="small">${E(scoreLabel[p.mode])}：${E(numsText(p.main))} + ${E(numsText(p.extra))} ${draw?`→ 命中 ${hit(p.main,draw.main)}+${hit(p.extra,draw.extra)}`:''}</p><details><summary>查看当期研究依据及杀号核对</summary><p class="small">${p.explanations?.length?p.explanations.map(x=>E(x)).join('；'):'旧版记录未保存逐球理由'}</p><p class="small">杀号排除：主区 ${E(numsText(p.bans?.main||[]))||'无'}；后区 ${E(numsText(p.bans?.extra||[]))||'无'}。${p.killContext?`采用 ${E(p.killContext.method)} 规则 / ${p.killContext.window} 期窗口。`:''}${draw?`开奖后误杀：主区 ${hit(p.bans?.main||[],draw.main)}个，后区 ${hit(p.bans?.extra||[],draw.extra)}个。`:'尚未开奖。'}</p></details></div>`).join('')}${draw?`<p class="small">开奖复盘：本期实际开奖 ${numsText(draw.main)} + ${numsText(draw.extra)}；${rec.picks.map(p=>`${scoreLabel[p.mode]} 主区中${hit(p.main,draw.main)}、后区中${hit(p.extra,draw.extra)}`).join('；')}。无论命中高低，均已保留作后续累计比较；不能凭单期结果推断策略有效。</p>`:''}</div>`}).join(''):'<p class="sub">尚无锁定研究。请在“三路选号”生成候选后点击“锁定当前结果”。</p>';
 const parts=Object.entries(counts).map(([mode,x])=>`<p class="small">${E(scoreLabel[mode])}：提前锁定后核对 ${x.n} 期，平均主区 ${(x.main/x.n).toFixed(2)}、后区 ${(x.extra/x.n).toFixed(2)} 个。</p>`).join('');if(!ui.lastBacktest)el('researchCompare').innerHTML=(parts||'<p class="sub">尚无可对照的实盘锁定结果。</p>')+disagreementHTML()+'<p class="footnote">“提前锁定”的具体时间来源于本机，不具备不可篡改效力；请定期导出证据备份。</p>';
 if(ui.lastBacktest)drawBacktestUI();}
function runBacktest(){const rows=getRows(),game=ui.game;el('backtestResult').textContent='正在计算严格的时间滚动回放…';setTimeout(()=>{if(ui.game!==game||rows[0]?.issue!==getRows()[0]?.issue){el('backtestResult').textContent='期次或彩种已更新，请重新回测。';return}try{ui.lastBacktest=backtestV15(rows,ui.game,{train:Number(el('btTrain').value),test:Number(el('btTest').value),window:Number(el('pickWindow').value)||120});drawBacktestUI();notify('历史回测完成。回测结果仅用于研究，不代表前瞻预测。')}catch(e){el('backtestResult').textContent='';notify(e.message,true)}},30)}
function drawBacktestUI(){const r=ui.lastBacktest;if(!r||r.game!==ui.game)return;const summary=Object.entries(r.summary);el('backtestResult').innerHTML=`<div class="item"><p class="small">回测 ${r.actual} 期 · 训练窗口 ${r.train} · 版本 ${E(r.policy)} · 截止 ${E(r.asOf)}</p>${summary.map(([m,s])=>`<div class="item"><strong>${E(scoreLabel[m])}</strong><p class="small">主区平均 ${s.avgMain.toFixed(3)}（随机 ${s.baseMain.toFixed(3)}），后区 ${s.avgExtra.toFixed(3)}（随机 ${s.baseExtra.toFixed(3)}）</p><p class="small">总命中差 ${s.difference>=0?'+':''}${s.difference.toFixed(3)} / 期；探索性95%区间 [${s.CI[0].toFixed(3)}, ${s.CI[1].toFixed(3)}]；探索性 z≈${s.zExplore.toFixed(2)}；未开展预注册显著性检验</p><p class="small">分段差值 ${s.stability.map(x=>x.toFixed(2)).join(' / ')}；${E(s.confidence)}</p></div>`).join('')}<p class="footnote">${E(r.disclaimer)}</p></div>`;
 const records=researchView().counts;el('researchCompare').innerHTML=`<div class="item"><h4>分段稳定性地图（相对随机基准每期命中差）</h4><div class="table-scroll"><table class="stability-table"><thead><tr><th>策略</th><th>前1/3</th><th>中1/3</th><th>后1/3</th></tr></thead><tbody>${summary.map(([m,s])=>`<tr><td>${E(scoreLabel[m])}</td>${s.stability.map(x=>`<td class="${x>0?'pos':x<0?'neg':'flat'}">${x>0?'+':''}${x.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="footnote">颜色仅表示过去分段差异的方向；不是预测胜率或可信度认证。</p></div><div class="item"><h4>实盘与回测必须分开</h4>${Object.entries(records).map(([m,v])=>`<p class="small">${E(scoreLabel[m])} 的实盘核对 ${v.n} 期，不能与历史回放 ${r.actual} 期混算。</p>`).join('')||'<p class="small">暂无提前锁定的实盘核对。</p>'}</div>${disagreementHTML()}`;
}
function renderKill(){if(!ui.lastKill)el('killEval').textContent='';if(!ui.kill||ui.kill.game!==ui.game||ui.kill.baseIssue!==getRows()[0]?.issue){el('killResults').innerHTML='<div class="panel"><p class="sub">选择杀号规则与窗口后点击“计算并解释杀号”。注意误杀率可能很高。</p></div>';return}const k=ui.kill,r=gameRule();el('killResults').innerHTML=`<div class="panel"><h3>自定义试算清单（${E(k.baseIssue)}期及以前数据，统计${k.window}期）</h3>${['main','extra'].map(kind=>`<h4>${kind==='main'?E(r.mainName):E(r.extraName)}：${k[kind].length}个</h4><div class="balls">${k[kind].map(x=>`<span class="ball ${kind==='extra'?'extra':''}">${pad(x.number)}</span>`).join('')}</div><div class="stack">${k[kind].map(x=>`<div class="item small"><strong>${pad(x.number)}</strong>：${E(x.reason)}；当前遗漏 ${x.lowerBound?'至少':''}${x.miss} 期。<br>风险：该球下一期仍可能正常开出，排除不代表其中奖概率为零。</div>`).join('')}</div>`).join('')}<p class="footnote">杀号解释只说明算法排序依据，所有候选球仍有开出的可能。</p></div>`}
function updateKill(){try{const rows=getRows(),win=Number(el('killWindow').value),method=el('killMode').value;ui.kill=classifyKill(rows,ui.game,method,Number(el('killMain').value),Number(el('killExtra').value),win);renderKill();notify('已按当前设置重新计算杀号清单')}catch(e){notify(e.message,true)}}
function runKillBacktest(){try{ui.lastKill=evaluateKills(getRows(),ui.game,{train:Number(el('killWindow').value),test:Number(el('btTest').value),method:el('killMode').value,mainCount:Number(el('killMain').value),extraCount:Number(el('killExtra').value)});const x=ui.lastKill;el('killEval').innerHTML=`<div class="panel"><h3>杀号误杀研究（已回放 ${x.periods} 期）</h3><p class="small">实际主区误杀：<strong>${x.badMain}</strong> 个；后区误杀：<strong>${x.badExtra}</strong> 个。</p><p class="small">固定随机排除对照：主区误杀 ${x.randMain} 个、后区误杀 ${x.randExtra} 个。</p><p class="small">均匀随机的理论期望：主区 ${x.randomExpectedMain.toFixed(2)} 个，后区 ${x.randomExpectedExtra.toFixed(2)} 个；整期完全未误杀 ${x.cleanPeriods}/${x.periods}。</p><p class="footnote">${E(x.disclaimer)} 此回测为历史回放，不能将短期较低误杀认定为下一期更有效。</p></div>`;notify('杀号回测已完成')}catch(e){notify(e.message,true)}}
function findDraw60(x,query){
 if(!query)return true
 if(/^\d{3,7}$/.test(query))return x.issue.includes(query)
 const parts=query.split(/\s*[+＋]\s*/)
 if(parts.length>2)return false
 const includes=(key,list)=>!list||list.split(/[\s,，、]+/).every(v=>/^\d{1,2}$/.test(v)&&x[key].includes(Number(v)))
 if(parts.length===2)return includes('main',parts[0])&&includes('extra',parts[1])
 return includes('main',query)||includes('extra',query)
}
function renderHistory(){const v=el('historySearch').value.trim(),all=getRows().filter(x=>findDraw60(x,v)),shown=all.slice(0,ui.historyShown);el('historyList').innerHTML=shown.length?shown.map(x=>`<div class="item"><div class="row"><strong>${E(x.issue)} 期</strong><span class="small">${E(x.date)} · ${x.verification==='cross-checked'?'双源核验':'未独立核验'}</span></div>${coloredBalls(x.main,x.extra)}</div>`).join(''):'<p class="sub">没有符合条件的历史记录。请尝试同步或导入真实数据。</p>';el('historyMore').disabled=shown.length>=all.length;el('historyMore').textContent=`已显示 ${shown.length}/${all.length} 期`+(shown.length<all.length?' · 继续显示':'')}
function chartMetrics(rows,g,limit=100){
 // Rows are newest first. Omission and repeats need context older than the display.
 const r=GAMES[g],miss=Array(r.extraMax).fill(0),data=Array.from({length:8},()=>[])
 for(let i=rows.length-1;i>=0;i--){
  const row=rows[i]
  for(let j=0;j<miss.length;j++)miss[j]=row.extra.includes(j+1)?0:miss[j]+1
  if(i>=limit)continue
  const f=shape(row.main,r.mainMax)
  data[0].push(f.sum);data[1].push(f.span);data[2].push(f.odd);data[3].push(f.adj);data[4].push(f.zones)
  data[5].push(rows[i+1]?hit(rows[i+1].main,row.main):0)
  data[6].push(row.extra.reduce((a,b)=>a+b,0));data[7].push(Math.max(...miss))
 }
 return data
}
function drawSpark(canvas,values){if(!canvas||!values.length)return;const w=canvas.clientWidth||280,h=95,dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=h*dpr;const c=canvas.getContext('2d');c.scale(dpr,dpr);c.clearRect(0,0,w,h);const min=Math.min(...values),max=Math.max(...values),span=Math.max(1,max-min),points=values.map((v,i)=>[8+i*(w-16)/Math.max(1,values.length-1),h-12-(v-min)/span*(h-22)]);c.strokeStyle='#3b5674';c.beginPath();c.moveTo(6,h-12);c.lineTo(w-6,h-12);c.stroke();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#65a9e6';c.lineWidth=2;c.stroke();c.fillStyle='#a8bed5';c.font='10px sans-serif';c.fillText(String(values.at(-1)),Math.max(2,w-35),14)}
function paintWideTrend(){
 const root=el('widePlot');
 root.innerHTML=wideTrend(getRows(),ui.game,el('widePart').value,Number(el('wideWindow').value));
 const svg=root.querySelector('svg');
 if(svg && el('wideZoom').checked)svg.style.minWidth='760px';
}
function renderTrend(){
 mountTrend62(el('trend62'),ui.game,getRows(),ui.publicLog,ui.health);
 const areas51=ui.game==='ssq'?['红球','蓝球']:['前区','后区'];
 areas51.forEach((v,i)=>{el('trendPart').options[i].textContent=v+'号码';el('widePart').options[i].textContent=v});
 el('rearStudyLink').href='./pattern-study.html?game='+ui.game+'&part=extra&sample=all';mountPatterns(el('patternHost'),getRows(),ui.game,ui.publicLog);paintWideTrend();const rows=getRows(),n=Number(el('trendWindow').value),kind=el('trendPart').value;const recent=rows.slice(0,n).reverse(),max=kind==='main'?gameRule().mainMax:gameRule().extraMax;paintTrend(el('trendCanvas'),recent,max,kind);paintMatrix(rows,recent,kind,max);renderCharts(rows);
 const scroller=el('trendScroller60'),chartKey=[ui.game,rows[0]?.issue,kind,n].join('|')
 if(scroller.dataset.chart!==chartKey){
  scroller.dataset.chart=chartKey
  jumpTrend60()
 }
 renderSensitivity(rows);renderPatternStats();}
function jumpTrend60(){
 const scroller=el('trendScroller60')
 scroller.scrollLeft=scroller.scrollWidth
}
function paintTrend(canvas,rows,max,kind){const w=Math.max(620,rows.length*25+65),h=430;canvas.style.width=w+'px';canvas.style.height=h+'px';const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;const c=canvas.getContext('2d');c.scale(dpr,dpr);c.fillStyle='#101d31';c.fillRect(0,0,w,h);if(!rows.length){c.fillStyle='#9eafc9';c.font='15px sans-serif';c.fillText('尚无真实历史数据',25,55);return}const l=44,t=22,b=32,right=15,cw=w-l-right,ch=h-t-b;const yy=n=>t+(max-n)*ch/Math.max(1,max-1);const xx=i=>l+i*cw/Math.max(1,rows.length-1);c.font='10px sans-serif';for(let n=1;n<=max;n++){const y=yy(n);c.strokeStyle='#263c55';c.beginPath();c.moveTo(l,y);c.lineTo(w-right,y);c.stroke();if(n===1||n===max||n%5===0){c.fillStyle='#89a4be';c.fillText(pad(n),7,y+3)}}
 for(let i=0;i<rows.length;i++){if(i%Math.max(1,Math.round(rows.length/12))===0){const x=xx(i);c.fillStyle='#90a8c4';c.save();c.translate(x,h-11);c.rotate(-.45);c.fillText(rows[i].issue.slice(-3),0,0);c.restore()}}
 const count=rows[0][kind].length;for(let rank=0;rank<count;rank++){c.beginPath();rows.forEach((row,i)=>{const x=xx(i),y=yy([...row[kind]].sort((a,b)=>a-b)[rank]);i?c.lineTo(x,y):c.moveTo(x,y)});c.strokeStyle=kind==='extra'?'rgba(87,163,255,.32)':'rgba(238,92,106,.25)';c.lineWidth=1;c.stroke()}
 rows.forEach((row,i)=>row[kind].forEach(num=>{c.beginPath();c.arc(xx(i),yy(num),3.5,0,Math.PI*2);c.fillStyle=kind==='extra'?'#66b5ff':'#ff7785';c.fill()}));}
function paintMatrix(all,visible,kind,max){if(!visible.length){el('omissionMatrix').innerHTML='<p class="sub">请先同步开奖记录。</p>';return}const ascending=[...all].reverse(),since=Array(max).fill(0),map=new Map();for(const row of ascending){const seen=new Set(row[kind]);for(let i=0;i<max;i++){if(seen.has(i+1))since[i]=0;else since[i]++}map.set(row.issue,[...since])}
 const header=Array.from({length:max},(_,i)=>`<th>${pad(i+1)}</th>`).join('');el('omissionMatrix').innerHTML=`<table class="matrix-table"><thead><tr><th>期号</th>${header}</tr></thead><tbody>${visible.map(row=>{const omission=map.get(row.issue),seen=new Set(row[kind]);return `<tr><td>${E(row.issue.slice(-5))}</td>${omission.map((v,i)=>`<td class="${seen.has(i+1)?'matrix-hit':'matrix-omit'}">${seen.has(i+1)?'●':v}</td>`).join('')}</tr>`}).join('')}</tbody></table>`}
function renderCharts(rows){const back=ui.game==='ssq'?'蓝球':'后区',titles=['主区和值','主区跨度','奇数个数','主区连号对','三区覆盖数','相邻开奖重号',back+'和值',back+'遗漏峰值'],values=chartMetrics(rows,ui.game);el('charts').innerHTML=titles.map((t,i)=>`<div class="chart-card"><h4>${E(t)}</h4><canvas id="chart${i}" width="320" height="95" aria-label="${E(t)}"></canvas><div class="mini">最近 ${values[i].length} 期，末值 ${values[i].at(-1)??'—'}</div></div>`).join('');titles.forEach((_,i)=>drawSpark(el('chart'+i),values[i]));}
function renderSensitivity(rows){
 const c=currentIssue();
 if(!c.canRecommend){el('sensitivity').textContent=c.message68||'本期原档待核对。';return}
 if(current69(c.record)){el('sensitivity').innerHTML='<p>'+(draw75(c.record)?'本期按三个 10 期窗口与斜连信号评分，历史推荐不参与。':'本期按三个 10 期窗口和主复式历史统一评分。')+'参数对照只看历史，避免显示第二套本期号码。</p>'+link69(c.game,c.record);return}
 if(rows.length<30){el('sensitivity').textContent='需要至少30期历史数据';return}const sets=sensitivity(rows,ui.game,'trend');const ref=sets.find(x=>x.window===60)||sets[0];el('sensitivity').innerHTML=sets.map(x=>`<div class="item"><strong>走势窗口 ${x.window} 期</strong><p class="small">${E(numsText(x.main))} + ${E(numsText(x.extra))}</p><p class="small">相较 ${ref.window} 期：主区改选 ${E(numsText(x.main.filter(n=>!ref.main.includes(n))))||'无'}；后区改选 ${E(numsText(x.extra.filter(n=>!ref.extra.includes(n))))||'无'}。</p></div>`).join('')+'<p class="footnote">短窗与长窗的出现次数不同会改变走势评分和结果；这说明参数敏感性，不是确定的走势规律。</p>'}
function renderCompare(){const p=ui.generated;if(p.length<2)return;const common=p[0].main.filter(n=>p[1].main.includes(n));el('researchCompare').innerHTML=`<div class="item"><h4>本期研究员分歧</h4><p class="small">A 与 B 主区共同选择：${common.length?numsText(common):'无'}；不同选择分别是 ${numsText(p[0].main.filter(n=>!common.includes(n)))} 和 ${numsText(p[1].main.filter(n=>!common.includes(n)))}。</p><p class="small">A 强调统计评分，B 强调组合结构；意见一致不代表概率提升。</p></div>`}
async function importCsvText(text){try{if(text.length>6e6)throw Error('CSV 超过6MB，请分批导入');const parsed=parseCSV(text);const out=[];for(const g of gameNames){const m=mergeDraws(ui.state.draws[g],parsed.out[g],g,{source:'手动 CSV'});ui.state.draws[g]=m.rows;ui.state.meta.quarantine.push(...m.quarantine);out.push(`${GAMES[g].name} 新增${m.report.added}条、冲突${m.report.conflicts}条`)}ui.state.meta.quarantine=ui.state.meta.quarantine.slice(-150);await persist();renderAll();el('csvImportResult').textContent=out.join('；')+`；格式异常 ${parsed.errors.length} 条。`+parsed.errors.slice(0,4).join('；');notify('导入处理完毕，冲突数据不会覆盖现有开奖记录')}catch(e){notify('导入失败：'+e.message,true)}}
function backupCSV(){const header='game,issue,date,main,extra,verification,sources';const lines=[header];for(const g of gameNames)for(const x of ui.state.draws[g])lines.push([g,x.issue,x.date,'"'+numsText(x.main)+'"','"'+numsText(x.extra)+'"',x.verification,'"'+(x.sources||[]).join(';').replaceAll('"','')+'"'].join(','));downloadFile('双彩历史数据_v13.csv','\uFEFF'+lines.join('\n'),'text/csv;charset=utf-8')}
function useFile(input,process,max=6e6){const file=input.files?.[0];if(!file)return;if(file.size>max){notify('文件超过大小限制，请换用较小文件',true);input.value='';return}const reader=new FileReader();reader.onload=()=>{process(String(reader.result||''));input.value=''};reader.onerror=()=>notify('读取文件失败',true);reader.readAsText(file)}
async function restoreBackup(text){try{const value=JSON.parse(text);if(value?.format==='lottery-research-v10'||value?.format==='lottery-research-v12'){if(!Array.isArray(value.records))throw Error('研究档案结构异常');const known=new Set(ui.state.records.map(x=>x.game+'/'+x.baseIssue));let added=0;for(const item of value.records.slice(0,10000)){const rec=safeRecord(item);if(rec&&!known.has(rec.game+'/'+rec.baseIssue)){ui.state.records.push(rec);known.add(rec.game+'/'+rec.baseIssue);added++}}await persist();renderAll();notify(`已合并旧版研究锁定记录 ${added} 份（本机记录，无法证明时间真实性）`);return}
 const parsed=parseBackup(value);if(!window.confirm(`即将覆盖当前 V12 数据、守号和研究记录。${value.format==='lottery-v5'?'此旧版备份没有单独存储的 V10/V11 研究记录，恢复后请另外导入锁定记录。':''}请先备份当前内容。确定继续？`))return;ui.state=parsed;ui.generated=[];ui.compound=null;ui.kill=null;await persist();renderAll();notify('完整备份已恢复，请核对历史期数及研究档案')}catch(e){notify('恢复失败：'+e.message,true)}}
function attach(){
 gameBar50();
 const menu=el('menu50');
 el('homeStatus60').addEventListener('click',e=>{if(e.target.closest('[data-status60]'))setPage('data')})
 el('latestTrend60').onclick=()=>jumpTrend60()
 el('more50').onclick=()=>{menu.showModal();menu.scrollTop=0};
 el('close50').onclick=()=>menu.close();
 menu.addEventListener('click',e=>{if(e.target!==menu)return;const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()});
 wire61(el('focus61'))
 el('today50').addEventListener('click',e=>{
  const button=e.target.closest('[data-copy50]');if(!button)return;
  const c=currentIssue();
  if(!c.canRecommend||!c.record?.id||button.closest('[data-ref61]')?.dataset.ref61!==c.record?.id||ui.health?.games?.[ui.game]?.latestIssue>c.baseIssue){renderToday50();return}
  copy50(button,navigator.clipboard)
 });
 el('issueContextPanel')?.addEventListener('click',e=>{const button=e.target.closest('[data-issue-jump]');if(!button)return;setPage(button.dataset.issueJump);if(button.dataset.issueJump==='data'&&!ui.busy)performSync();});document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>setGame(b.dataset.game)));
 el('researchGenerate').addEventListener('click',async()=>{await loadPublicLog();if(ui.state){renderResearch();notify(currentIssue().message68||(currentIssue().record?'已核对本期选号规则和记录编号':'本期等待锁定或同步'))}});
 document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.action;if(a==='go-pick'){if(getRows().length>=30&&!ui.generated.length)ensureCandidates();setPage('pick')}else if(a==='go-decision')setPage('decision');else if(a==='go-research')setPage('research');else if(a==='go-data')setPage('data');else if(a==='go-compound')setPage('compound');else if(a==='trend-generate'){buildPicks(['trend']);} }));
 for(const id of ['syncTop','syncData'])el(id).addEventListener('click',()=>{if(ui.state){loadPublicLog();loadHealth();performSync()}});
 el('generateCompound').onclick=generateCompound;
 for(const id of ['compoundMode','compoundWindow','compoundTemplate'])el(id).onchange=()=>{
  ui.compound=null
  el('compoundBacktestResult').textContent='已更改参数，请按所选结构重新回放。'
  renderCompound()
 }
 el('compoundCopy').onclick=()=>{if(!requireFreshPrediction())return;ui.compound?copyText(compoundLine(ui.compound)):notify('请先生成复式号码',true)};
 el('compoundBacktest').onclick=()=>{try{const type=el('compoundTemplate').value,data=replayCompound60(getRows(),ui.game,el('compoundMode').value,type,Number(el('compoundWindow').value)||120);
  el('compoundBacktestResult').innerHTML=`<div class="item"><strong>${E(scoreLabel[data.mode])} · V15 结构回放 ${data.periods}期 · ${E(type)} · 每期 ${data.cost} 元</strong><p class="small">历史平均主区覆盖 ${data.averages.main.toFixed(2)}（等量随机理论 ${data.randomExpected.main.toFixed(2)}），后区 ${data.averages.extra.toFixed(2)}（随机理论 ${data.randomExpected.extra.toFixed(2)}）。</p><p class="small">最近${Math.min(8,data.items.length)}期：${data.items.slice(-8).map(x=>E(x.issue)+'：'+x.main+'+'+x.extra).join('；')}</p><p class="footnote">${E(data.disclaimer)} 只核对号码，不推算盈利。</p></div>`;
 }catch(e){notify(e.message,true)}};
 el('compoundSave').onclick=saveCompound;
 el('compoundExport').onclick=()=>{if(!requireFreshPrediction())return;if(!ui.compound){notify('请先生成复式号码',true);return}downloadFile('双彩复式研究_'+ui.game+'.json',JSON.stringify({type:'research-compound-v13',game:ui.game,generatedAt:new Date().toISOString(),ticket:ui.compound,disclaimer:'这是研究候选，不是实际彩票'},null,2))};
 el('compoundSaved').addEventListener('click',e=>{const b=e.target.closest('button[data-remove-compound]');if(!b||!window.confirm('确认删除这条本机复式记录？'))return;ui.state.compounds[ui.game]=ui.state.compounds[ui.game].filter(x=>x.id!==b.dataset.removeCompound);persist();renderCompound()});
 el('generateAll').onclick=()=>buildPicks();el('generateTrend').onclick=()=>buildPicks(['trend']);el('lockPicks').onclick=lockCurrent;
 el('pickResults').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!requireFreshPrediction())return;const p=ui.generated[Number(b.dataset.copyPick??b.dataset.savePick??b.dataset.downloadPick)];if(!p)return;if('copyPick'in b.dataset)copyText(pickLine(p));else if('savePick'in b.dataset)savePick(p);else if('downloadPick'in b.dataset)downloadFile('研究选号_'+p.game+'_'+p.mode+'.csv','game,mode,baseIssue,main,extra\n'+`${p.game},${p.mode},${p.snapshot.baseIssue},"${numsText(p.main)}","${numsText(p.extra)}"`,'text/csv')});
 const boardHandler=e=>{const b=e.target.closest('button[data-n]');if(b&&b.closest('.ballboard')){if(suppressOrb){suppressOrb=false;return}toggleOrb(b.dataset.kind,Number(b.dataset.n))}};el('boardMain').addEventListener('click',boardHandler);el('boardExtra').addEventListener('click',boardHandler);
 for(const id of ['boardMain','boardExtra']){const root=el(id);root.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-n]');if(!b)return;clearTimeout(pressTimer);const kind=b.dataset.kind,n=Number(b.dataset.n);pressTimer=setTimeout(()=>{suppressOrb=true;toggleOrb(kind,n,true);if(navigator.vibrate)navigator.vibrate(20)},560)});for(const t of ['pointerup','pointerleave','pointercancel','pointermove'])root.addEventListener(t,()=>clearTimeout(pressTimer))}
 el('boardSave').onclick=saveBoard;el('boardClear').onclick=()=>{for(const x of Object.values(ui.board[ui.game]))x.clear();renderBoard()};el('ticketList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.ticketToggle||b.dataset.ticketDelete;if(!id)return;const t=ui.state.tickets[ui.game].find(x=>x.id===id);if(!t)return;if('ticketToggle'in b.dataset)t.active=!t.active;else if(window.confirm('确认删除这组守号？该操作不可撤销。'))ui.state.tickets[ui.game]=ui.state.tickets[ui.game].filter(x=>x.id!==id);persist();renderTickets()});
 for(const id of ['wideWindow','widePart','wideZoom'])el(id).addEventListener('change',paintWideTrend);
 for(const id of ['trendWindow','trendPart'])el(id).addEventListener('change',()=>{if(ui.page==='trend')renderTrend()});el('calculateKill').onclick=updateKill;el('killBacktest').onclick=runKillBacktest;
 for(const id of ['killMode','killWindow','killMain','killExtra'])el(id).addEventListener('change',()=>{ui.kill=null;ui.lastKill=null;if(ui.page==='kill')renderKill()});
 el('runBacktest').onclick=runBacktest;el('exportBacktest').onclick=()=>{if(!ui.lastBacktest){notify('请先运行回测',true);return}downloadFile('双彩同算法滚动回测_'+ui.game+'.json',JSON.stringify(ui.lastBacktest,null,2))};el('exportRecords').onclick=()=>downloadFile('双彩研究锁定档案_'+ui.game+'.json',JSON.stringify({format:'lottery-research-v12',exportedAt:new Date().toISOString(),records:ui.state.records.filter(x=>x.game===ui.game),warning:'本机锁定不是不可篡改证明'},null,2));
 el('historySearch').oninput=()=>{ui.historyShown=Number(el('historyLimit').value);renderHistory()};el('historyLimit').onchange=()=>{ui.historyShown=Number(el('historyLimit').value);renderHistory()};el('historyMore').onclick=()=>{ui.historyShown+=Number(el('historyLimit').value);renderHistory()};el('importCSV').onclick=()=>importCsvText(el('csvText').value);el('csvInput').onchange=e=>useFile(e.target,importCsvText,6e6);el('backupAll').onclick=()=>downloadFile('双彩研究工作台_V18_完整备份.json',JSON.stringify(fullBackup(ui.state),null,2));el('backupCSV').onclick=backupCSV;el('restoreJSON').onchange=e=>useFile(e.target,restoreBackup,8e6);
 window.addEventListener('resize',()=>{if(ui.page==='trend')renderTrend()});
 const observed60=new Map()
 function checkSchedule60(){
  if(!ui.state||document.hidden)return
  const c=currentIssue(),prev=observed60.get(ui.game)
  observed60.set(ui.game,{base:c.baseIssue,allowed:c.canRecommend})
  if(!c.canRecommend&&(prev?.allowed||prev?.base!==c.baseIssue))renderAll()
  if(prev?.allowed&&prev.base===c.baseIssue&&c.stage==='overdue'&&!ui.busy)performSync()
 }
 setInterval(checkSchedule60,15000)
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&ui.state){checkSchedule60();loadPublicLog();loadHealth()}
 })
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ui.state){checkSchedule60();renderToday50();loadPublicLog();loadHealth();const last=ui.state.meta.lastSync?Date.parse(ui.state.meta.lastSync):0;if(!ui.busy&&(!last||Date.now()-last>20*60e3||currentIssue().stage==='overdue'))performSync();else renderIssueBanner();}});
 }
async function init(){
 attach();
 try{
  ui.state=await loadState();
  renderAll();
  const startPage=new URLSearchParams(location.search).get('page');
  if(startPage)setPage(startPage);
  // 不要等 IndexedDB 再次写入完成后才显示原有开奖与走势图
  persist();
  const last=ui.state.meta.lastSync?Date.parse(ui.state.meta.lastSync):0;
  loadPublicLog();loadHealth();
  if(!getRows().length||!last||Date.now()-last>20*60e3||currentIssue().stage==='overdue')performSync();
 }catch(e){
  console.error('V18 初始化失败',e);
  if(!ui.state)ui.state={draws:{ssq:[],dlt:[]},tickets:{ssq:[],dlt:[]},compounds:{ssq:[],dlt:[]},records:[],meta:{provenance:{},quarantine:[]},settings:{}};
  try{renderAll()}catch(renderError){console.error('启动备用界面也失败',renderError)}
  notify('页面初始化异常，请尝试“同步”；原有 GitHub 开奖文件未删除。'+e.message,true);
 }
 if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js?v=18.75').catch(()=>{});
}
init();

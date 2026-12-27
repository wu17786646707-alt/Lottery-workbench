import {current69,link69} from './view69.js'
import {audit68} from './guard68.js';
import {report62} from './widget62.js?v=18.68';
/** V17 phone-first public forward-record diagnostics; uses exact prior locks only. */
import {GAMES,pad,escapeHTML as esc} from './core.js?v=18.0';
import {settledAudit,findDrawForRecord,templateOptions,deterministicAlternatives,templateCoverage,MODE_NAMES} from './evidence.js?v=18.0';
import {makeCompoundV15} from './multiwindow.js?v=18.0';
import {tentativeIssue,recordStage} from './issue-context.js?v=18.70';
const el=id=>document.getElementById(id);
const names={ssq:'双色球',dlt:'大乐透'};
const fmt=a=>a.map(x=>pad(x)).join(' ');
const pct=x=>(x*100).toFixed(6)+'%';
function context(){return window.getV15Context?.()||{game:'ssq',rows:[],publicLog:null}}
function shape(x){return `龙头${pad(x.head)} / 凤尾${pad(x.tail)}；三区${x.zones.join(':')}；和值${x.sum} / 跨度${x.span}；奇偶${x.odd}:${x.zones.reduce((a,b)=>a+b,0)-x.odd}；重号${x.repeat} / 连号${x.adj}对 / 邻号${x.neighbor} / 斜连号${x.diagonal}`}
function auditable(rec,ctx){const d=findDrawForRecord(rec,ctx.rows);if(!d)return {reason:'当前本地历史数据尚无对应目标开奖，不能结算或模拟真实结果'};try{return {audit:settledAudit(rec,d.base,d.prior,d.actual),actual:d.actual,provisional:rec.status!=='settled',d}}catch(e){return {reason:e.message}}}
function auditHTML(a){const o=a.audit;const status=a.provisional?'本机临时核对（仓库仍显示待核对）':'GitHub 已结算';return `<div class="v17-audit"><p class="small"><strong>${status}</strong>；实际第${esc(o.actualIssue)}期：${fmt(a.actual.main)} + ${fmt(a.actual.extra)}；核验标识 ${esc(o.verified)}。</p><p class="small"><strong>真实开奖形态：</strong>${esc(shape(o.actualShape))}</p><div class="v17-scroll"><table><thead><tr><th>研究员</th><th>命中</th><th>龙头误差</th><th>凤尾误差</th><th>分区误差</th><th>和值误差</th><th>软杀误伤</th></tr></thead><tbody>${Object.entries(o.byMode).map(([name,p])=>`<tr><td>${esc(MODE_NAMES[name]||name)}</td><td>${p.hitMain}+${p.hitExtra}</td><td>${p.errors.head}</td><td>${p.errors.tail}</td><td>${p.errors.zonesL1}</td><td>${p.errors.sum}</td><td>${p.softKills?`${p.softKills.mainMistakes}主 / ${p.softKills.extraMistakes}后`:'未预先记录'}</td></tr>`).join('')}</tbody></table></div><p class="small">软杀误伤是指赛前标记低优先级、但开奖确实开出的球数。没有赛前软杀记录的旧版本不能事后补算。随机基准需按相同杀号数量比较。</p></div>`}

/** If the phone has not yet synchronized its local history, the authenticated public file
    still contains a settled result. Show that result without inventing shape/kill audits. */
function storedAuditHTML(rec){
 const a=rec.actual,main=new Set(a.main),extra=new Set(a.extra);
 const items=(rec.picks||[]).map(p=>`<tr><td>${esc(MODE_NAMES[p.mode]||p.mode)}</td><td>${p.main.filter(n=>main.has(n)).length}+${p.extra.filter(n=>extra.has(n)).length}</td></tr>`).join('');
 return `<div class="item"><strong>仓库已完成开奖核对 · 本机历史尚未齐全</strong><p class="small">真实开奖 ${esc(a.issue)}：${fmt(a.main)} + ${fmt(a.extra)}；核验标识 ${esc(a.verification||'未独立核验')}。</p><div class="v17-scroll"><table><thead><tr><th>研究员</th><th>主区+后区命中</th></tr></thead><tbody>${items}</tbody></table></div><p class="small">这只是已锁定号码与真实开奖结果的核对；暂缺开奖前基准数据，不能计算形态误差或软杀号误伤。请到“数据与备份”点击“立即同步”，再返回此页查看完整归因。</p></div>`;
}
import {jointCard} from './joint-view.js?v=18.70';
function renderReview(){const c=context();if(!el('v17Record'))return;const recs=(c.publicLog?.records||[]).filter(r=>r.game===c.game).sort((a,b)=>String(b.targetDate).localeCompare(String(a.targetDate)));const choice=el('v17Record');const prior=choice.value;choice.innerHTML=recs.length?recs.map(r=>`<option value="${esc(r.id)}">目标第${esc(r.actual?.issue||tentativeIssue(r.baseIssue,r.targetDate)||'?')}期 (${esc(r.targetDate)}) · 基准第${esc(r.baseIssue)}期 · ${esc(r.status==='settled'?'已核对':recordStage(r)==='overdue'?'目标已过待同步':'待开奖')} · ${esc(r.policy||'旧版')}</option>`).join(''):'<option value="">暂无公开记录</option>';if(recs.some(r=>r.id===prior))choice.value=prior;const suitable=recs.find(r=>r.status==='settled' && findDrawForRecord(r,c.rows))||recs.find(r=>r.status==='settled')||recs.find(r=>findDrawForRecord(r,c.rows))||recs[0];if(!recs.some(r=>r.id===prior)&&suitable)choice.value=suitable.id;const rec=recs.find(r=>r.id===choice.value);const box=el('v17Audit');
const area=el('review62')
if(rec&&(rec.status!=='settled'||!rec.actual)){
 if(area)area.replaceChildren();
 box.innerHTML='<p>本期尚未完成结算。开奖后可在这里核对原档。</p><a href="./index.html?game='+c.game+'">返回工作台查看发布状态</a>';
 return;
}
if(area){
 const i=rec?c.rows.findIndex(t=>t.issue===rec.baseIssue):-1
 area.innerHTML=!rec?'':i>=0&&((rec.status==='settled'&&i>0)||(rec.status==='pending'&&!i))?report62(c.game,c.rows,c.publicLog,c.health,i,{review:true,interactive:false}):'<p>本机开奖与原单进度不同，暂不计形态成绩。</p>'
}
if(!rec){box.textContent=c.publicLog?'当前彩种暂无可复盘的公开提前记录。':'正在加载公开研究记录；若持续无数据，请前往数据中心检查网络和自动任务。';return}if(rec.joint){box.innerHTML='<details><summary>查看当时的完整选号记录</summary>'+jointCard(rec,c.rows)+'</details>';return;}let view=auditable(rec,c);box.innerHTML=`<p class="small"><strong>本次选择的是目标第${esc(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate)||'待确认')}期（${esc(rec.targetDate)}）的赛前档案</strong>；研究依据是第${esc(rec.baseIssue)}期；状态：${esc(rec.status==='settled'?'已开奖结算':recordStage(rec)==='overdue'?'已到期但尚未结算':'等待目标开奖')}。这不是当前即时生成的号码。</p>`+(view.audit?auditHTML(view):(rec.status==='settled'&&rec.actual&&rec.actual.date===rec.targetDate&&Array.isArray(rec.actual.main)&&Array.isArray(rec.actual.extra)?storedAuditHTML(rec):`<div class="item"><strong>当前无法结算</strong><p>${esc(view.reason)}</p><p class="small">没有真实目标期开奖时，不生成模拟成绩。仓库可能晚于公告更新时间。</p></div>`));
 if(view.audit&&Array.isArray(rec.compoundPicks)){const html=rec.compoundPicks.map(p=>{const ok=templateCoverage(p,view.actual),sameSingle=rec.picks?.find(x=>x.mode===p.mode),contains=!!sameSingle&&sameSingle.main.every(n=>p.main.includes(n))&&sameSingle.extra.every(n=>p.extra.includes(n));return `<tr><td>${esc(MODE_NAMES[p.mode]||p.mode)}</td><td>${ok.mainHits}+${ok.extraHits}</td><td>${ok.jackpot?'是':'否'}</td><td>${contains?'是':'否（旧算法）'}</td></tr>`}).join('');box.innerHTML+=`<div class="v17-scroll"><h4>赛前锁定复式审计</h4><table><thead><tr><th>复式研究员</th><th>候选球覆盖</th><th>一等奖</th><th>包含对应单式</th></tr></thead><tbody>${html}</tbody></table></div><p class="small">复式主区覆盖命中数不是实际中奖注数。只有主区所有号码和后区所有号码同时覆盖，才有一等奖组合。</p>`}}
function renderOptions(){const c=context(),base=el('v17Coverage'),selector=el('v17Mode');if(!base)return;const rows=c.rows,game=c.game;const opts=templateOptions(game);let summary=`<p class="small">${names[game]}固定预算对照：两种结构都是${opts[0].bets}注、${opts[0].cost}元，一等奖概率都为${pct(opts[0].probability)}（约1/${Math.round(opts[0].oneIn).toLocaleString('zh-CN')}）。选择不同结构仅改变前区和后区的覆盖取舍。</p>`;if(current69(c.issue68?.record)||game==='dlt'||!c.issue68?.canRecommend){
 if(!c.issue68?.canRecommend){base.innerHTML=summary+'<p>'+esc(c.issue68?.message68||'本期原档待核对。')+'</p>';return;}
 const primary=c.issue68.record?.compoundPicks?.find(x=>x.mode===(current69(c.issue68.record)?'analyst':selector.value));
 if(!primary||audit68(game,rows[0],primary).hold){base.innerHTML=summary+'<p>该复式未通过发布检查，暂停展示。</p>';return;}
 if(current69(c.issue68?.record)){
  base.innerHTML='<p>本期使用同一组 V18.69 主复式。此处只展示原档，不生成第二组备选。</p><p>'+esc(fmt(primary.main))+' + '+esc(fmt(primary.extra))+'</p><p>'+primary.bets+' 注，基本投注一倍 '+primary.cost+' 元，未含三张单式。</p>'+link69(game)
  return
 }
}if(rows.length<30){base.innerHTML=summary+'<p class="small">历史数据不足，不能生成候选。</p>';return}try{const mode=selector.value,primary=game==='dlt'?c.issue68.record.compoundPicks.find(x=>x.mode===mode):makeCompoundV15(rows,game,mode,{window:120,search:360}),alternative=deterministicAlternatives(game,primary,rows);const blocks=[primary,alternative];summary+=blocks.map((x,i)=>audit68(game,rows[0],x).hold?'<p>该结构未通过发布检查，暂停展示。</p>':`<article class="v17-variant"><strong>${i===0?'默认复式':'同成本备选'}：${x.main.length}+${x.extra.length}</strong><p>${esc(fmt(x.main))} + ${esc(fmt(x.extra))}</p><p class="small">${opts[i].bets}注 / ${opts[i].cost}元。${i?'不预设偏好，仅展示另一种覆盖结构。':'沿用当前研究员的主复式生成方式。'}</p></article>`).join('');base.innerHTML=summary+'<p class="small">两种方案互为比较，不叠加进入预算；备选结构不是已公开锁定的实盘记录，也不会自动购买。</p>'}catch(e){base.innerHTML=summary+'<p class="small">候选生成失败：'+esc(e.message)+'</p>'}}
function renderAll(){renderReview();renderOptions()}
function init(){if(!el('v17Record'))return;el('v17Record').addEventListener('change',renderReview);el('v17Mode').addEventListener('change',renderOptions);el('v17Refresh').addEventListener('click',renderAll);document.querySelector('[data-page="review"]')?.addEventListener('click',renderAll);document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>setTimeout(renderAll,30)));window.renderV17Review=renderAll;renderAll()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

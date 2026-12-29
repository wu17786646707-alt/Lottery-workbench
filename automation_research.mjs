#!/usr/bin/env node
import {paired74} from './paired74.mjs'
import {track73,serialize73} from './trial73.mjs'
import {RULE75,release75,makeRecord75,verify75} from './records75.js'
import {RULE69,release69,makeRecord69,verify69} from './records69.js'
import {review68} from './guard68.js'
import {lock63,verify63} from './state63.js'
import {lock62,verify62} from './model62.js'
import {freeze60,verify60} from './method60.js'
import {freeze59,verify59} from './bridge59.js'
import {freeze58,check58,saved58,start58} from './archive58.js'
import {start57,saved57,freeze57,check57} from './archive57.js'
import {RULE56,decide56,release56,verify56,sets56} from './live56.js'
import {snapshot55,verify55} from './near55.js'
import {RULE51,diagnose51} from './retain51.js'
import {snapshot53,checkArchive53} from './lab53.js'
import {tally52,add52} from './gate52.js'
import {RULE52,check52} from './live52.js';
import {RULE54 as JOINT,decide54,verify54,check54} from './live54.js';
/**
 * Public, deterministic A/B/C research log. This does not upload private iPhone records.
 * Runs in GitHub Actions BEFORE the target drawing, and commits predictions to Git history.
 * No prediction is invented for past draws. Historical backtests remain separate.
 */
import fs from 'node:fs';

import {stageHits} from './joint-rule.js';

import {acceptedFactor} from './joint-config.js';
import {drawDeadline} from './issue-context.js';
import {modes, stagedResearch, processPolicy} from './selection-engine.js';
import {hit, scoreLabel, compoundHit, historicPatterns} from './engine.js';
import {pickV15,makeCompoundV15,MW_POLICY} from './multiwindow.js';
import {GAMES, POLICY, hash} from './core.js';
import {settledAudit} from './evidence.js';

const HISTORY='history.json', OUTPUT='research.json', HEALTH='health.json';
const SCHEDULE={ssq:[0,2,4],dlt:[1,3,6]}; // UTC weekday for Beijing calendar date (Sun=0); holidays excluded
const MODES=['analyst','veteran','trend','random'];
const briefShape=p=>p?{target:p.target,reason:p.reason,empirical:{sample:p.empirical?.sample,commonZones:p.empirical?.commonZones?.slice(0,3)}}:null;
const CN_DATE=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
function cndate(at){const p=CN_DATE.formatToParts(at);const m=Object.fromEntries(p.filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return `${m.year}-${m.month}-${m.day}`;}
function weekday(day){return new Date(day+'T12:00:00Z').getUTCDay();}
function dateAdd(day,n){return new Date(Date.parse(day+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);}
function nextScheduled(game,now){
 const local=cndate(now);
 for(let i=0;i<8;i++){
  const day=dateAdd(local,i);
  if(SCHEDULE[game].includes(weekday(day))&&now.getTime()<drawDeadline(game,day))return day;
 }
 return null;
}
function latestExpectedDraw(game,now){
 const local=cndate(now),hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',hourCycle:'h23'}).format(now));
 let day=local;
 if(hour<22 || !SCHEDULE[game].includes(weekday(local)))return previousScheduled(game,local);
 return day;
}
function previousScheduled(game,target){let day=target;for(let i=0;i<9;i++){day=dateAdd(day,-1);if(SCHEDULE[game].includes(weekday(day)))return day;}return null;}
function validated(raw,game){
 const rules=GAMES[game],seen=new Set(),out=[];
 for(const row of raw){
  if(!row||!/^20\d{5}$/.test(String(row.issue))||!/^20\d\d-\d\d-\d\d$/.test(String(row.date)))throw Error(game+': invalid date/issue');
  if(seen.has(row.issue))throw Error(game+': repeated issue '+row.issue);seen.add(row.issue);
  for(const [field,count,max] of [['main',rules.mainCount,rules.mainMax],['extra',rules.extraCount,rules.extraMax]]){
   const a=row[field];if(!Array.isArray(a)||a.length!==count||new Set(a).size!==count||a.some(n=>!Number.isInteger(n)||n<1||n>max))throw Error(game+': invalid '+field+' '+row.issue);
  }
  out.push(row);
 }
 return out.sort((a,b)=>b.issue.localeCompare(a.issue));
}
function summary(records,game){
 const rows=records.filter(x=>x.game===game),settled=rows.filter(x=>x.status==='settled');
 const byMode={};
 for(const mode of MODES){const vals=settled.map(x=>x.outcome?.[mode]).filter(Boolean);
  byMode[mode]={n:vals.length,meanMain:vals.length?+(vals.reduce((s,v)=>s+v.main,0)/vals.length).toFixed(3):null,meanExtra:vals.length?+(vals.reduce((s,v)=>s+v.extra,0)/vals.length).toFixed(3):null};
 }
 return {settled:settled.length,pending:rows.filter(x=>x.status==='pending').length,byMode};
}
export function run(now=new Date(),root='.'){
 const history=JSON.parse(fs.readFileSync(root+'/'+HISTORY,'utf8'));
 const outputPath=root+'/'+OUTPUT;
 let existing={schema:'lottery-public-research-v1',generatedAt:null,records:[],summary:{}};
 if(fs.existsSync(outputPath)){
  const old=JSON.parse(fs.readFileSync(outputPath,'utf8'));
  if(old?.schema!=='lottery-public-research-v1'||!Array.isArray(old.records)||
     (old.superseded!==undefined&&!Array.isArray(old.superseded)))throw Error('研究档案格式异常，拒绝覆盖')
  existing=old;
 }
 const records=existing.records;
 let previousHealth=null;try{previousHealth=JSON.parse(fs.readFileSync(root+'/'+HEALTH,'utf8'))}catch{}
 let changed=false;const diagnostics={},healthGames={},alerts=[];
 for(const game of Object.keys(GAMES)){
  const rows=validated(history[game]||[],game),target=nextScheduled(game,now);
  const priorExpected=latestExpectedDraw(game,now),latest=rows[0],crossCount=rows.filter(x=>x.verification==='cross-checked').length;
  const isFresh=Boolean(latest&&latest.date>=priorExpected);
  const priorSeen=previousHealth?.games?.[game];const firstObservedAt=latest?.issue&&priorSeen?.latestIssue!==latest.issue?now.toISOString():priorSeen?.firstObservedAt||null;
  const health={latestIssue:latest?.issue||null,latestDate:latest?.date||null,expectedBySchedule:priorExpected,
    sourceRows:rows.length,independentlyVerified:crossCount,sourceVerification:latest?.verification||'unknown',
    lastCheckAt:now.toISOString(),firstObservedAt,statusCode:isFresh?'on-schedule':'lagging',delayDays:latest?Math.max(0,Math.round((Date.parse(priorExpected+'T00:00:00Z')-Date.parse(latest.date+'T00:00:00Z'))/864e5)):null,
    freshness:isFresh?'最新开奖覆盖常规日程':'数据可能滞后（常规日程）',settlement:'尚无已到期提前记录',
    officialError:history.provenance?.[game]?.officialError||'',mirrorError:history.provenance?.[game]?.mirrorError||''};
  healthGames[game]=health;
  if(!isFresh)alerts.push(`${GAMES[game].name}：最新${latest?.date||'无数据'}，常规日程预期${priorExpected}；自动核对可能滞后`);
  if(health.officialError)alerts.push(`${GAMES[game].name} 官方独立核验失败：${health.officialError}`);
  diagnostics[game]={latest:rows[0]?.issue||null,target,readiness:'unknown'};
  if(rows.length<30){diagnostics[game].readiness='不足30期历史数据';continue;}
  // Resolve ONLY predictions previously placed in the repository on a prior run.
  for(const rec of records.filter(x=>x.game===game&&x.status==='pending')){
   const draw=rows.find(d=>d.issue>rec.baseIssue&&d.date===rec.targetDate);
   if(draw){
    if((rec.policy===RULE75||rec.joint?.rule===RULE75)&&
       (rows[rows.indexOf(draw)+1]?.issue!==rec.baseIssue||!verify75(rec,rows.slice(rows.indexOf(draw)+1)))){
     alerts.push(game+' 开奖评分原单与基期不一致，暂缓结算')
     continue
    }
    if((rec.policy===RULE69||rec.joint?.rule===RULE69)&&
       (rows[rows.indexOf(draw)+1]?.issue!==rec.baseIssue||!verify69(rec,rows.slice(rows.indexOf(draw)+1),records))){
     alerts.push(game+' 原始轮换记录与基期不一致，暂缓结算')
     continue
    }
    const outcome={};for(const p of rec.picks){outcome[p.mode]={main:hit(p.main,draw.main),extra:hit(p.extra,draw.extra)};}
    if(rec.joint)rec.jointHits=stageHits(rec.joint,draw);
    if(rec.joint?.rule===RULE52){
     check52(rec.joint,game)
     rec.outcomes52=tally52(draw,rec.joint.lab52.plans)
     rec.after52=add52(rec.joint.lab52.before,rec.joint.lab52.plans,draw)
    }
    if([RULE51,RULE52,JOINT,RULE56].includes(rec.joint?.rule)){
     rec.retention51={stages:diagnose51(rec.joint.stages,draw,rec.joint.exclusions),
       shadow:diagnose51([rec.joint.retention.shadow],draw)[0]};
    }
    rec.status='settled';rec.firstSettledAt=now.toISOString();rec.outcome=outcome;rec.actual={issue:draw.issue,date:draw.date,main:draw.main,extra:draw.extra,verification:draw.verification};
    if(rec.joint?.rule===JOINT){
      try{
       check54(rec.joint,game)
       rec.hits54=tally52(draw,rec.joint.lab54.sets)
       if(!verify54(rec,rows))throw Error('无法按原输入复算')
      }catch{
       delete rec.hits54
       rec.studyError54='开奖前记录未能按历史数据复核，本期不计入新旧对照'
       alerts.push(GAMES[game].name+' '+draw.issue+' '+rec.studyError54)
      }
    }
    if(rec.joint?.rule===RULE56){
     rec.hits54=tally52(draw,rec.joint.lab54.sets)
     rec.hits56=tally52(draw,sets56(rec.joint))
    }
    if(rec.study55){
     try{
      if(!rec.hits54)throw Error('主方案无法核对')
      rec.hits55=tally52(draw,rec.study55.plans)
      if(!verify55(rec,rows))throw Error('试验数据无法核对')
     }catch{
      delete rec.hits55
      rec.studyError55='短图及跨期频次试验未通过复核，本期不计入试验'
      alerts.push(GAMES[game].name+' '+draw.issue+' '+rec.studyError55)
     }
    }
    if(rec.joint?.rule===RULE56&&!verify56(rec,rows)){
     delete rec.hits56
     rec.studyError56='补位路径未能复核，本期不计入新旧对照'
     alerts.push(game+' '+draw.issue+' '+rec.studyError56)
    }
    if(saved57(rec)){
     try{rec.hits57=check57(rec,rows,true)}
     catch(e){
      delete rec.hits57
      rec.studyError57='V18.57 独立对照未通过复核，已排除'
      alerts.push(game+' '+draw.issue+' '+rec.studyError57)
     }
    }
    if(saved58(rec)){
     try{rec.hits58=check58(rec,rows,true)}
     catch(e){
      delete rec.hits58
      rec.studyError58='V18.58 未通过复核，暂停计分'
      alerts.push(game+' '+draw.issue+' '+rec.studyError58)
     }
    }
    if(game==='ssq'&&rec.study59){
     try{rec.hits59=verify59(rec,rows,true)}
     catch{
      delete rec.hits59
      rec.studyError59='V18.59 单式对照未通过复核，暂停计分'
      alerts.push(game+' '+draw.issue+' '+rec.studyError59)
     }
    }
    if(rec.study63){
     try{rec.grade63=verify63(rec,rows,true)}
     catch{delete rec.grade63;rec.error63='换号试算校验失败，本期只保留原单';alerts.push(game+' '+draw.issue+' '+rec.error63)}
    }
    if(rec.shape62){
     try{rec.grade62=verify62(rec,rows,true)}
     catch{
      delete rec.grade62
      rec.shapeError62='形态档核对失败，暂停形态计分'
      alerts.push(game+' '+draw.issue+' '+rec.shapeError62)
     }
    }
    if(rec.study60){
     try{rec.hits60=verify60(rec,rows,true)}
     catch{
      delete rec.hits60
      rec.studyError60='V18.60 独立试算未能复核，已排除'
      alerts.push(game+' '+draw.issue+' '+rec.studyError60)
     }
    }
    if(rec.study53){
     try{
      rec.hits53=tally52(draw,rec.study53.plans)
      checkArchive53(rec,rows,game)
     }catch(e){delete rec.hits53;rec.studyError53='试验记录无法复核，不计入前瞻统计'}
    }
    // Append derived audit upon actual settlement; never mutate the pre-draw pick arrays.
    try{const idx=rows.findIndex(r=>r.issue===rec.baseIssue);if(idx>=0)rec.audit=settledAudit(rec,rows[idx],rows[idx+1]||null,draw);}catch(e){rec.auditError='audit unavailable: '+e.message;}
    if(Array.isArray(rec.compoundPicks))rec.compoundOutcome=Object.fromEntries(rec.compoundPicks.map(p=>[p.mode,compoundHit({...p,game},draw)]));
    changed=true;
   }
  }
  const settled=records.filter(r=>r.game===game&&r.status==='settled').length;
  const overdue=records.filter(r=>r.game===game&&r.status==='pending'&&r.targetDate< cndate(now)).length;
  health.settlement=overdue?`${overdue}条到期记录尚未核对`:`已核对${settled}条，暂无逾期待核对记录`;
  if(overdue)alerts.push(`${GAMES[game].name}有${overdue}条到期研究记录尚未核对`);
  const prior=previousScheduled(game,target);
  if(rows[0].date!==prior){
   diagnostics[game].readiness=`已知最新开奖${rows[0].date}，按常规日程上期应为${prior}；可能停开或数据未更新，本轮不自动锁定`;
   continue;
  }
  const index=records.findIndex(r=>r.game===game&&r.targetDate===target);
  const priorRecord=records[index];
  if(priorRecord&&(priorRecord.status!=='pending'||Date.parse(priorRecord.createdAt)>now.getTime()))continue;
  // New and migrated records must take exactly the same path. Only replace
  // a verified, older, pending plan for the current pre-draw window. Keep the
  // original byte-for-byte (as JSON) apart from active and settled records.
  if(+now>=release69){
   const modern75=+now>=release75
   const policy=modern75?RULE75:RULE69, check=modern75?verify75:verify69, create=modern75?makeRecord75:makeRecord69
   const key=diagnostics[game]
   try{
    const pending=records.filter(r=>r.game===game&&r.status==='pending')
    if(pending.length!==(priorRecord?1:0)||pending[0]!==priorRecord||
       records.filter(r=>r.game===game&&r.targetDate===target).length>1)
      throw Error('同彩种有冲突或逾期待核对的记录')
    if(rows.length<60||+now>=drawDeadline(game,target)||rows.some(d=>d.date>=target))throw Error('日期或历史数据不符')
    if(priorRecord){
     const r=priorRecord
     if(r.baseIssue!==latest.issue||r.actual||r.outcome||r.firstSettledAt||!(Date.parse(r.createdAt)<=+now)||
        !r.id||records.filter(t=>t.id===r.id).length!==1)throw Error('原记录时间、基期或编号异常')
     if(r.policy===policy||r.joint?.rule===policy){
      if(!check(r,rows,records))throw Error('当前版本已有记录未通过核验')
      verify62(r,rows)
      key.readiness='已核对当前规则，同期不重复生成'
      health.activePlan={id:r.id,rule:r.policy,baseIssue:r.baseIssue,targetDate:target,createdAt:r.createdAt}
      continue
     }
     const migrated=modern75&&r.policy===RULE69&&r.joint?.rule===RULE69&&verify69(r,rows,records)
     if(migrated)verify62(r,rows)
     if((!migrated&&(r.policy!==RULE56||!verify56(r,rows)))||(existing.superseded||[]).some(t=>t.id===r.id))
       throw Error('无法确认旧版原档，保留待核对')
    }
    const fresh=create(game,rows,target,now,records)
    if(!check(fresh,rows,records)||records.some(r=>r.id===fresh.id))throw Error('新记录无法独立复算或编号重复')
    fresh.shape62=lock62(fresh,rows)
    verify62(fresh,rows)
    if(priorRecord){
     fresh.replaces={id:priorRecord.id,policy:priorRecord.policy,createdAt:priorRecord.createdAt}
     ;(existing.superseded??=[]).push(priorRecord)
     records[index]=fresh
    }else records.push(fresh)
    changed=true
    health.activePlan={id:fresh.id,rule:fresh.policy,baseIssue:fresh.baseIssue,targetDate:target,createdAt:fresh.createdAt}
    key.readiness=(modern75?'已按开奖历史评分，历史推荐不干预':'按旧版规则生成')+(priorRecord?'，原单另存':'')
   }catch(e){
    key.readiness='本期未能核对，保留历史，不回退旧规则。'+e.message
    alerts.push(game+' '+key.readiness)
   }
   continue
  }
  // Replay the historical policy only at historical timestamps.
  if(priorRecord?.revisionKey&&priorRecord.joint?.stages&&priorRecord.stagesByMode){
   diagnostics[game].readiness='已有开奖前锁定，保留原版';continue;
  }
  const modern=now.getTime()>=release56
  if(modern&&priorRecord){diagnostics[game].readiness='已有原始记录，不覆盖';continue}
  if(modern&&records.some(t=>t.game===game&&t.status==='pending')){diagnostics[game].readiness='前期记录待核对，暂缓新建';continue}
  const policy=modern?RULE56:processPolicy
  const revisionKey=hash(JSON.stringify([modern?RULE56:JOINT,acceptedFactor[game],policy,rows.map(d=>[d.issue,d.date,d.main,d.extra])]));
  if(priorRecord?.revisionKey===revisionKey){
   diagnostics[game].readiness='已采用当前策略和最新历史';continue;
  }
  if(rows.length<60){diagnostics[game].readiness='新建研究尚需60期连续历史';continue;}
  const decision=modern?decide56(rows,game,{records}):decide54(rows,game,{records});
  if(!modern)check54(decision.joint,game);
  const plans=Object.fromEntries(modes.map(mode=>[mode,stagedResearch(rows,game,mode,decision)]));
  const picks=MODES.map(mode=>{
   const pred=plans[mode]?.single ?? pickV15(rows,game,mode,{window:120,search:360});
   return {mode,label:scoreLabel[mode],main:pred.main,extra:pred.extra,snapshot:pred.snapshot,explanations:pred.explain,pattern:pred.pattern,summary:pred.summ.text,shapePlan:briefShape(pred.shapePlan),shapeActual:pred.shapeActual,softKills:pred.softKills};
  });
  const compoundPicks=['analyst','veteran','trend'].map(mode=>{
    const p=plans[mode].compound;
    return {mode,main:p.main,extra:p.extra,bets:p.bets,cost:p.cost,snapshot:p.snapshot,pattern:p.pattern,explanations:p.explain,summary:p.summ.text,shapePlan:briefShape(p.shapePlan),shapeActual:p.shapeActual,softKills:p.softKills};
  });
  const rec={joint:decision.joint,revisionKey,revision:(priorRecord?.revision??(priorRecord?1:0))+1,columnSourceByMode:Object.fromEntries(modes.map(m=>[m,plans[m].source])),goldByMode:Object.fromEntries(modes.map(m=>[m,plans[m].gold])),stagesByMode:Object.fromEntries(modes.map(m=>[m,plans[m].stages])),primaryCompoundMode:'analyst',compoundDecision:'A 提供主复式及单式，B、C 各提供一组单式。',id:hash(`${game}|${target}|${rows[0].issue}|${revisionKey}`),game,targetDate:target,baseIssue:rows[0].issue,
   createdAt:now.toISOString(),policy,window:rows.length,
   origin:"GitHub Actions public automation; not the user's private device records",status:'pending',picks,compoundPicks,featureSnapshot:{previousIssue:rows[0].issue,patternHistory:historicPatterns(rows,game,60),method:modern?'V18.56 主线保留，A 单式按补位规则选用。B 和 C 沿用原法。':'V18.54 主方案保留原大底并取消锁胆。B 按冷热配额选择大底和精选，C 只改缩水。三组均保留五项形态和副区独立选择。',policy}};
  for(const [i,mode] of modes.entries()){
    const expected=rec.joint.review.panel[i];
    const stored=[plans[mode].source,...plans[mode].stages];
    if(JSON.stringify(stored)!==JSON.stringify(expected))throw Error('研究员各层号码与展示不一致');
    for(const part of ['main','extra']){
      const pick=picks.find(p=>p.mode===mode);
      const compound=compoundPicks.find(p=>p.mode===mode);
      if(String(pick[part])!==String(expected[3][part]) || String(compound[part])!==String(expected[2][part]))
        throw Error('研究员存档与正式号码不一致');
    }
  }
  for(const [i,chain] of rec.joint.review.panel.entries()){
    if(!rec.joint.review.choices[i].gold.every(n=>chain[3].main.includes(n)))throw Error('金胆流失');
    for(const [j,stage] of chain.entries())for(const part of ['main','extra']){
      const values=stage[part];
      const parent=(modern&&!i&&j===3&&rec.joint.lab56.meta.replace)?rec.joint.lab56.path[2]:chain[j-1];
      if(new Set(values).size!==values.length || (j && values.some(n=>!parent[part].includes(n))))
        throw Error('分层号码不一致');
    }
  }
  // Invalid official tickets must never be published, including independently shaped researcher tickets.
  const officialStages=[...rec.joint.stages,...rec.picks.filter(p=>p.mode!=='random'),...rec.compoundPicks,
   ...Object.values(rec.columnSourceByMode),...Object.values(rec.stagesByMode).flat()];
  for(const part of ['main','extra']){
   const banned=rec.joint.exclusions[part].map(x=>x.number);
   if(officialStages.some(t=>t[part].some(n=>banned.includes(n))))throw Error('正式排除号码出现在待发布候选中');
  }
  // Lock the same-size comparison pool without changing the live tickets.
  rec.shadow51=decision.joint.retention.shadow;
  // Only attach a study to an entirely new, timed pre-draw lock. Never backfill.
  if(index<0 && now.getTime()<drawDeadline(game,target) && now.getTime()>=drawDeadline(game,rows[0].date)){
   if(modern&&now.getTime()>=Date.parse('2026-12-25T15:00:00+08:00')){
    if(now.getTime()>=Date.parse('2026-12-25T16:45:00+08:00')){
     try{rec.study63=lock63(rec,rows);verify63(rec,rows)}
     catch{delete rec.study63;rec.error63='换号试算无法留档，原单保留';alerts.push(game+' '+rec.baseIssue+' '+rec.error63)}
    }
    try{rec.shape62=lock62(rec,rows);verify62(rec,rows)}
    catch{
     delete rec.shape62
     rec.shapeError62='未能保存本期形态，保留原单'
     alerts.push(game+' '+rec.baseIssue+' '+rec.shapeError62)
    }
   }
   try{
    rec.study55=snapshot55(rows,game,decision.joint)
    if(!verify55(rec,rows,false))throw Error('短图试验复算失败')
   }catch(e){delete rec.study55;rec.studyError55='短图试验没有建立，保留主方案'}
   if(modern&&now.getTime()>=start57&&!saved57(rec)){
    try{
     rec.study57=freeze57(rec,rows,decision,rec.createdAt)
     check57(rec,rows)
    }catch(e){
     delete rec.study57
     rec.studyError57='V18.57 未建立独立记录，原方案保留'
     alerts.push(game+' '+target+' '+rec.studyError57)
    }
   }
   if(modern&&now.getTime()>=start58&&!saved58(rec)){
    try{
     rec.study58=freeze58(rec,rows,decision,rec.createdAt)
     check58(rec,rows)
    }catch(e){
     delete rec.study58
     rec.studyError58='未能保存 V18.58 对照，保留原单'
     alerts.push(game+' '+target+' '+rec.studyError58)
    }
   }
   if(modern&&game==='ssq'&&rec.baseIssue>='2026148'&&rec.study58){
    try{
     rec.study59=freeze59(rec,rows,decision)
     verify59(rec,rows)
    }catch{
     delete rec.study59
     rec.studyError59='未能保存 V18.59 独立对照，原单不变'
     alerts.push(game+' '+target+' '+rec.studyError59)
    }
   }
   if(modern&&rec.study58&&rec.baseIssue>=(game==='ssq'?'2026148':'2026147')&&now.getTime()>=Date.parse('2026-12-25T00:00:00+08:00')){
    try{
     rec.study60=freeze60(rec,rows,decision)
     verify60(rec,rows)
    }catch{
     delete rec.study60
     rec.studyError60='V18.60 同金额对照未建立，原单保留'
     alerts.push(game+' '+target+' '+rec.studyError60)
    }
   }
   try{
    rec.study53=snapshot53(rows,game,decision.joint.lab52.plans.A)
    checkArchive53(rec,rows,game,false)
   }catch(e){delete rec.study53;rec.studyError53='试验记录未通过校验'}
  }
  if(!(modern?verify56(rec,rows):verify54(rec,rows)))throw Error(policy+' 新记录无法在开奖前复现')
  if(index<0)records.push(rec);else records[index]=rec;
  changed=true;diagnostics[game].readiness='新建公开候选，待工作流提交到 GitHub';
 }
 // Retain the exact record for subsequent settlement. Never replace a held
 // record or expose its individual numbers in the status feed.
 const current=records.filter(r=>r.game==='dlt'&&r.status==='pending'&&r.baseIssue===healthGames.dlt?.latestIssue)
 if(current.length){
  const gate=review68(current.length===1?current[0]:null,validated(history.dlt||[],'dlt'))
  healthGames.dlt.publication68=gate
  if(gate.hold){
   diagnostics.dlt.readiness='仅保留研究原档，暂停当期自动方案。'+gate.reasons.join(' ')
   alerts.push('大乐透 '+diagnostics.dlt.readiness)
  }
 }
 // Track only verified pre-draw decisions. Never overwrite a published ticket.
 try{
  const result=track73(existing.trial73,history,records,healthGames,now,existing.superseded||[])
  if(result.changed){existing.trial73=result.state;changed=true}
  const fixed=paired74(existing.paired74,result.state,history,healthGames,now,result.errors)
  if(fixed.changed){existing.paired74=fixed.state;changed=true}
  alerts.push(...fixed.alerts)
  for(const [g,message] of Object.entries(result.errors))alerts.push(g+' 对照暂停 · '+message)
 }catch(e){alerts.push('对照登记暂停 · '+e.message)}
 // Only append true before-the-draw records, no retrospective insertion.
 existing.records=records;existing.summary=Object.fromEntries(Object.keys(GAMES).map(g=>[g,summary(existing.records,g)]));
 existing.diagnostics=diagnostics;
 const health={schema:'lottery-health-v1',generatedAt:now.toISOString(),games:healthGames,alerts,
  note:'绿色任务仅说明代码执行成功。数据时效、独立核验和研究核对需要分别检查；常规开奖日可能遇到假期调整。'};
 fs.writeFileSync(root+'/'+HEALTH,JSON.stringify(health,null,2)+'\n');
 for(const alert of alerts)console.warn('::warning::'+alert);
 // Update timestamp only when a real change happened; no daily meaningless commits.
 if(changed||!fs.existsSync(outputPath)){
  existing.generatedAt=now.toISOString();fs.mkdirSync(root,{recursive:true});
  fs.writeFileSync(outputPath,serialize73(existing)+'\n');
 }
 return {changed,diagnostics,summary:existing.summary};
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 try{const r=run(process.env.TEST_NOW?new Date(process.env.TEST_NOW):new Date(),process.env.LOTTERY_ROOT||'.');console.log(JSON.stringify(r,null,2));}
 catch(e){console.error('Auto research failed:',e.message);process.exitCode=1;}
}

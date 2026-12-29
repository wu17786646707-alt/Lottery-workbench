import {RULE75,release75} from './source75.js'
import {RULE69,release69} from './source69.js'
import {review68} from './guard68.js'
/** V17.2: explicit, read-only draw-vs-research identity.
 * No invented official target issues; the issue after the base is an estimate.
 * Never classifies a record as a future pick when its target draw may already have occurred.
 */
const DOW={ssq:new Set([0,2,4]),dlt:new Set([1,3,6])};
export const chinaDate=(now=new Date())=>new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
export const chinaHour=(now=new Date())=>{const t=new Date(now.getTime()+8*3600000);return t.getUTCHours()+t.getUTCMinutes()/60};
export function drawDeadline(game,date){
 return Date.parse(date+'T'+(game==='ssq'?'21:15':'21:25')+':00+08:00');
}
export function nextRegularDate(game,baseDate){
 if(!DOW[game]||!/^20\d{2}-\d{2}-\d{2}$/.test(baseDate||''))return null;
 const d=new Date(baseDate+'T00:00:00Z');if(Number.isNaN(d.getTime()))return null;
 for(let i=1;i<=8;i++){d.setUTCDate(d.getUTCDate()+1);if(DOW[game].has(d.getUTCDay()))return d.toISOString().slice(0,10)}
 return null;
}
export function tentativeIssue(baseIssue,targetDate){
 if(!/^20\d{5}$/.test(baseIssue||''))return null;
 const prevYear=Number(baseIssue.slice(0,4)),seq=Number(baseIssue.slice(4));
 if(!seq||seq>365)return null;
 const yr=Number(String(targetDate||'').slice(0,4));
 if(yr===prevYear)return String(prevYear)+String(seq+1).padStart(3,'0');
 if(yr===prevYear+1)return String(yr)+'001';
 return null;
}
export function recordStage(rec,now=new Date()){
 if(!rec)return 'unknown';
 if(rec.status==='settled')return 'settled';
 const day=chinaDate(now),hour=chinaHour(now);
 if(rec.targetDate<day||(rec.targetDate===day&&(rec.game?now.getTime()>=drawDeadline(rec.game,day):hour>=22.5)))return 'overdue';
 if(rec.targetDate===day)return 'today';
 return 'future';
}
export function scheduleContext(game,rows=[],publicLog=null,now=new Date()){
 const latest=rows?.[0]||null,day=chinaDate(now);if(!latest)return {game,latest:null,baseIssue:null,targetDate:null,targetIssue:null,stage:'missing',canRecommend:false,day,source:'none',record:null};
 const locked=(publicLog?.records||[]).filter(r=>r.game===game&&r.status==='pending'&&r.baseIssue===latest.issue&&r.targetDate>latest.date).sort((a,b)=>a.targetDate.localeCompare(b.targetDate))[0]||null;
 const targetDate=locked?.targetDate||nextRegularDate(game,latest.date);
 const targetIssue=tentativeIssue(latest.issue,targetDate);
 const clockStage=recordStage({game,targetDate,status:'pending'},now);
 const stage=clockStage==='overdue'?'overdue':clockStage;
 return {game,latest,baseIssue:latest.issue,baseDate:latest.date,targetDate,targetIssue,
  day,stage,canRecommend:stage==='future'||stage==='today',
  source:locked?'github-lock':'schedule-estimate',record:locked,
  issueEstimated:true};
}
// Historical renderers through 18.54 use the draw clock alone. Every live
// entry point must pass the release decision as well as the draw clock.
export function issueContext(game,rows=[],publicLog=null,now=new Date()){
 const c=scheduleContext(game,rows,publicLog,now)
 // Old schedules are still replayable. Never present a stale local plan as the active policy.
 const expected=+now>=release75?RULE75:RULE69
 if(+now>=release75&&c.canRecommend&&(!c.record||publicLog.records.filter(x=>x.game===game&&x.status==='pending').length!==1))
   return {...c,canRecommend:false,record:null,update70:'未取得唯一本期记录，请同步后再核对。'}
 if(+now>=release69&&c.canRecommend&&c.record&&
   (c.record.policy!==expected||c.record.joint?.rule!==expected||Date.parse(c.record.createdAt)>+now||
    c.targetDate!==nextRegularDate(game,c.baseDate))){
  return {...c,canRecommend:false,record:null,update70:'本期尚未同步到当前选号规则。请点同步，旧档仅供核对。'}
 }
 if(game!=='dlt'||!c.record)return c
 const pending=publicLog.records.filter(r=>r.game===game&&r.status==='pending'&&r.baseIssue===c.baseIssue)
 const publication68=review68(pending.length===1?c.record:null,rows)
 return {...c,publication68,canRecommend:c.canRecommend&&!publication68.hold}
}
export const fmtTarget=c=>c.targetDate?`${c.targetIssue?`预计第${c.targetIssue}期`:'期号待确认'}（${c.targetDate}）`:'期次待确认';
export const fmtBase=c=>c.latest?`第${c.baseIssue}期（${c.baseDate}，已开奖）`:'尚无已收录的历史开奖';
export function statusText(c){
 if(c.stage==='missing')return '暂无可信历史基准，暂停下一期选号';
 if(c.stage==='overdue')return '目标开奖时间已过、但最新结果尚未同步；暂停下一期选号，请先刷新开奖数据';
 if(c.update70)return c.update70
 if(c.publication68?.hold)return '本期暂停展示自动方案。'+c.publication68.reasons.join(' ')
 if(c.stage==='today')return '预计今天开奖；请在截止时间前核验官方安排';
 if(c.stage==='future')return '预计未来开奖；具体期次及日期请以官方公告为准';
 return '目标期次状态尚未确认';
}

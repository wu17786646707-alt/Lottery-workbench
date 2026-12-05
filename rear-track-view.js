import {pad,numsText,escapeHTML} from './core.js';
import {rearTrack,trackNames,trackRule,countHits,samePair} from './rear-track.js';
import {consecutive} from './chart-patterns.js';

const fmt=ns=>numsText(ns)||'—';
const rate=(n,d)=>d?(100*n/d).toFixed(2)+'%':'—';
const table=(heads,rows)=>'<div class="pattern-table"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';

// Show the frozen published pool when present, including historic tie breaks.
export function forPlan(game,past,plan){
  const pool=plan.stages[2].extra,base=plan.stages[3].extra,limit=game==='ssq'?1:2;
  if(pool.length!==limit+1||base.length!==limit||!base.every(n=>pool.includes(n)))return null;
  const order=plan.rearEvidence?.map(r=>r[0])??[];
  const ranked=[...order.filter(n=>base.includes(n)),...base].filter((n,i,ar)=>ar.indexOf(n)===i);
  return rearTrack(past,game,[...ranked,...pool.filter(n=>!base.includes(n))]);
}
function trailChart(game,past,trial,title,actual,size) {
  const dlt=game==='dlt',max=dlt?12:16,history=past.slice(0,size).reverse();
  const width=Math.max(410,history.length*37+85),height=172,left=32,right=width-36;
  const x=i=>left+(right-left)*i/history.length,y=n=>140-(n-1)*110/(max-1);
  const ink=['#80d9d2','#ffcc78'];
  let svg=[1,Math.ceil(max/2),max].map(n=>'<path d="M25 '+y(n)+'H'+right+'" stroke="#496172"/><text x="2" y="'+(y(n)+4)+'">'+pad(n)+'</text>').join('');
  for(let j=0;j<(dlt?2:1);j++){
    let prev=null;
    history.forEach((r,i)=>{
      const n=[...r.extra].sort((a,b)=>a-b)[j];
      if(prev&&consecutive([history[i-1]],1,r))svg+='<line x1="'+x(i-1)+'" y1="'+y(prev)+'" x2="'+x(i)+'" y2="'+y(n)+'" stroke="'+ink[j]+'" stroke-width="2"/>';
      svg+='<circle cx="'+x(i)+'" cy="'+y(n)+'" r="3.6" fill="'+ink[j]+'"><title>'+escapeHTML(r.issue)+' · '+pad(n)+'</title></circle>';
      if(j===0&&(i===0||i===history.length-1||i%5===0))svg+='<text x="'+x(i)+'" y="165" text-anchor="middle">'+escapeHTML(r.issue.slice(-3))+'期</text>';
      prev=n;
    });
  }
  const end=history.length;
  svg+='<path d="M'+x(end)+' 20V147" stroke="#9cadbe" stroke-dasharray="3 3"/><text x="'+x(end)+'" y="165" text-anchor="middle">目标期</text>';
  for(const n of trial.pick)svg+='<circle cx="'+x(end)+'" cy="'+y(n)+'" r="7" fill="none" stroke="#ffd282" stroke-width="2"><title>走势对照 '+pad(n)+'</title></circle>';
  for(const n of actual?.extra??[])svg+='<circle cx="'+x(end)+'" cy="'+y(n)+'" r="3.5" fill="#fff"><title>实际 '+pad(n)+'</title></circle>';
  return '<div class="pattern-scroll rear-trail" tabindex="0" aria-label="后区走势图可横向滑动"><svg class="pattern-svg" style="min-width:'+width+'px" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="后区实际走势与目标期 '+escapeHTML(title)+'">'+svg+'</svg></div>';
}
export function trackPanel(game,past,trial,actual,title,size,saved){
  if(!trial)return '<p>该期没有可按当前缩水规格核对的复式记录。</p>';
  const dlt=game==='dlt',label=dlt?'后区':'蓝球',official=trial.alternatives[0].nums;
  const all=trial.alternatives.map(a=>[fmt(a.nums),...(dlt?[a.pair?'有':'—']:[]),a.marks,samePair(a.nums,official)?'正式单式':'—',samePair(a.nums,trial.pick)?'走势对照':'—',...(actual?[countHits(a.nums,actual.extra)]:[])]);
  const trails=trial.paths.map(p=>{
    const coords=(p.arms??[p.points]).map(arm=>arm.map(([n,t])=>(t===0?escapeHTML(title):escapeHTML(past[-t-1].issue))+'期 '+pad(n)).join(' → ')).join(' ／ ');
    return '<li>'+trackNames[p.kind]+' · '+coords+'</li>';
  });
  const verdict=trial.repeat?'<p><b>正式后区与上期整对重复。</b> 保留第一名、换第三名的同池对照为 '+fmt(trial.avoid)+'。</p>':'';
  return '<section class="rear-track" aria-label="后区走势与缩水"><h3>'+label+'走势与缩水</h3><p>上期 '+fmt(trial.previous)+'　复式池 '+fmt([...trial.rankedPool].sort((a,b)=>a-b))+'　正式单式 <b>'+fmt(official)+'</b>（'+(saved?'公开记录':'现行规则重算')+'）</p>'+verdict+
   '<p>'+ (dlt?'蓝绿线连接各期小号，金线连接各期大号。':'蓝绿线连接各期实际蓝球。')+'末列空心圈为走势对照，开奖后白点为实际落点。</p>'+trailChart(game,past,trial,title,actual,size)+
   table(['池内组合',...(dlt?['整对轨迹']:[]),'有轨迹的单号数','正式','对照',...(actual?['命中数']:[])],all)+
   '<details><summary>查看取舍依据与逐条路径（'+trails.length+' 条）</summary><p>'+trackRule+'</p>'+(trails.length?'<ul>'+trails.join('')+'</ul>':'<p>复式池内没有规则标记，沿用原顺序。</p>')+'</details></section>';
}
export function summarizeTracks(cases){
  const s={n:0,covered:0,official:0,track:0,changed:0,baseOnly:0,trackOnly:0,repeat:0,repeatBase:0,repeatTrack:0,repeatAvoid:0};
  for(const {shape,rear} of cases){
    const actual=shape.actual.extra,trial=rear.trial,base=rear.stages[3],was=samePair(base,actual),now=samePair(trial.pick,actual);
    s.n++;s.covered+=actual.every(n=>rear.stages[2].includes(n));s.official+=was;s.track+=now;s.changed+=!samePair(base,trial.pick);
    s.baseOnly+=was&&!now;s.trackOnly+=now&&!was;
    if(trial.repeat){s.repeat++;s.repeatBase+=was;s.repeatTrack+=now;s.repeatAvoid+=samePair(trial.avoid,actual);}
  }
  return s;
}
export function comparisonPanel(cases,game,raw){
  const s=summarizeTracks(cases),early=cases.filter(c=>c.shape.actual.date<'2021'),later=cases.filter(c=>c.shape.actual.date>='2021');
  const rows=(early.length && later.length?[['全部',s],['2020年底及以前',summarizeTracks(early)],['2021年起',summarizeTracks(later)]]:[['所选窗口',s]]);
  return '<h3>后区走势加入缩水后，逐期多留住了几个？</h3><p>同一期使用相同的复式池、相同的单式名额。两枚后区须全部命中才计一次。</p>'+
   table(['回放段','有效期','复式圈全','现行单式全中','走势对照全中','两者选号不同','只现行全中','只走势全中'],rows.map(([k,r])=>[k,r.n,r.covered,r.official,r.track,r.changed,r.baseOnly,r.trackOnly]))+
   (game==='dlt'?'<p>窗口内有 '+raw.total+' 对相邻期开奖，整对重开 '+raw.repeat+' 次（'+rate(raw.repeat,raw.total)+'）。具有30期历史的 '+s.n+' 期中，现行单式选回上期整对 '+s.repeat+' 次。</p>'+
     table(['仅看这 '+s.repeat+' 期','两枚全中'],[['保留现行原对',s.repeatBase],['同池按走势取舍',s.repeatTrack],['保留第一名，换第三名',s.repeatAvoid]]):'')+
   '<p>同池随机缩水时，双色球从两枚里取一枚，圈全后保留率为 1/2；大乐透从三枚里取两枚，为 1/3。每期的原池、两种选法和命中数见下方明细。</p>';
}

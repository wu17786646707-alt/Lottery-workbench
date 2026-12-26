import {current69,checked69} from './view69.js'
import {globalShapes} from './global-shapes.js';
import {polygonView} from './ticket-signals.js';
import {GAMES,mergeDraws,pad,escapeHTML as esc} from './core.js';
import {drawDeadline,issueContext} from './issue-context.js?v=18.68';
import {patternPlot} from './pattern-plot.js';
import {patternNames} from './chart-patterns.js';
import {independentRanks,recentComparisons,pointPaths,destination} from './signal-study.js';

const el=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const opts=items=>items.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
const numbers=ns=>ns.length?[...ns].sort((a,b)=>a-b).map(pad).join(' '):'—';
const signed=n=>n>0?'+'+n:String(n);
const table=(heads,rows)=>'<table><thead><tr>'+heads.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
let history,log,selection,view='compare';
function setChoices(game,part,issue,ball) {
  const cfg=GAMES[game],rows=history[game],ctx=issueContext(game,rows,log);
  el('part').innerHTML=opts([['main',cfg.mainName],['extra',cfg.extraName]]);
  el('part').value=part==='extra'?'extra':'main';
  const targets=rows.slice(0,120).map(r=>[r.issue,r.issue+' 期']);
  if(issue && !targets.some(([n])=>n===issue) && rows.some(r=>r.issue===issue))targets.push([issue,issue+' 期']);
  if(ctx.targetIssue) targets.unshift(['next',ctx.targetIssue+' 期 · 下期'+(ctx.canRecommend?'':'（待同步）')]);
  el('target').innerHTML=opts(targets);
  if(issue && targets.some(([value])=>value===issue))el('target').value=issue;
  if(!issue&&!ctx.canRecommend&&rows.length)el('target').value=rows[0].issue;
  if(issue && issue!=='next' && issue!==ctx.targetIssue && !targets.some(([value])=>value===issue)){
    el('target').insertAdjacentHTML('beforeend',opts([[issue,issue+' 期（未收录）']]));
    el('target').value=issue;
  }
  resetBalls(ball);
}
function resetBalls(ball) {
  const max=GAMES[el('game').value][el('part').value+'Max'];
  const list=Array.from({length:max},(_,i)=>[String(i+1),pad(i+1)]);
  el('ball').innerHTML=opts(list);
  if(list.some(([v])=>v===String(Number(ball))))el('ball').value=String(Number(ball));
}
function selectPeriod() {
  const game=el('game').value,part=el('part').value,window=Number(el('window').value);
  const rows=history[game],target=el('target').value;
  const index=target==='next'?-1:rows.findIndex(r=>r.issue===target);
  if(target!=='next'&&index<0){selection=null;el('panel').hidden=true;el('status').textContent='尚未收录指定期次，可切换至其他期次查看。';return;}
  const actual=index>=0?rows[index]:null,past=rows.slice(index+1);
  const ctx=issueContext(game,past,actual?null:log);
  const title=actual?.issue||ctx.targetIssue,date=actual?.date||ctx.targetDate;
  const ranks=independentRanks(past,game,part,window,actual);
  el('panel').hidden=true;selection=null;
  if(!ranks) {
    el('status').textContent='连续开奖不足 30 期，暂无可比排名。';return;
  }
  const hide68=!actual&&(!ctx.canRecommend||!ctx.record);
  const record=hide68?null:!actual?ctx.record:(log?.records||[]).filter(r=>r.game===game && r.baseIssue===past[0].issue && r.targetDate===date && r.joint && Date.parse(r.createdAt)<drawDeadline(game,date)).sort((a,b)=>(b.revision||1)-(a.revision||1)||Date.parse(b.createdAt)-Date.parse(a.createdAt))[0];
  if(!actual&&!ctx.canRecommend&&!record&&!ctx.publication68?.hold){el('status').textContent='开奖历史待同步，可切换到已开奖期查看。';return;}
  if(current69(record)&&!checked69(record,rows,log.records)){el('status').textContent='本期原档无法复核，请同步后查看。';return}
  selection={game,part,window,title,date,actual,past,ranks,plan:record?.joint,replay:recentComparisons(rows,game,part,window,Math.max(0,index))};
  el('status').textContent='目标 '+title+' 期 · 统计截至 '+past[0].issue+' 期'+(actual?' · 实际开奖 '+numbers(actual[part]):hide68?' · 仅显示历史统计':ctx.canRecommend?' · 待开奖':' · 已过开奖时间，结果待同步')+(record?' · 已匹配开奖前原单':' · 无匹配的开奖前原单');
  el('panel').hidden=false;renderRank();renderDetail();renderReplay();
}
function renderRank() {
  if(!selection)return;
  const {ranks,window,actual,part}=selection;
  const {topFrequency:f,topTrend:t}=ranks;
  const freqOnly=f.filter(n=>!t.includes(n)),trendOnly=t.filter(n=>!f.includes(n));
  for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
  const shape=view==='shape';
  el('shapeControls').hidden=!shape;
  const polygon=view==='polygon';
  el('polygonControls').hidden=!polygon;
  if(polygon){
    const {past,part,game,actual}=selection,max=GAMES[game][part+'Max'];
    selection.global??=globalShapes(past,part,max,true);
    el('rankTitle').textContent='全局四边形 · 用三个已知点推第四点';
    el('meaning').textContent='按期距和号码各一格计算几何关系。可跨 2 至 60 期。梯形按一组对边平行、长度比 1∶2 或 2∶1 推算。橙点为目标行，顶点图按局部范围缩放。';
    el('groups').innerHTML=polygonView(selection.global.groups,el('polygonKind').value,Number(el('polygonSpan').value),past.map(r=>r.issue),Number(el('ball').value),max,actual?.[part]);
    el('ranking').innerHTML='';return;
  }
  if(shape){
    const {past,title,game}=selection,kind=el('kind').value;
    const twoSteps=kind==='line'||kind==='turn';
    for(const opt of el('gap').options)opt.disabled=twoSteps&&Number(opt.value)>30;
    if(twoSteps&&Number(el('gap').value)>30)el('gap').value='30';
    const gap=Number(el('gap').value);
    const result=patternPlot({past,actual,title,part,max:GAMES[game][part+'Max'],kind,step:Number(el('step').value),gap,windowSize:Math.max(10, gap*(twoSteps?2:1)),historyLines:true,zoom:true,focus:0});
    el('rankTitle').textContent='从已开点看下一行落点';
    el('meaning').textContent='白点为开奖，绿色线为历史成形，虚线与空心圈为开奖前即可标出的目标。图形只按位置识别。';
    el('groups').innerHTML='<p><b>图形标记 '+result.marks.length+' 码</b>　'+numbers(result.marks)+'</p>'+
      (actual?'<p>落点命中　'+numbers(result.marks.filter(n=>actual[part].includes(n)))+'</p>':'');
    el('ranking').innerHTML=(part==='extra'&&game==='ssq'&&['v','inverted'].includes(kind)?'<p>单蓝每行只有一个点，此图形需要一行两个点，可改看斜连或折返。</p>':'')+result.html;
    return;
  }
  const titles={compare:'两种排名逐号对照',frequency:'按出现次数排名',trend:'按最近两段的变化排名'};
  const freqNote='频次看近 '+window+' 期出现次数。',trendNote='短期走势看最近 10 期次数减去此前 10 期次数。';
  const tieNote='同值并列名次，截取相同名额时按号码从小到大。';
  el('rankTitle').textContent=titles[view];
  el('meaning').textContent=(view==='frequency'?freqNote:view==='trend'?trendNote:freqNote+trendNote)+tieNote;
  let groups;
  if(view==='compare')groups=[['双方前 '+f.length+' 名共同入选',f.filter(n=>t.includes(n))],['仅频次入选',freqOnly],['仅走势入选',trendOnly]];
  else groups=[[view==='frequency'?'频次前 '+f.length+' 个':'走势前 '+t.length+' 个',view==='frequency'?f:t]];
  el('groups').innerHTML=groups.map(([label,ns])=>'<p><b>'+label+'</b>　'+numbers(ns)+'</p>').join('');
  const base=['号码'],freq=['频次名次','近 10 期','近 30 期'],trend=['走势名次','前 10 期','近 10 期','变化'];
  const heads=base.concat(view==='frequency'?freq:view==='trend'?trend:['频次名次','走势名次','近 '+window+' 期次数','短期变化'],actual?['开奖']:[]);
  const ordered=view==='frequency'?ranks.frequency:view==='trend'?ranks.trend:ranks.facts;
  el('ranking').innerHTML=table(heads,ordered.map(r=>{
    const link='<button type="button" class="link" data-number="'+r.n+'" aria-label="查看 '+pad(r.n)+' 详情">'+pad(r.n)+'</button>';
    const cols=view==='frequency'?[r.frequencyRank,r.ten,r.thirty]:view==='trend'?[r.trendRank,r.previous,r.ten,signed(r.change)]:[r.frequencyRank,r.trendRank,window===30?r.thirty:r.ten,signed(r.change)];
    return [link,...cols,...(actual?[actual[part].includes(r.n)?'开出':'—']:[])];
  }));
}
function renderDetail() {
  if(!selection)return;
  const {game,part,title,past,ranks,plan,actual,window}=selection;
  const n=Number(el('ball').value),r=ranks.facts.find(x=>x.n===n),matches=pointPaths(past,game,part,n);
  const seen=past.slice(0,30).reverse(),dates=seen.filter(d=>d[part].includes(n)).map(d=>d.issue);
  const params=new URLSearchParams({game,part,issue:actual?title:'next',focus:String(n)});
  const here=matches[0];if(here){params.set('kind',here.kind);params.set('gap',here.gap);params.set('step',here.step);}
  const paths=matches.map(p=>{
    const pts=p.points.map(([v,t])=>pad(v)+'（'+esc(t===0?title:past[-t-1].issue)+'）');
    return '<li>'+patternNames[p.kind]+' · '+pts.join(' → ')+'</li>';
  });
  el('detail').innerHTML='<p><b>'+pad(n)+'</b>　近 '+window+' 期频次第 '+r.frequencyRank+'，短期变化第 '+r.trendRank+'。主方案去向：'+destination(plan,part,n)+'。</p>'+
    '<p>最近 10 期 '+r.ten+' 次，此前 10 期 '+r.previous+' 次，变化 '+signed(r.change)+'。近 30 期 '+r.thirty+' 次，连续遗漏 '+(r.missLower?'至少 ':'')+r.miss+' 期。</p>'+
    '<div class="track" aria-hidden="true">'+seen.map(d=>'<i class="'+(d[part].includes(n)?'hit':'')+'"></i>').join('')+'</div>'+
    '<small>从左到右为最近 30 期，着色表示开出。出现期号：'+(dates.map(esc).join('、')||'无')+'。</small>'+
    '<p><b>图形落点</b>　'+(paths.length?paths.length+' 条路径指向此号':'在所检步长和期距内未标记此号')+'。按开奖前数据检查 1、2 格步长，逐期或隔一期。</p>'+
    (paths.length?'<details><summary>查看路径与期号</summary><ul class="paths">'+paths.join('')+'</ul></details>':'')+
    '<p><a href="./pattern-study.html?'+esc(params.toString())+'">在走势图上查看 '+pad(n)+'</a></p>';
}
function renderReplay() {
  const {replay:r,game,part,ranks}=selection,cfg=GAMES[game],k=ranks.topFrequency.length;
  const total=key=>r.reduce((sum,x)=>sum+x[key].length,0);
  el('replayNote').textContent='截至最近可核对期，'+r.length+' 期有连续训练数据。每期两种方法各从全号域取 '+k+' 个，不执行正式杀号。频次命中 '+total('frequencyHits')+' 球次，走势命中 '+total('trendHits')+' 球次；同名额均匀随机期望每期 '+(k*cfg[part+'Count']/cfg[part+'Max']).toFixed(2)+' 球。';
  el('replay').innerHTML=table(['期号','实际号码','按频次选','频次命中','按走势选','走势命中'],r.map(x=>[esc(x.issue),numbers(x.actual),numbers(x.frequency),numbers(x.frequencyHits),numbers(x.trend),numbers(x.trendHits)]));
}
async function json(file){const res=await fetch(file,{cache:'no-cache'});if(!res.ok)throw Error('读取失败');return res.json();}
async function start(){
  const [h,r]=await Promise.allSettled([json('./history.json'),json('./research.json')]);
  if(h.status==='rejected')throw Error('未能读取开奖历史，请刷新重试。');
  history=Object.fromEntries(Object.keys(GAMES).map(g=>[g,mergeDraws([],h.value[g],g).rows]));log=r.status==='fulfilled'?r.value:null;
  el('game').value=q.get('game')==='dlt'?'dlt':'ssq';
  if(q.get('window')==='10')el('window').value='10';
  if(['trend','frequency','shape','polygon'].includes(q.get('view')))view=q.get('view');
  setChoices(el('game').value,q.get('part'),q.get('issue'),q.get('ball'));
  el('game').onchange=()=>{setChoices(el('game').value,el('part').value,null,el('ball').value);selectPeriod();};
  el('part').onchange=()=>{resetBalls(el('ball').value);selectPeriod();};
  el('target').onchange=el('window').onchange=selectPeriod;
  el('ball').onchange=()=>{renderDetail();if(view==='polygon')renderRank();};
  for(const k of ['kind','step','gap','polygonKind','polygonSpan'])el(k).onchange=renderRank;
  document.querySelector('.views').onclick=e=>{const b=e.target.closest('[data-view]');if(b){view=b.dataset.view;renderRank();}};
  el('ranking').onclick=e=>{const b=e.target.closest('[data-number]');if(b){el('ball').value=b.dataset.number;renderDetail();el('ball').focus();}};
  selectPeriod();
}
start().catch(e=>{el('panel').hidden=true;el('status').textContent=e.message;});

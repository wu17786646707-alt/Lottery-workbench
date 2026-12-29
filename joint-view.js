import {draw75,current69,checked69,link69} from './view69.js'
import {review68} from './guard68.js';
import {shapes51} from './audit51.js'
import {notice48} from './view48.js';
import {compact47} from './combo47.js?v=18.48';
import {coverageSummary,decisionAudit,longView} from './coverage-view.js';
import {ticketSignals} from './ticket-signals.js';
import {choiceSummary} from './choice-summary.js';
import {poolReview} from './pool-review.js';
import {outerAudit} from './outer-audit.js';
import {traceHTML,rearRationale,removalDiagnosis,compoundComparison} from './shrink-audit.js';
import {escapeHTML} from './core.js';
import {tentativeIssue,recordStage} from './issue-context.js?v=18.75';
const esc=x=>escapeHTML(String(x));
const nums=a=>a.map(n=>String(n).padStart(2,'0')).join(' ')||'—';
const ticket=p=>nums(p.main)+' ＋ '+nums(p.extra);
const labels=['23 码大底','15 码池','联合复式','联合单式'];
const leadLabels=['A 数据派 · 主复式','A 数据派 · 单式','B 经验派 · 单式','C 走势派 · 单式'];
function leadTickets(plan){
  return [plan.stages[2],...plan.review.panel.map(chain=>chain[3])];
}
const plainTicket=s=>nums(s.main)+' + '+nums(s.extra);
function leadText(rec){
  const title=(rec.game==='ssq'?'双色球':'大乐透')+' '+(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate))+'期';
  return [title,...leadTickets(rec.joint).map((t,i)=>leadLabels[i]+'　'+plainTicket(t))].join('\n');
}
function leadCard(rec,rows,header,flow){
  const {joint:j,actual}=rec;
  const tickets=leadTickets(j);
  const hit=(t,i)=>actual?(i===0?' · 覆盖 ':' · 命中 ')+['main','extra'].map(k=>t[k].filter(n=>actual[k].includes(n)).length).join('＋'):'';
  const render=(t,i)=>{
    const balls=['main','extra'].map(key=>'<span class="lead-zone '+key+'">'+t[key].map(n=>
      '<span class="lead-ball'+(actual?.[key].includes(n)?' matched':'')+'">'+nums([n])+'</span>').join('')+'</span>');
    return '<div class="lead-ticket"><b>'+leadLabels[i]+hit(t,i)+'</b><div class="lead-numbers">'+balls.join('<span>＋</span>')+'</div></div>';
  };
  if(current69(rec)||j.five||j.retention){
    const draw=actual?'<p>实际开奖　'+ticket(actual)+'</p>':'';
    const singles=tickets.slice(1).map(plainTicket).join('\n');
    const copy='<div data-lead-tools><div class="inline-actions"><button data-lead-copy>复制三注单式</button><button data-joint-copy>复制整套</button><button data-joint-export>导出</button></div>'+
      '<small role="status"></small><details><summary>展开复制文本</summary><pre class="recordText50" data-joint-text>'+esc(leadText(rec))+'</pre></details>'+
      '<pre class="recordText50" data-singles hidden>'+esc(singles)+'</pre></div>';
    if(current69(rec)){
      const fee=rec.game==='ssq'?118:132
      const outline=['主大底','主精选'].map((label,i)=>'<p>'+label+'　'+ticket(j.stages[i])+hit(j.stages[i],i)+'</p>').join('')
      return '<article class="item lead-board">'+header+draw+outline+tickets.map(render).join('')+
        '<p>一套主复式与三张单式。共 '+(fee/2)+' 种不同整注，基本投注一倍 '+fee+' 元。</p>'+
        link69(rec.game,rec)+(actual?'':copy)+flow+'</article>'
    }
    const steps=j.review.panel.map((c,i)=>'<details><summary>'+'ABC'[i]+' 逐层核对</summary>'+c.map((u,k)=>'<p>'+['大底','精选',i?'个人小池':'主复式',j.retention?'最终单式':'独立单式'][k]+'　'+ticket(u)+hit(u,k===3?1:0)+'</p>').join('')+'</details>').join('');
    return '<article class="item lead-board">'+header+draw+tickets.map(render).join('')+(j.retention?'<details><summary>原选号规则的五项评分基准</summary>'+shapes51(rec.game,j)+'</details>':notice48(rec))+copy+(j.lab56?.meta.replace?'<p>A 单式从补位精选选取，不受主复式号码限制。对照小池不计额外投注。</p>':'')+(flow||steps)+
     (j.retention?'<p>'+(j.lab52?'B、C 为试验组。':'')+'三位研究员各自逐层选取，复式和三单合计覆盖 '+j.retention.distinct.unique+' 种不同整注。重复不多计。</p></article>':'<p>主复式 '+(rec.game==='ssq'?'56':'63')+' 注，三注另计。整注去重扩大不同结果的覆盖，历史形态无法保证中奖。</p></article>');
  }
  const selection=j.review.panel.map((chain,i)=>{
    const note=!j.review.choices&&j.review.alternatives[i]?' · 同票顺延至第 '+(j.review.alternatives[i]+1)+' 组':'';
    const changes=chain.slice(1).map((s,index)=>{
      const dropped=['main','extra'].map(key=>chain[index][key].filter(n=>!s[key].includes(n)));
      return '<p>'+['精选','缩小候选池','单式'][index]+'淘汰　'+dropped.map(nums).join(' ＋ ')+'</p>';
    }).join('');
    return '<details><summary>'+['A 数据派','B 经验派','C 走势派'][i]+' · 缩水过程'+note+'</summary>'+
      '<p>23 码　'+ticket(chain[0])+hit(chain[0],0)+'</p><p>15 码　'+ticket(chain[1])+hit(chain[1],0)+'</p>'+
      decisionAudit(j,actual,i)+changes+(actual?traceHTML(chain,actual):'')+'</details>';
  }).join('');
  const covered=tickets.slice(1).map((t,i)=>
    ['main','extra'].every(k=>t[k].every(n=>tickets[0][k].includes(n)))?'ABC'[i]:null
  ).filter(Boolean);
  const repeat=t=>nums(t.main.filter(n=>j.review.previous.includes(n)));
  const quiet=j.evidence.filter(e=>e[6]===0&&e[1]>0).map(e=>e[0]);
  const singles=tickets.slice(1).map(plainTicket).join('\n');
  return '<article class="item lead-board">'+header+
    (actual?'<p>实际开奖　'+ticket(actual)+'</p>':recordStage(rec)==='overdue'?'<p>等待开奖核对</p>':'')+
    tickets.map(render).join('')+
    notice48(rec)+compact47(rec,rows)+
    '<div data-lead-tools><div class="inline-actions"><button data-lead-copy>复制原三注单式</button><button data-joint-copy>复制原档全部</button><button data-joint-export>导出</button></div>'+
    '<small role="status"></small><details><summary>展开复制文本</summary><pre class="recordText50" data-joint-text>'+esc(leadText(rec))+'</pre></details>'+
    '<pre class="recordText50" data-singles hidden>'+esc(singles)+'</pre></div>'+
    '<p>'+covered.join('、')+' 单式已包含在主复式内。主复式共 '+(rec.game==='ssq'?'56 注 · 112 元':'63 注 · 126 元')+'。</p>'+
    flow+coverageSummary(j,actual)+longView(rec)+
    '<details><summary>三人如何取舍 · 逐层淘汰记录</summary>'+
    '<p>排除　'+nums(j.exclusions.main.map(x=>x.number))+' ＋ '+nums(j.exclusions.extra.map(x=>x.number))+
    '　A 金胆 '+nums(j.gold)+'</p><p>A 复式重号 '+repeat(tickets[0])+'　A 单式重号 '+repeat(tickets[1])+'</p>'+
    (j.review.choices?
      '<p>A、B、C 各自看近30期频次及两段10期变化，权重分别为55/45、50/50、35/65。30期内每类有效图形加半个名次，最多两个。精选到复式时，三区与奇偶系数 A、C 为0.325，B 为0.475。</p>'+
      '<p>A 主导复式和第一注。B 先比较首尾、跨度、和值和012路，再从个人复式内补位。C 可从个人15码池补位，优先取长周期类别多的未覆盖号，同数看综合分。每人最多替换一个重复非胆号。副区组合重复时，从自己的前四名中依次选未用组合。</p>':
      '<p>A 独立产生复式及单式。近30期频次和两段10期升降按55%与45%合分，再参考图形、三区和奇偶。B 在末轮比较龙头、凤尾、跨度、和值和012路与近30期的差异。C 优先考虑不同类别的图形交汇。若整注重复，按 A、B、C 顺序保留较早方案，后者从自己的候选组合顺延。</p>')+
    selection+'<p>近10期未出、近30期出现过　'+nums(quiet)+'</p><p>间隔8期图形标记　'+nums(j.review.interval)+'</p>'+
    '<p><a href="./signals.html?game='+rec.game+'&amp;issue='+esc(actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate))+'">频次与走势</a> · <a href="./stage-report.html">逐期回测</a> · '+
    '<a href="./pattern-study.html?game='+rec.game+'&amp;issue='+esc(actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate))+'">主区图形</a> · '+
    '<a href="./pattern-study.html?game='+rec.game+'&amp;part=extra&amp;sample=all&amp;issue='+esc(actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate))+'">副区图形</a></p>'+
    '<h4>A 数据派 · 主方案复盘</h4>'+choiceSummary(rec)+ticketSignals(j)+poolReview(rec,rows)+outerAudit(j,actual)+rearRationale(j)+
    (actual?removalDiagnosis(j,actual):'')+(rec.game==='dlt'?drawWindows(j):'')+'</details></article>';
}
export function jointText(rec){
 if(rec.joint?.lead)return leadText(rec);
 const j=rec.joint;
 return (rec.game==='ssq'?'双色球':'大乐透')+'　'+rec.targetDate+'　'+(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate))+'期\n'+
 '基准 '+rec.baseIssue+'　方案 '+rec.id+(j.exclusions?'\n正式排除　'+nums(j.exclusions.main.map(x=>x.number))+' ＋ '+nums(j.exclusions.extra.map(x=>x.number)):'')+'\n'+labels.map((n,i)=>n+'　'+ticket(j.stages[i])).join('\n')+'\n金胆　'+nums(j.gold);
}
function drawWindows(j){
 if(!j.gapDepth || ![j.evidence,j.rearEvidence].every(rows=>rows?.length && rows.every(r=>r.length>=8)))return '';
 return '<details><summary>大乐透逐号频次 · 近10／20／30期</summary><p>按号码排序，次数均截至本方案的基准期。</p>'+
 [j.evidence,j.rearEvidence].map((rows,i)=>'<h4>'+['前区','后区'][i]+'</h4><table><thead><tr><th>号码</th><th>10期</th><th>20期</th><th>30期</th><th>遗漏</th></tr></thead><tbody>'+
 [...rows].sort((a,b)=>a[0]-b[0]).map(([n,thirty,change,,,,ten,miss])=>'<tr>'+[nums([n]),ten,2*ten-change,thirty,(miss===j.gapDepth?'≥':'')+miss].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>').join('')+
 '<p><a href="./cooling-trial.html">短期降温逐期试验</a></p></details>';
}
function panelReview(plan,actual){
 const {review,stages}=plan;
 if(!review)return '';
 const comparison=review.comparison;
 const names=['A 数据派','B 经验派','C 走势派'];
 const hit=(s,index=3)=>actual?(index===3?' · 命中 ':' · 覆盖 ')+['main','extra'].map(k=>s[k].filter(n=>actual[k].includes(n)).length).join('＋'):'';
 const repeat=s=>s.main.filter(n=>review.previous.includes(n));
 const researcher=review.panel.map((chain,i)=>'<details><summary>'+names[i]+' · 单式 '+esc(ticket(chain[3]))+hit(chain[3])+'</summary>'+
   chain.map((s,j)=>'<p>'+labels[j]+'　'+esc(ticket(s))+hit(s,j)+'</p>').join('')+'</details>').join('');
 const cuts=stages.slice(1).map((stage,i)=>{
   const lost=stages[i].main.filter(n=>!stage.main.includes(n));
   const rear=stages[i].extra.filter(n=>!stage.extra.includes(n));
   const support=stages[i].main.map(n=>{
     const voters=review.panel.map((chain,j)=>chain[i+1].main.includes(n)?'ABC'[j]:'').join('');
     return esc(nums([n]))+' '+(voters||'—')+(lost.includes(n)?' 出局':' 保留')+(actual?.main.includes(n)?' ✓':'');
   });
   return '<details><summary>'+labels[i+1]+' · 重号 '+esc(nums(repeat(stage)))+'</summary>'+
    '<p>主区淘汰 '+esc(nums(lost))+' · 副区淘汰 '+esc(nums(rear))+'</p><p>'+support.join('　')+'</p></details>';
 }).join('');
 const union=[...new Set(review.panel.flatMap(c=>c[3].main))];
 const quiet=plan.evidence.filter(x=>x[6]===0 && x[1]>0).map(x=>x[0]);
 const demo=comparison?'<details><summary>等权对照试算 · 不计入正式战绩</summary>'+
   comparison.map((s,i)=>'<p>'+labels[i]+'　'+esc(ticket(s))+hit(s,i)+'</p>').join('')+'</details>':'';
 return '<section><b>联合取舍 · '+(review.live?'三人等权':'三人对照')+'</b><p>复式重号 '+esc(nums(repeat(stages[2])))+' · 单式重号 '+esc(nums(repeat(stages[3])))+'</p>'+
 '<p>'+(review.live?'正式方案':'正式方案沿用原有综合评分，以下投票只用于对照试算。对照方案')+'主区每票加半个名次，只计当前层。超过两个重号后，构造复式时新增重号减一个名次，组合比较再按超出个数扣分。金胆优先保留。副区单独排序。</p>'+
 demo+researcher+'<p>三人单式主区共覆盖 '+union.length+' 个不同号码。</p>'+cuts+
 '<details><summary>观察名单 · 全区扫描</summary><p>近10期未出、近30期出现过　'+esc(nums(quiet))+'</p>'+
 '<p>间隔8期的斜连、折返和V形　'+esc(nums(review.interval))+'</p><p>观察名单包含大底外号码，仅用于复核。每类图形加半个名次，累计最多两个名次。</p></details></section>';
}
export function jointCard(rec,rows=[],flow=''){
 if(!rec?.joint)return '<p>当前期次尚无公开联合记录。</p>';
 if(current69(rec)&&!checked69(rec,rows))return '<p>本期记录未通过复核。请同步最新数据后再查看。</p>';
 if(rec.game==='dlt'&&rec.status==='pending'&&(rows.length||rec.joint.lab56)){
  const check=review68(rec,rows);
  if(check.hold)return '<p>本期暂停展示自动方案。'+esc(check.reasons.join(' '))+'</p>';
 }
 const j=rec.joint,stages=j.stages,ssq=rec.game==='ssq',actual=rec.actual;
 const header='<p>'+esc(ssq?'双色球':'大乐透')+' · '+esc(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate))+' 期 · '+esc(rec.targetDate)+' · 基准 '+esc(rec.baseIssue)+' · 版本 '+esc(rec.revision||1)+'</p>';
 if(j.lead){
   const tag=draw75(rec)?'V18.75 · 按开奖评分':current69(rec)?'V18.69 · 历史轮换规则':j.lab56?'V18.56':j.lab54?'V18.54':j.lab52?'V18.52':j.retention?'V18.51':j.five?'V'+esc(j.five.v):j.review.choices?'V18.44':'V18.43';
   const identity=String(rec.id).startsWith('历史模拟')?'历史模拟':'记录 '+esc(rec.id||'');
   return leadCard(rec,rows,header+'<small>'+tag+' · '+identity+'</small>',flow);
 }
 const hit=(p,index)=>actual?(index===3?' · 命中 ':' · 覆盖 ')+p.main.filter(n=>actual.main.includes(n)).length+'＋'+p.extra.filter(n=>actual.extra.includes(n)).length:'';
 const line=i=>'<p><b>'+labels[i]+'</b>　'+esc(ticket(stages[i]))+hit(stages[i],i)+'</p>';
 const copy=jointText(rec);
 const bans=j.exclusions;
 const kill=bans?'<section><b>第一步 · 正式杀号</b><p>近30期各区排除出现次数最少的1个号，同频取小号。</p>'+
 ['main','extra'].map((k,i)=>'<p>'+['主区','副区'][i]+'　'+bans[k].map(x=>esc(nums([x.number]))+'（出现 '+esc(x.frequency)+' 次，遗漏 '+(x.lowerBound?'至少':'')+esc(x.miss)+' 期）'+(actual?(actual[k].includes(x.number)?' · 误杀':' · 未开出'):'')).join('、')+'</p>').join('')+'</section>':'';
 return '<article class="item">'+header+line(3)+line(2)+flow+panelReview(j,actual)+ticketSignals(j)+'<p>金胆 '+esc(nums(j.gold))+'　'+(ssq?'8＋2 · 56注／112元':'7＋3 · 63注／126元')+'</p>'+
 (actual?'<p>实际开奖　'+esc(ticket(actual))+'</p>':recordStage(rec)==='overdue'?'<p>目标时间已过，待开奖数据核对。</p>':'')+
 '<p><a href="./signals.html?game='+rec.game+'&amp;issue='+esc(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate)||'next')+'">频次与走势分开看</a> · <a href="./pattern-study.html?game='+(ssq?'ssq':'dlt')+'&amp;issue='+esc(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate)||'next')+'">看本期走势形状</a> · <a href="./pattern-study.html?game='+(ssq?'ssq':'dlt')+'&amp;part=extra&amp;sample=all&amp;issue='+esc(rec.actual?.issue||tentativeIssue(rec.baseIssue,rec.targetDate)||'next')+'">看本期后区走势与缩水对照</a></p>'+choiceSummary(rec)+kill+(ssq?'':drawWindows(j))+'<details><summary>比较长短窗口与逐球排名</summary>'+compoundComparison(j,actual)+'</details>'+poolReview(rec,rows)+outerAudit(j,actual)+rearRationale(j)+(actual?traceHTML(stages,actual)+removalDiagnosis(j,actual):'')+
 '<details><summary>查看 23 → 15 → 复式 → 单式的取舍</summary>'+line(0)+line(1)+
 '<p>A 提供'+(j.gapDepth?'近30期':'近30／120期')+'频次顺位，C 提供近10期相对前10期的趋势顺位。主区按55／45合分。'+(j.geometry?'再按独立图形类别微调排序，每类半个名次，最多两个名次。':'')+''+(j.review?.live?'15码阶段结构权重从0.95降至0.475，再按本层支持票取舍。':'B 用近30期三区、奇偶分布缩至15码。')+'下列两组同区竞争方案由长短两个窗口分别提出，并按两窗口的平均得分选取。</p>'+
 j.proposals.map((a,i)=>'<p>'+['30期','10期'][i]+'结构　'+esc(nums(a))+' · 得分 '+Number(j.merits[i]).toFixed(3)+(i===j.selected?' · 采用':'')+'</p>').join('')+
 '<p>最终在该复式内比较包含金胆的全部主区组合，按逐球合分和近30期三区、奇偶偏差取最高分。副区按频次／走势排序，双色球55／45，大乐透35／65。'+(j.geometry?'副区同样使用图形调整后的顺位。':'')+'</p>'+
 '<details><summary>主区和副区逐球入围顺位</summary>'+[j.evidence,j.rearEvidence].map((rows,k)=>'<h4>'+['主区','副区'][k]+'</h4><p>每行依次为排名、号码、近30期次数、短期次数变化、频次名次、趋势名次、综合分。'+(j.gapDepth?'末两列为近10期次数与连续遗漏期数。':'')+'</p>'+rows.map((r,i)=>esc([i+1,...r.map((v,k)=>k===7&&v===j.gapDepth?'≥'+v:v)].join('　'))).join('<br>')).join('')+'</details></details>'+
 '<details><summary>复制或导出本版联合记录</summary><p><button type="button" data-joint-copy>复制号码</button> <button type="button" data-joint-export>导出文本</button></p><pre data-joint-text class="recordText50">'+esc(copy)+'</pre><small role="status"></small></details></article>';
}
if(typeof document!=='undefined')document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-joint-copy],[data-joint-export],[data-lead-copy]');if(!btn)return;
 const panel=btn.closest('[data-lead-tools],details');
 const singles=btn.hasAttribute('data-lead-copy');
 const source=panel.querySelector(singles?'[data-singles]':'[data-joint-text]');
 const text=source.textContent,status=panel.querySelector('[role="status"]');
 if(singles||btn.hasAttribute('data-joint-copy')){
   try{await navigator.clipboard.writeText(text);status.textContent=singles?'三注已复制':'已复制本期方案';}catch{source.hidden=false;const details=source.closest('details');if(details)details.open=true;status.textContent='请长按下方原文复制。';}
 }else{
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
   a.href=url;a.download='工作台选号-'+text.split('\n')[0].replace(/\s+/g,'-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
 }
});

import {escapeHTML} from './core.js';
import {shapeNames} from './global-shapes.js';

const pad=n=>String(n).padStart(2,'0');
const list=a=>a.map(pad).join(' ');
const fmt=n=>n.toFixed(4);
const sign=n=>n>0?'+'+n:String(n);
const delta=n=>sign(Number(fmt(n)));
const diff=(a,b)=>a.filter(n=>!b.includes(n));
const titles=['大底','精选','复式','单式'];

function rankLine(rank,n,size){
  const index=rank.findIndex(f=>f.n===n);
  const edge=rank[size-1],next=rank[size],f=rank[index];
  const rival=index<size?next:edge;
  const tied=f.score===rival.score;
  const margin=Math.abs(f.score-rival.score);
  const gap=margin<.00005?'不足 0.00005':fmt(margin);
  const why=tied?'两号同分，小号优先。':'本号'+(index<size?'领先 ':'落后 ')+gap+' 分。';
  return '按初始排序取前 '+size+' 名，本号排第 '+(index+1)+'。'+(index<size?'首个落选号':'末位入选号')+
    ' '+pad(rival.n)+' 得 '+fmt(rival.score)+' 分，'+why;
}

function compareStep(steps,n){
  const chosen=steps.find(s=>s.order[0].n===n);
  const {order,step}=chosen||steps.at(-1);
  const idx=order.findIndex(f=>f.n===n);
  const me=order[idx],other=order[chosen?1:0];
  const equal=me.merit===other.merit;
  const factors=[['原分',me.score-other.score],['分区调整',me.zoneDelta-other.zoneDelta],['奇偶调整',me.oddDelta-other.oddDelta]];
  const changes=factors.filter(([,v])=>chosen?v>.000001:v<-.000001);
  const cause=changes.length===1?'决定取舍的是'+changes[0][0]+'。':changes.length>1?
    '影响最大的一项是'+changes.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0][0]+'。':'';
  const why=equal?'同分，小号优先。':'本号'+(chosen?'领先 ':'落后 ')+
    (Math.abs(me.merit-other.merit)<.00005?'不足 0.00005':fmt(Math.abs(me.merit-other.merit)))+' 分。'+cause;
  const detail=f=>pad(f.n)+'　原分 '+fmt(f.score)+'，'+(f.zone+1)+' 区调整 '+delta(f.zoneDelta)+
    '，奇偶调整 '+delta(f.oddDelta)+'，合计 '+fmt(f.merit)+'。';
  return '第 '+step+' 个名额'+(chosen?'由本号取得，次位为 ':'是最后一席，由 ')+pad(other.n)+
    (chosen?'。':' 取得，本号在剩余 '+order.length+' 个号中排第 '+(idx+1)+'。')+why+
    '\n'+detail(me)+'\n'+detail(other);
}

function compareGroup(plan,n){
  const {candidates,skipped}=plan.trace;
  const best=candidates[0],kept=best.main.includes(n);
  const alt=candidates.find(g=>g.main.includes(n)!==kept);
  const method={
    veteran:'平均分扣除 0.25 倍的结构偏差，比较近 30 期首尾、跨度、和值和 012 路分布。',
    trend:'平均分加上每号平均图形种类数的 0.1 倍。',
    joint:'平均分扣除分区和奇偶偏差。'
  }[plan.mode];
  let line='按整组比较。'+method+(skipped?'已跳过 '+skipped+' 组与前面研究员完全重复的组合。':'');
  const adjusted=plan.changes?.main;
  line+='\n'+(adjusted?'初选组合 ':'选中 ')+list(best.main)+' 得 '+fmt(best.merit)+' 分。';
  if(alt){
    line+='\n'+(kept?'不含':'含')+'本号的最佳可用组合 '+list(alt.main)+' 得 '+fmt(alt.merit)+' 分。';
    if(best.merit===alt.merit)line+='同分取最先生成的一组。';
  }else line+='可用组合对本号的取舍全部相同。';
  return line;
}

function swapLine(p,part,index){
  const change=p.changes?.[part];
  if(!change || index<2)return '';
  const original=index===2?change.before:change.previous;
  const final=p.stages[index][part];

  const incoming=diff(final,original),outgoing=diff(original,final);
  if(!incoming.length)return '';

  if(index===2){
    const protectedSet=part==='main'?'最终单式和金胆':'最终单式';
    return '单式去重后，复式池同步补入 '+list(incoming)+'。保留'+protectedSet+'后，移出其余号码中排序最低的 '+list(outgoing)+'。';
  }
  if(part==='extra')return '原组合 '+list(original)+' 已被前面的研究员使用。在精选前四名中按排名顺序取首个未用组合 '+list(final)+'。';
  const rule=p.mode==='trend'
    ?'在精选未覆盖号中按 8–60 期有效图形种类优先，同数看排名。'+list(incoming)+' 有 '+p.signals.main[incoming[0]].length+' 类。'
    :'在个人复式池中选排名最高且前面研究员尚未用过的号。';
  return '为减少单式重叠，在重复的非金胆中移出排名最低的 '+list(outgoing)+'，换入 '+list(incoming)+'。'+rule;
}

function goldLine(plan,f){
  const zone=plan.broad.zone;
  const runner=plan.ranked.filter(x=>zone(x.n)===zone(f.n)&&plan.stages[1].main.includes(x.n))[1];
  return '本区精选第一，比第二名 '+pad(runner.n)+' 高 '+fmt(f.score-runner.score)+
    ' 分，达到 0.04 门槛。频次排前十且近十期增多，获金胆保护，直接保留。';
}

function reasonAt(plan,part,f,index){
  const {n}=f;
  if(index===0 || part==='extra'){
    const rank=part==='extra'?plan.rear:plan.ranked;
    return rankLine(rank,n,plan.stages[index][part].length);
  }
  if(index===1)return compareStep(plan.trace.mid,n);
  if(plan.gold.includes(n))return index===2?goldLine(plan,f):'金胆直接保留，未参加末位竞争。';
  if(index===2){
    const proposals=plan.trace.proposals;
    const choice=proposals?'30 期与 10 期结构方案分别得 '+proposals.merits.map(fmt).join('、')+
      ' 分，采用 '+(proposals.index?10:30)+' 期方案。\n':'';
    return choice+compareStep(plan.trace.pool,n);
  }
  if(plan.changes?.main && !plan.changes.main.before.includes(n))return '初选时在个人复式池外，后续参与跨研究员补位。';
  return plan.trace.candidates?compareGroup(plan,n):compareStep(plan.trace.single,n);
}

function proof(plan,part,f){
  const {n}=f;
  const examples=plan.shapes[part]?.byNumber[n].examples||[];
  const long=plan.signals[part]?.[n]||[];
  function path(p){
    const points=p.points.map(([x,t])=>t===0?'待选 '+pad(x):String(plan.rows[-t-1].issue)+' 期 '+pad(x));
    return shapeNames[p.kind]+' · 跨 '+p.span+' 期　'+points.join(' → ');
  }
  const short=examples.length?'30 期内 '+examples.length+' 类图形，排序加分 '+fmt(f.score-f.baseScore)+'。每类折算半个名次，最多两个名次。':'30 期内没有符合加分条件的图形。';
  const wide=plan.version===44?'8–60 期另计 '+long.length+' 类。'+(part==='main' && plan.mode==='trend'
    ?'仅在走势派的单式补位时按种类数优先。':'本方案的大周期统计只供对照。'):'';
  const paths=[...new Set([...examples,...long].map(path))];
  return [short,wide,...paths].filter(Boolean).join('\n');
}

function block(label,body,state=''){
  return '<div class="why-line '+state+'"><b>'+escapeHTML(label)+'</b><p>'+escapeHTML(body)+'</p></div>';
}

export function reasonBody(entry,plan,part,n){
  const firstMiss=entry.chain.findIndex(ticket=>!ticket[part].includes(n));
  const killed=plan?.exclusions[part].some(f=>f.number===n);
  const outcome=killed?'杀号排除':firstMiss<0?'保留至单式':'未进'+titles[firstMiss];
  let html='<strong class="why-result">'+outcome+'</strong>';
  if(!plan)return html+block('仅有归档结果','历史数据不足、规则版本不支持或复核与记录不符，无法确认具体原因。');
  const facts=part==='main'?plan.allMain:plan.allRear;
  const f=facts.find(x=>x.n===n);
  const weights=part==='main'?plan.weights:plan.rearWeights;
  const stats='近 30 期出现 '+f.thirty+' 次，近 10 期 '+f.ten+' 次，前一组 10 期 '+(f.ten-f.change)+
    ' 次，变化 '+sign(f.change)+'。连续遗漏 '+(f.miss===plan.rows.length?'至少 ':'')+f.miss+' 期。';
  const extra=f.long==null?'':'旧版频次还计入 120 期内的 '+f.long+' 次。';
  const ties=facts.filter(x=>x.thirty===f.thirty).map(x=>x.n).sort((a,b)=>a-b);
  if(killed){
    html+=block('第一步 · 杀号','本区近 30 期最低频为 '+f.thirty+' 次。'+
      (ties.length>1?'并列号码 '+list(ties)+'，按小号优先排除一个。':'本号单独最低，先排除。')+'未参加大底排序。','why-out');
    return html+block('开奖前统计',stats);
  }
  const score=extra+'频次第 '+f.frequencyRank+'（'+Math.round(weights[0]*100)+'%），变化第 '+f.trendRank+
    '（'+Math.round(weights[1]*100)+'%）。基础分 '+fmt(f.baseScore??f.score)+'，排序分 '+fmt(f.score)+'。';
  const summary=block('开奖前统计',stats+'\n'+score);
  let keptSteps='';
  const excluded=plan.exclusions[part][0];
  for(const [index,ticket] of entry.chain.entries()){
    const kept=ticket[part].includes(n);
    const changed=swapLine(plan,part,index);
    const initial=plan.changes?.[part];
    const before=index===2?initial?.before:initial?.previous;
    const flipped=changed && before.includes(n)!==kept;
    const prefix=index===0 && excluded?'本区先排除 '+pad(excluded.number)+'（近 30 期 '+excluded.frequency+' 次）。':'';
    const step=reasonAt(plan,part,f,index);
    const label=titles[index]+' · '+(kept?'入选':'落选');
    let first='';
    if(changed && !step.startsWith('初选时')){
      first=flipped?'初选'+(kept?'落选':'入选')+'。':'初选与最终取舍一致。';
    }
    let coordination=changed;
    if(part==='main'&&index===2&&!kept&&!flipped&&plan.mode==='trend'&&plan.changes?.main){
      const prior=plan.changes.main.previous;
      const incoming=diff(plan.stages[3].main,prior)[0];
      const covered=plan.previousMain.includes(n);
      coordination+=covered?'单式补位时，前两位研究员已经覆盖本号。':
        '单式补位比较 8–60 期图形，本号有 '+plan.signals.main[n].length+' 类，入选的 '+pad(incoming)+
        ' 有 '+plan.signals.main[incoming].length+' 类。同数按原排序取舍。';
    }
    const final=index===3?'\n归档单式　'+list(ticket.main)+' ＋ '+list(ticket.extra):'';
    const line=block(label,prefix+first+step+(coordination?'\n'+coordination:'')+final,kept?'why-in':'why-out');
    if(!kept || index===3){
      html+=line;
      break;
    }
    keptSteps+=line;
  }
  html+=summary+keptSteps;
  if(plan.version>=40)html+=block('图形依据',proof(plan,part,f));
  if(part==='main'&&firstMiss!==0){
    const goal=shape=>shape.shares.map(x=>(100*x).toFixed(1)+'%').join(' / ')+'，奇数占 '+(100*shape.odd).toFixed(1)+'%。';
    const short=plan.trace.proposals?.index?'复式采用近 10 期比例 '+goal(plan.short):'';
    html+=block('分区与奇偶依据','近 30 期三区占比 '+goal(plan.broad)+short+'逐席选取时，按已选号码与目标比例的偏差调整。');
  }
  return html;
}

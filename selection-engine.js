import {shapeNames} from './global-shapes.js';
import {integrated,RULE,modes} from './unified-rule.js';
import {exactCoverage} from './evidence.js';
import {GAMES, hash} from './core.js?v=18.0';
import {factTable, pickV15, extendCompound, makeCompoundV15, scoreFeature} from './multiwindow.js?v=18.0';

export {modes};
const parts = ['main', 'extra'];
const sorted = values => [...values].sort((a,b) => a-b);
const ticket = pick => ({main: pick.main, extra: pick.extra});
export const roadCounts = numbers => numbers.reduce((a,n) => { a[n % 3]++; return a; }, [0,0,0]);

export function roadStats(rows, game) {
  const sample = rows.slice(0, 30);
  const result = {sample:sample.length, baseIssue:sample[0]?.issue};
  for (const part of parts) {
    const max = GAMES[game][part+'Max'];
    const groups = Array.from({length:3}, (_,r) => Array.from({length:max}, (_,i)=>i+1).filter(n=>n%3===r));
    const counts = roadCounts(sample.flatMap(r => r[part]));
    const total = counts.reduce((a,b)=>a+b,0);
    result[part] = {counts, groups, total, adjustment:counts.map((n,r)=>0.2*(groups[r].length/max - n/total))};
  }
  return result;
}

function control(game, baseIssue) {
  const g = GAMES[game];
  let state = parseInt(hash(game+'|'+baseIssue+'|selection-control-1'),16) >>> 0;
  const draw = (max,size) => {
    const values=Array.from({length:max},(_,i)=>i+1);
    for(let i=0;i<size;i++){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const j=i+Math.floor(state/4294967296*(max-i));
      [values[i],values[j]]=[values[j],values[i]];
    }
    return sorted(values.slice(0,size));
  };
  return {main:draw(g.mainMax,game==='ssq'?8:7),extra:draw(g.extraMax,g.extraCount)};
}

function poolFromScores(rows, game, mode) {
  const pool={}, bans={};
  for(const part of parts){
    const size=part==='extra'?5:game==='ssq'?15:13;
    const ranked=factTable(rows,game,part).rows.map(f=>({n:f.n,score:scoreFeature(f,mode,game,part,120)}))
      .sort((a,b)=>b.score-a.score||a.n-b.n);
    pool[part]=sorted(ranked.slice(0,size).map(x=>x.n));
    bans[part]=ranked.slice(size).map(x=>x.n);
  }
  return {pool,bans};
}

function rankedPoolPlan(rows,game,mode){
  const {pool,bans}=poolFromScores(rows,game,mode);
  const single=pickV15(rows,game,mode,{bans});
  const compound=extendCompound(rows,game,mode,{bans},single);
  return {single,compound,stages:[pool,ticket(compound),ticket(single)]};
}

export const processPolicy=RULE;
export const legacyPlan=rankedPoolPlan;
export function stagedResearch(history,game,mode){
  const rows=history,cfg=GAMES[game];
  const plan=integrated(rows,game,mode);
  const [source,mid,budget,final]=plan.stages;
  const excluded=(max,allowed)=>Array.from({length:max},(_,i)=>i+1).filter(n=>!allowed.includes(n));
  const single=pickV15(rows,game,mode,{bans:{main:excluded(cfg.mainMax,final.main),extra:excluded(cfg.extraMax,final.extra)},search:1});
  const compound=extendCompound(rows,game,mode,{bans:{main:excluded(cfg.mainMax,budget.main)}},single);
  compound.exclusions=plan.exclusions;single.exclusions=plan.exclusions;compound.extra=[...budget.extra];compound.singleExtra=single.extra;
  Object.assign(compound,exactCoverage(game,budget.main.length,budget.extra.length));
  compound.additionalCost=game==='dlt'?3*compound.bets:null;
  const focus={analyst:'A 主方案按数据顺位与分区奇偶逐层缩选。',veteran:'B 在末轮比较首尾、跨度、和值和012路。',trend:'C 可从个人15码池按8至60期图形类别补入一个未覆盖号。'};
  const summary=focus[mode]+(plan.alternative?'与前序单式重复，顺延至第'+(plan.alternative+1)+'组。':'')+'分别统计近30期频次和两段10期升降。图形落点参与逐球排序，精选缩复式时三区和奇偶权重减半，B、C 可替换一个重复的非胆号，三注副区组合错开。主区金胆 '+(plan.gold.join('、')||'无')+'。';
  for(const p of [single,compound]){
    p.snapshot.policy=RULE;p.summ.text=summary;
    p.explain=['main','extra'].flatMap(k=>p[k].map(n=>{
      const f=(k==='main'?plan.ranked:plan.rear).find(x=>x.n===n);
      return {kind:k,number:n,observed:f.thirty,expected:Math.min(rows.length,30)*cfg[k+'Count']/cfg[k+'Max'],miss:f.miss,score:f.score,
        reason:'近10期 '+f.ten+' 次，近30期 '+f.thirty+' 次；连续遗漏 '+(f.miss===rows.length?'至少':'')+f.miss+' 期。频次顺位 '+f.frequencyRank+'，趋势顺位 '+f.trendRank+'，图形折合 '+f.shapeUnits+' 个顺位（'+(f.shapeKinds.map(k=>shapeNames[k]).join('、')||'无窄范围落点')+'），综合分 '+f.score.toFixed(3)+'。'};
    }));
  }
  return {source,stages:[mid,budget,final],gold:plan.gold,single,compound};
}

// Published tickets take priority, including tickets locked before the upgrade.
export function researcherPlan(rows, game, mode, record) {
  const saved = record?.picks?.find(p => p.mode === mode);
  const budget = record?.compoundPicks?.find(p => p.mode === mode);
  if (!saved) return stagedResearch(rows, game, mode);
  function restore(p) {
    return {...p, game, mode, exclusions:record.joint?.exclusions, explain:p.explanations || [],
      summ:{text:p.summary || '开奖前留档'}, published:true};
  }
  return {single:restore(saved), compound:budget ? {...restore(budget),single:saved.main,singleExtra:saved.extra} : null,
    source:record.columnSourceByMode?.[mode],gold:record.goldByMode?.[mode],stages:record.stagesByMode?.[mode]};
}

export function makeTrial(rows,game,mode,stats=roadStats(rows,game)) {
  const base=makeCompoundV15(rows,game,mode);
  const off=makeCompoundV15(rows,game,mode,{useSoftKills:false});
  const road=makeCompoundV15(rows,game,mode,{roadAdjustments:{main:stats.main.adjustment,extra:stats.extra.adjustment}});
  return {stages:rankedPoolPlan(rows,game,mode).stages,
    kills:base.softKills, arms:{base:ticket(base),off:ticket(off),road:ticket(road),random:control(game,rows[0].issue)}};
}

export function canLock(record, now, latest) {
  const cutoff=Date.parse(record.targetDate+'T19:00:00+08:00');
  return record.status==='pending' && latest?.issue===record.baseIssue && latest.date<record.targetDate &&
    Date.parse(record.createdAt)<=now.getTime() && now.getTime()<cutoff;
}
export function hits(guess, draw) {
  return parts.map(part=>guess[part].filter(n=>draw[part].includes(n)).length);
}

export function summary(trials) {
  const result={n:trials.length,rows:{},wrong:[0,0],lost:[0,0],gained:[0,0]};
  for(const {trial,draw} of trials) {
    const on=hits(trial.arms.base,draw), off=hits(trial.arms.off,draw);
    for (const part of [0,1]) {
      result.wrong[part]+=hits(trial.kills,draw)[part];
      result.lost[part]+=Math.max(0,off[part]-on[part]);
      result.gained[part]+=Math.max(0,on[part]-off[part]);
    }
    for(const [key,pick] of Object.entries(trial.arms)) {
      const val=result.rows[key]??=[0,0];
      hits(pick,draw).forEach((x,i)=>val[i]+=x);
    }
  }
  return result;
}


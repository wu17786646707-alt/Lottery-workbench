import {auditChoice,longSignals} from './coverage-choice.js';
import {panelPlans,modes} from './unified-rule.js';
export const JOINT='research-v18.44-lead';
export function jointPlan(rows,game,options={}){
  if(rows.length<30)throw Error('主方案至少需要30期历史');
  const {plans,mainShapes,extraShapes,signals}=options.prepared??panelPlans(rows,game,options);
  const a=plans.analyst;
  const proof=(shapes,numbers)=>Object.fromEntries(numbers.map(n=>[n,shapes.byNumber[n].examples]));
  const compound=a.stages[2];
  const geometry={periods:rows.slice(0,60).map(d=>d.issue),main:proof(mainShapes,compound.main),extra:proof(extraShapes,compound.extra)};
  const evidence=facts=>facts.map(f=>[f.n,f.thirty,f.change,f.frequencyRank,f.trendRank,+f.score.toFixed(4),f.ten,f.miss]);
  const periods=mainShapes.groups.filter(g=>g.marks.size<=Math.floor(a.allMain.length/4) &&
    ((g.kind==='v' && g.span===8) || (['line','turn'].includes(g.kind) && g.span===16)));
  const interval=[...new Set(periods.flatMap(g=>[...g.marks.keys()]))].sort((x,y)=>x-y);
  const review={previous:rows[0].main,interval,panel:modes.map(m=>plans[m].stages),alternatives:modes.map(m=>plans[m].alternative)};
  review.choices=modes.map(m=>auditChoice(plans[m],signals));
  const pack=rows=>rows.map(list=>list.map(p=>[p.kind,p.span,p.marked,p.points]));
  review.paths={main:pack(signals),extra:pack(longSignals(extraShapes,a.allRear.length))};
  return {rule:JOINT,lead:'analyst',review,geometry,exclusions:a.exclusions,gapDepth:rows.length,gold:a.gold,
    stages:a.stages,proposals:[compound.main],evidence:evidence(a.allMain),rearEvidence:evidence(a.allRear)};
}
export const stageHits=(joint,actual)=>joint.stages.map(p=>({
  main:p.main.filter(n=>actual.main.includes(n)),extra:p.extra.filter(n=>actual.extra.includes(n))
}));

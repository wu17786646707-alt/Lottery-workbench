import {RULE54 as JOINT} from './live54.js';
import {decide54} from './live54.js';

import {panelPlans} from './unified-rule.js';
import {legacyPlan,hits,modes,processPolicy} from './selection-engine.js';
export function replayStages(rows,game,records=[]){
  if(rows.length<330)throw Error('回测需要连续的 330 期历史');
  const draws=rows.slice(0,30).map((actual,i)=>{
    const training=rows.slice(i+1);
    if(training.some(d=>d.date>=actual.date))throw Error('历史期次顺序异常');
    const byMode={},audit={};
    const run=decide54(training,game,{records});
    const normal=run.plans;
    const noGold=panelPlans(training,game,{useGold:false,independent:true}).plans;
    const noOuter=panelPlans(training,game,{outer:false,independent:true}).plans;
    for(const mode of modes){
      const p=normal[mode],without=noGold[mode];
      const direct=noOuter[mode];
      const old=legacyPlan(training,game,mode);
      const extra=[...old.compound.extra,p.rear.find(f=>!old.compound.extra.includes(f.n)).n].sort((a,b)=>a-b);
      const score=t=>({...t,hits:hits(t,actual)});
      byMode[mode]=p.stages.slice(1).map(score);
      audit[mode]={outer:score(p.stages[0]),gold:p.gold,noGold:without.stages.slice(-2).map(score),
        direct:score(direct.stages[3]),old:[score({main:old.compound.main,extra}),score({main:old.single.main,extra:old.single.extra})],
        facts:p.ranked.map(f=>[f.n,f.frequencyRank,f.trendRank,+f.score.toFixed(3)]),shares:p.shares};
    }
    return {joint:run.joint,issue:actual.issue,date:actual.date,main:actual.main,extra:actual.extra,base:training[0].issue,byMode,audit};
  });
  return {game,jointRule:JOINT,policy:processPolicy,draws};
}

// Read-only replay. The visible tickets always come from the saved record.
import {params, modes, scoreFacts, rankFacts, formalFacts, eligible, shaped, selectGold, specialistSingle} from './unified-rule.js?v=18.46.1';
import {officialExclusions} from './engine.js';
import {hash} from './core.js';
import {auditChoice,coordinate,longSignals} from './coverage-choice.js';
import {globalShapes} from './global-shapes.js';

const policies = new Map([
  ['research-v18.23-integrated',23], ['research-v18.28-short',28],
  ['research-v18.30-exclusions',30], ['research-v18.40-signals',40],
  ['research-v18.43-signals',43], ['research-v18.44-signals',44]
]);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const numbers=items=>items.map(f=>f.n).sort((a,b)=>a-b);
const evidence=facts=>facts.map(f=>[f.n,f.thirty,f.change,f.frequencyRank,f.trendRank,+f.score.toFixed(4),f.ten,f.miss]);
const mean=list=>list.reduce((sum,n)=>sum+n,0)/list.length;

function distribution(rows,game){
  const zone=n=>Math.min(2,Math.floor((n-1)/(game==='ssq'?11:12)));
  const sample=rows.flatMap(d=>d.main);
  const shares=[0,1,2].map(z=>sample.filter(n=>zone(n)===z).length/sample.length);
  return {zone,shares,odd:sample.filter(n=>n%2).length/sample.length};
}

// V18.28–40 joint tickets compared two proposals before enumerating singles.
function jointSteps(mid,size,gold,broad,short,trace){
  function utility(group,shape){
    const counts=[0,0,0];
    for(const f of group)counts[shape.zone(f.n)]++;
    const odd=group.filter(f=>f.n%2).length;
    const dev=counts.reduce((sum,num,i)=>sum+Math.abs(num/group.length-shape.shares[i]),0)
      +.5*Math.abs(odd/group.length-shape.odd);
    return mean(group.map(f=>f.score))-.65*dev;
  }
  const steps=[[],[]];
  const proposals=[broad,short].map((shape,i)=>shaped(mid,size+2,gold,shape,.95,steps[i]));
  const merits=proposals.map(group=>(utility(group,broad)+utility(group,short))/2);
  const index=Number(merits[1]>merits[0]);
  trace.pool=steps[index];
  trace.proposals={index,merits,groups:proposals.map(numbers)};
  const budget=proposals[index];
  const ordered=[...budget].sort((a,b)=>a.n-b.n);
  const candidates=[];
  function visit(start,group){
    if(group.length===size){
      const main=numbers(group);
      if(gold.every(n=>main.includes(n)))candidates.push({main,merit:utility(group,broad)});
      return;
    }
    for(let i=start;i<=ordered.length-size+group.length;i++)visit(i+1,[...group,ordered[i]]);
  }
  visit(0,[]);
  trace.candidates=candidates.sort((a,b)=>b.merit-a.merit);
  return {budget,single:candidates[0].main};
}

function rank(rows,version,part,max,weights,shapes){
  if(version>=40)return formalFacts(rows,max,part,weights,shapes);
  const facts=rankFacts(rows,max,part,weights);
  if(version===23){
    const sample=rows.slice(0,120);
    for(const f of facts){
      f.long=sample.filter(d=>d[part].includes(f.n)).length;
      f.freq=f.thirty+30*f.long/sample.length;
    }
    return scoreFacts(facts,weights);
  }
  return facts;
}

function replay(ctx,mode){
  const {version,rows,game,shapes,exclusions,broad,signals,taken,seen,usedRear}=ctx;
  const ssq=game==='ssq',size=ssq?6:5,joint=mode==='joint';
  const weights=joint?[.55,.45,.95]:params[mode];
  const rearWeights=joint && !ssq?params.trend:weights;
  const allMain=rank(rows,version,'main',ssq?33:35,weights,shapes.main);
  const allRear=rank(rows,version,'extra',ssq?16:12,rearWeights,shapes.extra);
  const ranked=eligible(allMain,exclusions.main),rear=eligible(allRear,exclusions.extra);
  const trace={mid:[],pool:[],single:[]};
  const big=ranked.slice(0,23);
  const mid=shaped(big,15,[],broad,weights[2],trace.mid);
  const gold=selectGold(mid,broad.zone);
  const extras=[6,4,ssq?2:3,ssq?1:2].map(k=>numbers(rear.slice(0,k)));
  const short=joint?distribution(rows.slice(0,10),game):null;
  let budget,single;
  if(joint){
    ({budget,single}=jointSteps(mid,size,gold,broad,short,trace));
  }else{
    const weight=version===44?weights[2]/2:weights[2];
    budget=shaped(mid,size+2,gold,broad,weight,trace.pool);
    single=version>=43 && mode!=='analyst'
      ?specialistSingle(rows,mode,budget,gold,extras[3],shapes.main,taken,trace).main
      :numbers(shaped(budget,size,gold,broad,weights[2],trace.single));
  }
  const stages=[numbers(big),numbers(mid),numbers(budget),single].map((main,i)=>({main,extra:extras[i]}));
  const plan={mode,version,weights,rearWeights,trace,allMain,allRear,ranked,rear,stages,gold,shapes,signals,exclusions,broad,short,rows,previousMain:[...seen]};
  if(version===44)coordinate(plan,mode,seen,usedRear,signals.main);
  if(!joint)taken.add(stages[3].main.join(',')+'|'+stages[3].extra.join(','));
  return plan;
}

function sameTicket(saved,ticket){
  return ['main','extra'].every(k=>same(saved?.[k],ticket[k]));
}

function matchesStoredTickets(record,plans){
  for(const mode of modes){
    const chain=plans[mode].stages;
    const stored=record.stagesByMode?.[mode];
    if(stored?.length!==3 || !sameTicket(record.columnSourceByMode?.[mode],chain[0]))return false;
    if(stored.some((ticket,i)=>!sameTicket(ticket,chain[i+1])))return false;
    for(const [tickets,index] of [[record.compoundPicks,2],[record.picks,3]]){
      const matches=tickets?.filter(t=>t.mode===mode);
      if(matches?.length!==1 || !sameTicket(matches[0],chain[index]))return false;
    }
  }
  return true;
}

function matchesReview(review,plans,signals){
  for(const [i,mode] of modes.entries()){
    const saved=review.choices?.[i];
    const expected=auditChoice(plans[mode],signals.main);
    if(!saved || !same(saved.gold,expected.gold) || !same(saved.changes,expected.changes) ||
       !same(saved.compare,expected.compare))return false;
  }
  return ['main','extra'].every(k=>{
    const paths=signals[k].map(group=>group.map(p=>[p.kind,p.span,p.marked,p.points]));
    return same(paths,review.paths?.[k]);
  });
}

function matchesRevision(record,rows){
  // Use the same pre-draw input and order as automation_research.mjs.
  const {joint,policy,revisionKey}=record;
  const sample=rows.slice(0,300).map(d=>[d.issue,d.date,d.main,d.extra]);
  const inputs=joint?[joint.rule,joint.factor??null,policy,sample]:[policy,sample];
  return hash(JSON.stringify(inputs))===revisionKey;
}

export function verifyTrace(record,lists,history){
  const version=policies.get(record.policy);
  const {game,joint,baseIssue}=record;
  if(!version || !history?.length || joint?.factor)return null;
  const start=history.findIndex(d=>String(d.issue)===String(baseIssue));
  if(start<0)return null;
  const rows=history.slice(start);
  if(rows.length<30 || rows.some((d,i)=>d.date>=record.targetDate || (i && d.issue>=rows[i-1].issue)))return null;
  if(!matchesRevision(record,rows))return null;
  const ssq=game==='ssq',shapes={},signals={};
  if(version>=40)for(const [part,max] of [['main',ssq?33:35],['extra',ssq?16:12]]){
    shapes[part]=globalShapes(rows,part,max,version===44);
    if(version===44)signals[part]=longSignals(shapes[part],max);
  }
  const exclusions=version>=30?officialExclusions(rows,game):{main:[],extra:[]};
  const ctx={version,game,rows,shapes,signals,exclusions,broad:distribution(rows.slice(0,30),game),
    seen:new Set(),usedRear:new Set(),taken:new Set()};
  const plans={};
  for(const mode of modes)plans[mode]=replay(ctx,mode);
  if(joint && !joint.lead)plans.joint=replay(ctx,'joint');
  if(lists.length!==Object.keys(plans).length || !matchesStoredTickets(record,plans))return null;
  for(const {mode,chain} of lists){
    const plan=plans[mode];
    const gold=mode==='joint'?joint.gold:record.goldByMode?.[mode];
    if(!plan || !same(plan.gold,gold))return null;
    if(chain.some((s,i)=>!same(s.main,plan.stages[i].main)||!same(s.extra,plan.stages[i].extra)))return null;
  }
  if(joint){
    const p=plans[joint.lead||'joint'];
    if(!same(evidence(p.allMain),joint.evidence)||!same(evidence(p.allRear),joint.rearEvidence))return null;
    if(!same(p.gold,joint.gold))return null;
    if(joint.lead && modes.some((mode,i)=>!same(plans[mode].stages,joint.review?.panel?.[i])))return null;
    if(joint.gapDepth && joint.gapDepth!==rows.length)return null;
    if(version>=30)for(const k of ['main','extra']){
      if(!same(exclusions[k].map(f=>f.number),joint.exclusions?.[k]?.map(f=>f.number)))return null;
    }
    if(version>=40){
      if(!same(joint.geometry?.periods,rows.slice(0,version===44?60:30).map(r=>r.issue)))return null;
      for(const part of ['main','extra']){
        const examples=Object.fromEntries(p.stages[2][part].map(n=>[n,shapes[part].byNumber[n].examples]));
        if(!same(examples,joint.geometry[part]))return null;
      }
    }
    if(p.trace.proposals){
      const {index,groups,merits}=p.trace.proposals;
      if(index!==joint.selected||!same(groups,joint.proposals)||!same(merits,joint.merits))return null;
    }
    if(version>=43 && !same(joint.review?.alternatives,modes.map(mode=>plans[mode].trace.skipped??0)))return null;
    if(version===44 && !matchesReview(joint.review,plans,signals))return null;
  }
  return plans;
}

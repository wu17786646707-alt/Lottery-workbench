// Parameters are fixed for this release before comparison with prior draws.
import {globalShapes,applyShapeEvidence} from './global-shapes.js';
import {coordinate,longSignals} from './coverage-choice.js';
import {officialExclusions} from './engine.js';
export const RULE='research-v18.44-signals';
export const params={analyst:[.55,.45,.65],veteran:[.5,.5,.95],trend:[.35,.65,.65]};
const asc=(a,b)=>a-b;
const nums=items=>items.map(f=>f.n).sort(asc);
export function rankFacts(rows,max,part,weights){
  const count=(sample,n)=>sample.reduce((s,d)=>s+Number(d[part].includes(n)),0);
  const facts=Array.from({length:max},(_,i)=>{
    const n=i+1, ten=count(rows.slice(0,10),n),lastTen=count(rows.slice(10,20),n);
    const thirty=count(rows.slice(0,30),n);
    const miss=rows.findIndex(d=>d[part].includes(n));
    return {n,ten,thirty,miss:miss<0?rows.length:miss,change:ten-lastTen,freq:thirty};
  });
  return scoreFacts(facts,weights);
}
export function scoreFacts(facts,weights){
  const max=facts.length;
  for(const f of facts){
    // Ties receive the same rank; numeric order only breaks the final tie.
    f.frequencyRank=1+facts.filter(x=>x.freq>f.freq).length;
    f.trendRank=1+facts.filter(x=>x.change>f.change).length;
    f.score=1-(weights[0]*(f.frequencyRank-1)+weights[1]*(f.trendRank-1))/(max-1);
  }
  return facts.sort((a,b)=>b.score-a.score||a.n-b.n);
}
export function formalFacts(rows,max,part,weights,shapes=globalShapes(rows,part,max)){
  return applyShapeEvidence(rankFacts(rows,max,part,weights),shapes);
}
export function shaped(pool,size,gold,shape,weight,trace){
  const chosen=pool.filter(f=>gold.includes(f.n)),left=pool.filter(f=>!gold.includes(f.n));
  while(chosen.length<size){
    const step=chosen.length+1,zoneCounts=[0,0,0],odd=chosen.filter(f=>f.n%2).length;
    chosen.forEach(f=>zoneCounts[shape.zone(f.n)]++);

    const merit=(f,details)=>{
      const zone=shape.zone(f.n);
      const target=step*shape.shares[zone];
      const zoneCost=Math.abs(zoneCounts[zone]+1-target)-Math.abs(zoneCounts[zone]-target);
      const oddCost=.5*Math.abs(odd+f.n%2-step*shape.odd);
      if(details)Object.assign(details,{zone,zoneDelta:-weight*zoneCost,oddDelta:-weight*oddCost});
      return f.score-weight*(zoneCost+oddCost);
    };
    left.sort((a,b)=>merit(b)-merit(a)||a.n-b.n);
    if(trace){
      const order=left.map(f=>{
        const item={n:f.n,score:f.score};
        item.merit=merit(f,item);
        return item;
      });
      trace.push({step,order});
    }
    chosen.push(left.shift());
  }
  return chosen;
}
export function eligible(rank,list){
 const excluded=new Set(list.map(x=>x.number));
 return rank.filter(f=>!excluded.has(f.n));
}
export const modes=['analyst','veteran','trend'];
export function panelPlans(rows,game,options={}){
  const ssq=game==='ssq';
  const mainShapes=globalShapes(rows,'main',ssq?33:35,true);
  const extraShapes=globalShapes(rows,'extra',ssq?16:12,true);
  const signals=longSignals(mainShapes,ssq?33:35);
  const seen=new Set(),usedRear=new Set();
  const taken=new Set();
  const plans={};
  for(const mode of modes){
    plans[mode]=makePlan(rows,game,mode,options,mainShapes,extraShapes,taken);
    if(options.independent){plans[mode].changes={};continue}
    coordinate(plans[mode],mode,seen,usedRear,signals);
    const single=plans[mode].stages[3];
    taken.add(single.main.join(',')+'|'+single.extra.join(','));
  }
  return {plans,mainShapes,extraShapes,signals};
}
export function integrated(rows,game,mode,options={}){
  return panelPlans(rows,game,options).plans[mode];
}
function profile(numbers){
  const low=Math.min(...numbers),high=Math.max(...numbers);
  const sum=numbers.reduce((a,b)=>a+b,0);
  const roads=[0,1,2].map(r=>numbers.filter(n=>n%3===r).length);
  return [low,high,high-low,sum,...roads];
}
function structureCost(rows){
  const sample=rows.slice(0,30).map(d=>profile(d.main));
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const references=sample[0].map((_,i)=>{
    const values=sample.map(v=>v[i]),center=mean(values);
    return {center,scale:Math.max(1,mean(values.map(v=>Math.abs(v-center))))};
  });
  return numbers=>mean(profile(numbers).map((v,i)=>Math.abs(v-references[i].center)/references[i].scale));
}
// Each internal pool has exactly two more numbers than the final single.
export function specialistSingle(rows,mode,budget,gold,extra,shapes,taken,trace){
  const cost=mode==='veteran'?structureCost(rows):null;
  const candidates=[];
  for(let i=0;i<budget.length;i++)for(let j=i+1;j<budget.length;j++){
    if(gold.includes(budget[i].n)||gold.includes(budget[j].n))continue;
    const group=budget.filter((_,index)=>index!==i&&index!==j);
    const main=nums(group);
    const base=group.reduce((sum,f)=>sum+f.score,0)/group.length;
    const shapeCount=main.reduce((sum,n)=>sum+shapes.byNumber[n].kinds.length,0);
    const merit=cost?base-.25*cost(main):base+.1*shapeCount/group.length;
    candidates.push({main,merit});
  }
  candidates.sort((a,b)=>b.merit-a.merit);
  const index=candidates.findIndex(p=>!taken.has(p.main.join(',')+'|'+extra.join(',')));
  if(index<0)throw Error('没有符合约束的独立单式');
  if(trace){
    trace.candidates=candidates.filter(p=>!taken.has(p.main.join(',')+'|'+extra.join(',')));
    trace.skipped=index;
  }
  return {main:candidates[index].main,alternative:index};
}
function makePlan(rows,game,mode,{useGold=true,outer=true},mainShapes,extraShapes,taken){
  const ssq=game==='ssq',mainMax=ssq?33:35,k=ssq?6:5,weights=params[mode];
  const exclusions=officialExclusions(rows,game);
  const allMain=formalFacts(rows,mainMax,'main',weights,mainShapes);
  const ranked=eligible(allMain,exclusions.main);
  const allRear=formalFacts(rows,ssq?16:12,'extra',weights,extraShapes);
  const rear=eligible(allRear,exclusions.extra);
  const zone=n=>Math.min(2,Math.floor((n-1)/(ssq?11:12))),sample=rows.slice(0,30).flatMap(d=>d.main);
  const shape={zone,shares:[0,1,2].map(z=>sample.filter(n=>zone(n)===z).length/sample.length),odd:sample.filter(n=>n%2).length/sample.length};
  const big=ranked.slice(0,23),mid=shaped(outer?big:ranked,15,[],shape,weights[2]);
  const gold=useGold?selectGold(mid,zone):[];
  const budget=shaped(mid,k+2,gold,shape,weights[2]/2);
  const extras=[6,4,ssq?2:3,ssq?1:2].map(size=>nums(rear.slice(0,size)));
  const single=mode==='analyst'
    ? {main:nums(shaped(budget,k,gold,shape,weights[2])),alternative:0}
    : specialistSingle(rows,mode,budget,gold,extras[3],mainShapes,taken);
  const stages=[nums(big),nums(mid),nums(budget),single.main].map((main,i)=>({main,extra:extras[i]}));
  return {exclusions,gold,stages,ranked,rear,allMain,allRear,alternative:single.alternative,shares:shape.shares,odd:shape.odd};
}

export function selectGold(mid,zone){
  const candidates=[];
  for(const z of [0,1,2]){
    const [f,second]=mid.filter(x=>zone(x.n)===z).sort((a,b)=>b.score-a.score||a.n-b.n);
    if(f&&second&&f.frequencyRank<=10&&f.change>0&&f.score-second.score>=.04)candidates.push(f);
  }
  candidates.sort((a,b)=>b.score-a.score||a.n-b.n);
  const cap=candidates.length===3&&candidates.every(f=>f.frequencyRank<=6&&f.change>=2)?3:2;
  return nums(candidates.slice(0,cap));
}

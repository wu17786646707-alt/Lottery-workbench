import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {fourthCorner,globalShapes,applyShapeEvidence,shapeNames} from './global-shapes.js';
import {jointPlan} from './joint-rule.js';
import {ticketSignals,polygonView} from './ticket-signals.js';
const data=JSON.parse(fs.readFileSync(new URL('./history.json',import.meta.url)));
test('四边形由三个先前顶点推到目标行，排除共线、小数和错行',()=>{
 const cases=[[[10,-4],[12,-2],[8,-2],1,'square',10],[[10,-6],[12,-4],[6,-2],1,'rectangle',8],[[10,-6],[14,-3],[6,-3],1,'diamond',10],[[10,-6],[12,-3],[7,-3],1,'parallel',9],[[10,-6],[12,-4],[18,-4],2,'trapezoid',22],[[10,-6],[14,-2],[18,-2],.5,'trapezoid',20]];
 for(const [a,b,c,r,kind,x] of cases)assert.deepEqual(fourthCorner(a,b,c,r),{kind,d:[x,0]});
 for(const [a,b,c,r] of [[[1,-4],[2,-2],[2,-2],1],[[1,-4],[2,-2],[5,-1],.5],[[1,-4],[2,-2],[4,-1],1]])assert.equal(fourthCorner(a,b,c,r),null);
});
test('跨30期遗漏或断期不能补成图形，30期矩形可在开奖前形成',()=>{
 const past=Array.from({length:30},(_,i)=>({issue:'2026'+String(70-i).padStart(3,'0'),date:new Date(Date.UTC(2026,5,10-i)).toISOString().slice(0,10),main:[],extra:[]}));
 past[29].main=[17];past[14].main=[2,32];
 const find=rows=>globalShapes(rows,'main',33).groups.find(g=>g.kind==='square'&&g.span===30)?.marks.has(17);
 assert.equal(find(past),true);assert(!find(past.slice(0,29)));assert(!find(past.filter((_,i)=>i!==10)));
});
for(const game of ['ssq','dlt'])test(game+' 两区形状只按图形种类计分，留档、票面和副区大小一致',()=>{
 const rows=data[game].slice(0,100),plan=jointPlan(rows,game),html=ticketSignals(plan);
 for(const part of ['main','extra']){
  const max=(game==='ssq'?[33,16]:[35,12])[part==='main'?0:1];
  const shape=globalShapes(rows,part,max),rank=applyShapeEvidence(Array.from({length:max},(_,i)=>({n:i+1,score:.3})),shape);
  for(const f of rank){
   const eligible=new Set(shape.groups.filter(g=>g.marks.size<=Math.floor(max/4)&&g.marks.has(f.n)).map(g=>g.kind));
   assert.deepEqual(new Set(f.shapeKinds),eligible);assert.equal(f.shapeUnits,Math.min(2,eligible.size*.5));
   assert.equal(f.score,.3+f.shapeUnits/(max-1));
  }
  const group=shape.groups.find(g=>g.kind==='trapezoid');
  if(group){
   const ns=[...group.marks.keys()], periods=rows.map(r=>r.issue);
   assert(polygonView(shape.groups,group.kind,group.span,periods,ns[0],max,ns.slice(0,1)).includes('实际开出'));
  }
  assert.deepEqual(Object.keys(plan.geometry[part]).map(Number),plan.stages[2][part]);
  for(const n of plan.stages[2][part])for(const p of plan.geometry[part][n]){
   assert(p.marked<=Math.floor(max/4));assert(html.includes(shapeNames[p.kind]));assert(p.points.some(([x,t])=>t===0&&x===n));
   for(const [x,t] of p.points)if(t<0)assert(rows[-t-1][part].includes(x));
  }
 }
 assert.equal(ticketSignals({}), '');assert(html.includes('正式票逐号依据'));
});

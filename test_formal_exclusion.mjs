import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {officialExclusions,evaluateKills,classifyKill} from './engine.js';
import {jointPlan} from './joint-rule.js';import {stagedResearch} from './selection-engine.js';import {selectCompound,COMPOUND_TYPES} from './decision-engine.js';
const data=JSON.parse(fs.readFileSync(new URL('./history.json',import.meta.url)));
for(const g of ['ssq','dlt'])test(g+' formal exclusion never enters joint or A/B/C pools and alternative compounds',()=>{
 const rows=data[g].slice(0,300),j=jointPlan(rows,g);assert.deepEqual(j.exclusions,officialExclusions(rows,g));
 const stages=[...j.stages,...j.proposals.map(main=>({main,extra:[]})),{main:j.gold,extra:[]}];
 for(const m of ['analyst','veteran','trend']){
  const p=stagedResearch(rows,g,m);
  stages.push(p.source,...p.stages,p.single,p.compound,...COMPOUND_TYPES[g].map(type=>selectCompound(rows,g,p.compound,type)));
 }
 for(const p of stages)for(const k of ['main','extra'])assert.ok(p[k].every(n=>!j.exclusions[k].some(x=>x.number===n)));
 const bt=evaluateKills(rows,g,{train:30,test:60,mainCount:1,extraCount:1});
 for(const [k,agg] of [['randomMain','randMain'],['randomExtra','randExtra'],['badMain','badMain'],['badExtra','badExtra']])assert.equal(bt[agg],bt.items.reduce((a,r)=>a+r[k],0));
});
test('long gaps survive a short frequency window, and invalid counts are rejected',()=>{
 const rows=Array.from({length:55},(_,i)=>({issue:String(80-i),main:i===42?[33]:[1],extra:[1]}));
 const list=classifyKill(rows,'ssq','miss',27,1,30);
 assert.equal(classifyKill(rows,'ssq','cold',1,1,30).main[0].lowerBound,true);
 assert.ok(list.main.every(x=>x.miss===55));
 const row=rows.map((d,i)=>({...d,main:i===42?[2]:i===43?[3]:Array.from({length:31},(_,k)=>k===0?1:k+3)}));
 assert.equal(classifyKill(row,'ssq','miss',1,1,30).main[0].miss,43);
 assert.throws(()=>classifyKill(rows,'ssq','cold',1.5,1,30));
});

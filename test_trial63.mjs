import test from 'node:test'
import assert from 'node:assert/strict'
import {trial63} from './trial63.js'

const array=n=>Array.from({length:n},(_,i)=>i+1)
const make=(g,seq)=>seq.map((main,i)=>({issue:String(2026001+i),main,extra:g==='ssq'?[1]:[1,12]}))
const series=make('ssq',[
 [1,2,6,17,18,31],[3,4,8,17,22,32],[2,7,10,19,20,21],
 [5,8,9,23,24,25],[3,4,5,6,7,8],[4,7,9,17,19,32],
 [2,4,6,17,20,27],[2,9,13,18,22,33]
])
test('至少三连计入重叠样本，末期没有目标期不计；双向斜连不越过截止期',()=>{
 const result=trial63('ssq',series,[...array(14),19],array(8),[3,5],[])
 assert.deepEqual(result.conditions.big,{length:3,n:2})
 assert.deepEqual(result.signals[19].diag.map(d=>[d.a,d.b,d.hits,d.total]),[[17,18,0,0]])
 const ascending=structuredClone(series)
 ascending[1].main=[3,4,8,18,22,32]
 const diag=trial63('ssq',ascending,[...array(14),19],array(8),[3,5],[]).signals[19].diag
 assert.deepEqual(diag.map(d=>[d.a,d.b,d.hits,d.total]),[[17,18,1,1]])
 assert.throws(()=>trial63('ssq',[...series].reverse(),array(15),array(8),[3],[]))
})
test('与单式重复时优先移除复式中的重合，不改锁单，不触碰精选外号码',()=>{
 const fixed={main:array(6),extra:[1]}
 const inputs=['ssq',series,array(15),array(8),[1,2],[fixed,fixed]]
 const orig=structuredClone(inputs)
 const result=trial63(...inputs)
 assert.equal(result.before.duplicates,2)
 assert.equal(result.after.duplicates,0)
 assert.equal(result.lockedDuplicates,1)
 assert.ok(result.out<=6&&result.in>=9&&result.in<=15)
 assert.deepEqual(inputs,orig);assert.deepEqual(result,trial63(...inputs))
})
test('六种复式逐一展开；01 单独计数，各形态贴合度位于闭区间 [0,1]',()=>{
 const d=make('dlt',series.map(r=>r.main.slice(1)))
 for(const [g,rows,n,b,c] of [['ssq',series,8,2,28],['ssq',series,8,1,28],['ssq',series,7,4,7],['dlt',d,7,3,21],['dlt',d,7,2,21],['dlt',d,5,7,1]]){
  const {before,after}=trial63(g,rows,array(15),array(n),array(b),[])
  assert.equal(before.groups,c);assert.equal(after.groups,c)
  for(const z of [before,after])assert.ok(Object.values(z.by).every(x=>x>=0&&x<=1+1e-12))
  if(n===8)assert.equal(before.count.prime,5)
 }
})

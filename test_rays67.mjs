import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {trace67} from './rays67.js'
const rows=a=>a.map(main=>({main,extra:[]}))
const next=a=>trace67('dlt',rows(a)).future
const has=(a,n,type)=>next(a).some(t=>t.n===n&&t.types.includes(type))
const historyFile=new URL('./history.json',import.meta.url)
const data=JSON.parse(fs.readFileSync(fs.existsSync(historyFile)?historyFile:new URL('../v66/history.json',import.meta.url)))
for(const g of ['ssq','dlt'])data[g].sort((a,b)=>a.issue-b.issue)
const qtypes=['box','par','trap','dia']

test('两点外推及三点实线，不得绕号或凭一个点画向未来',()=>{
 assert.deepEqual(next([[7]]),[])
 assert.equal(has([[7],[7]],7,'repeat'),true)
 assert.equal(has([[17],[18]],19,'step'),true)
 assert.equal(has([[19],[18]],17,'step'),true)
 assert.equal(has([[19],[18]],19,'v'),true)
 assert.equal(has([[17],[18]],17,'iv'),true)
 assert.equal(has([[17],[],[20],[]],23,'skip'),true)
 assert.equal(has([[18],[],[18],[]],18,'skip'),true)
 assert.equal(has([[17],[21]],25,'step'),false)
 assert.equal(has([[34],[35]],1,'step'),false)
 assert.equal(has([[2],[1]],35,'step'),false)
 assert.equal(next([[21],[24]]).filter(t=>t.n===27).length,1)
 assert.equal(trace67('dlt',rows([[17],[18],[19]])).history.filter(t=>t.type==='step').length,1)
})
test('斜置四边形有三个历史顶点才投影，实开后闭合，两个底点均未知不可投影',()=>{
 for(const [type,a,n] of [['box',[[10],[11],[8]],9],['par',[[10],[12],[10]],12],['trap',[[10],[9,11],[]],11],['dia',[[10],[9,11]],10]]){
  assert.ok(has(a,n,type),type)
  assert.ok(!has(a.map((r,i)=>i===0?[]:r),n,type))
  const p=trace67('dlt',rows([...a,[n]])).history.find(p=>p.type===type)
  assert.ok(p,type)
  assert.deepEqual(p.pts[0],p.pts[4])
 }
 assert.ok(!next([[],[4,7]]).some(t=>t.paths.some(p=>qtypes.includes(p.type))))
 for(const [type,a] of [['box',[[4,6],[4,6]]],['par',[[4,6],[6,8]]],['trap',[[4,7],[5,6]]]])assert.ok(trace67('ssq',rows(a)).history.some(p=>p.type===type))
})
test('两彩、两区、排序、窗口一致性、历史命中、唯一未来格及边界',()=>{
 for(const g of ['dlt','ssq'])for(const k of [0,6,125,256,560,1502,data[g].length-100]){
  const raw=data[g].slice(k,k+100),old=JSON.stringify(raw)
  const {history,future}=trace67(g,raw)
  assert.equal(JSON.stringify(raw),old)
  for(const size of [4,15,30,50])assert.deepEqual(trace67(g,raw.slice(-size)).future,future.map(x=>({...x,paths:x.paths.map(p=>({...p,pts:p.pts.map(([n,i])=>[n,i+size-100])}))})))
  for(const p of history){
   assert.ok(p.pts.every(([n,i])=>raw[i][p.side].includes(n)))
   if(qtypes.includes(p.type)){assert.equal(p.pts.length,5);assert.deepEqual(p.pts[0],p.pts.at(-1))}
  }
  for(const side of ['main','extra']){
   const group=future.filter(x=>x.side===side)
   const max=g==='dlt'?(side==='main'?35:12):(side==='main'?33:16)
   assert.equal(new Set(group.map(t=>t.n)).size,group.length)
   const age=x=>x.paths.flatMap(t=>t.pts).reduce((s,p)=>s+100-p[1],0)
   assert.deepEqual(group,[...group].sort((a,b)=>b.types.length-a.types.length||b.paths.length-a.paths.length||age(a)-age(b)||a.n-b.n))
   for(const item of group){
    assert.ok(item.n>=1&&item.n<=max)
    assert.equal(new Set(item.types).size,item.types.length)
    assert.deepEqual(new Set(item.types),new Set(item.paths.map(p=>p.type)))
    for(const p of item.paths){
     assert.equal(p.side,side)
     assert.deepEqual(p.pts.at(-1),[item.n,100])
     assert.ok(p.pts.slice(0,-1).every(([n,i])=>raw[i][side].includes(n)))
     assert.equal(p.pts.length,qtypes.includes(p.type)?4:3)
    }
   }
  }
 }
})
import {synced67,paths67,styles67,arrows67,targets67,layout66} from './board66.js'
import {auditCoverage67} from './focus61.js'
test('主单与后区重号提醒，按付费注数展开，候选池不计入',()=>{
 const out=auditCoverage67('dlt',{main:[2,6,17,18,23,25,32],extra:[6,8,12]},[{main:[1,2,6,15,25],extra:[4,12]},{main:[2,6,17,25,32],extra:[8,12]},{main:[2,6,17,25,32],extra:[6,12]}],{main:[2,17,18,23,32]})
 assert.deepEqual(out,{min:3,max:5,total:66,counts:[0,1,0,32,30,3],parity:[66,0,0],distinct:4})
 const ss=auditCoverage67('ssq',{main:[1,2,3,4,5,6,7,8],extra:[1,2]},[],{main:[9,10,11,12,13,14]})
 assert.equal(ss.total,56);assert.equal(ss.min,0);assert.equal(ss.max,0);assert.deepEqual(ss.parity,[28,28])
})
test('临时补录限于未同步的 26147，不修改站点原始历史，不重复覆盖',()=>{
 const a=data.dlt.filter(r=>r.issue<=2026147).slice(-15)
 const s=synced67('dlt',a)
 assert.equal(s.temp,true);assert.equal(a.length,15);assert.equal(s.raw.at(-1).issue,'2026148')
 assert.equal(synced67('dlt',s.raw).temp,false);assert.equal(synced67('ssq',a).temp,false)
 for(const x of trace67('dlt',a).future)assert.ok(!s.raw.at(-1)[x.side].includes(x.n))
})
test('历史与下期分层可关。九类筛选、单点聚焦、箭头落点与选组位置',()=>{
 for(const g of ['ssq','dlt']){
  const r=data[g].filter(x=>x.issue<=2026147).slice(-15),v=trace67(g,r),o=styles67()
  assert.equal(paths67(g,r,v,o),'');assert.deepEqual(targets67(v,o),[])
  o.on=true;o.special=false;o.arrows=false
  assert.equal((paths67(g,r,v,o).match(/<polyline/g)||[]).length,7)
  o.base=false
  assert.equal(paths67(g,r,v,o),'')
  o.special=true;o.arrows=true
  assert.ok(paths67(g,r,v,o).includes('stroke='))
  const all=targets67(v,o);assert.ok(all.length>0)
  for(const [w,h] of [[390,590],[844,230],[1380,700]]){
   const dim=layout66(g,w,h,15,4)
   for(let i=0;i<4;i++){
    const to=dim.rh*(15.5+i),arcs=arrows67(g,all,15,dim,to)
    assert.ok(arcs.includes('<path')&&!arcs.includes('NaN')&&!arcs.includes('undefined'))
    assert.ok([...arcs.matchAll(/d="M[^ ]+ ([^ ]+) L/g)].every(m=>Math.abs(to-(+m[1]))<=dim.rh/2))
   }
  }
  o.chosen=all[0].side+all[0].n;assert.equal(targets67(v,o).length,1)
  o.chosen='';o.onlyMulti=true;assert.ok(targets67(v,o).every(x=>x.types.length>=2))
  o.types.clear();assert.deepEqual(targets67(v,o),[])
 }
})

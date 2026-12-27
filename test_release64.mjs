import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read=n=>fs.readFileSync(n,'utf8')
function start(){
 const nodes={},errors=[],ctx={atlasTest64:{},URLSearchParams,location:{search:''},console:{error:x=>errors.push(x)},document:{getElementById:id=>nodes[id]??={scrollIntoView(){}},addEventListener(){}}}
 vm.createContext(ctx)
 vm.runInContext(read('atlasData64.js'),ctx)
 const hist=JSON.parse(read('history.json'))
 ctx.H64=Object.fromEntries(['ssq','dlt'].map(g=>[g,hist[g].filter(r=>r.issue<=ctx.ATLAS64.ends[g])]))
 vm.runInContext(read('atlas64.js'),ctx)
 return {ui:ctx.atlasTest64,D:ctx.ATLAS64,nodes,errors}
}
test('64 • 52 个指标全量匹配，紧邻下一期计数、零频和分段',()=>{
 const {ui,D,nodes}=start(),{db,q,change,conditions}=ui
 let num=0,states=0
 for(let g of ['ssq','dlt'])for(let s of ['main','extra']){
  change('g',g);change('s',s)
  for(let [f,o] of Object.entries(D.catalog[g][s])){
   const labels=db[g].map(x=>x[s+'Stats'][f]).filter(v=>v!=null)
   const meta=D.meta[g].meta[s+'.'+f]
   assert.ok(labels.every(t=>Object.hasOwn(o,t)),g+s+f)
   assert.equal(new Set(labels).size,meta.seen)
   q.f=f;let r=conditions(false)
   assert.equal(r.rows.length,meta.states)
   assert.equal(r.rows.reduce((p,x)=>p+x.n,0),labels.length-1)
   num++;states+=meta.states
  }
 }
 assert.equal(num,52);assert.equal(states,926)
 change('g','ssq');change('len','3')
 let x=conditions(false).rows
 assert.equal(x.map(t=>t.n).join(','),'0,1,36,160,46,1,0')
 assert.equal(x[2].ct['4:2'],15);assert.equal(x[2].ct['3:3'],12)
 change('rule','exact');assert.equal(conditions(false).rows[3].n,106)
 change('rule','two');change('first','2:4')
 assert.equal(conditions(false).rows[3].n,db.ssq.slice(1,-1).filter((a,i)=>a.mainStats.big==='3:3'&&db.ssq[i].mainStats.big==='2:4').length)
 change('dest','extra.prime');change('win','10');assert.ok(conditions(false).rows.reduce((c,y)=>c+y.n,0)<=10)
 change('base','2026146');assert.match(nodes.basis.textContent,/2026146/)
 assert.throws(()=>ui.check({ssq:[db.ssq[0],db.ssq[0],db.ssq[2]]},'ssq'),/缺失/)
})
test('64 • 方向去重、跨区、遗漏、后区双号、历史基期及四个视图',()=>{
 const {ui,nodes}=start(),{change,families}=ui
 const html=()=>nodes.panel.innerHTML
 change('tab','paths')
 let a=families(1,1)[17]
 assert.deepEqual([a.n,a.h,a.t,a.y],[50328,9144,3543,3414])
 for(let g of ['ssq','dlt'])for(let s of ['main','extra']){
  change('g',g);change('s',s);change('tab','paths')
  for(let how of ['family','triple','lead','same','gap','pair','square']){
   change('how',how);assert.doesNotMatch(html(),/NaN|undefined|Infinity/)
  }
  change('tab','test');assert.match(html(),/概率误差/)
  change('tab','all');assert.match(html(),/反查/)
 }
 change('g','dlt');change('s','extra');change('tab','paths');change('how','pair');change('a','12')
 assert.match(html(),/509/);assert.match(html(),/01 \+ 12<\/td><td>7<\/td>/)
 change('logic','or');assert.match(html(),/01 \+ 12<\/td><td>163<\/td>/)
})
test('64 • 复式 826 组配额与联合可行组合，全部配额注数守恒',()=>{
 const {ui,D,nodes}=start(),{change,quota,solve,leaders}=ui
 let count=0
 for(let [key,data] of Object.entries(D.pools)){
  const [g,s,mode,f]=key.split('/')
  if(g!==ui.q.g)change('g',g)
  let arr=quota(g,s,f,mode,Object.keys(D.catalog[g][s][f]))
  assert.equal(arr.length,data.choices)
  let expected={'8+1':28,'8+2':56,'7+4':28,'7+2':21,'7+3':63,'5+7':21}[mode]
  for(let row of arr)assert.equal(row.c.reduce((c,x)=>c+x,0)*row.other,expected)
  count+=arr.length
 }
 assert.equal(count,826)
 for(let g of ['ssq','dlt'])for(let s of ['main','extra']){
  change('g',g);change('s',s);change('tab','pool')
  assert.match(nodes.panel.innerHTML,/各项首位能否同时满足/)
  assert.equal(solve(leaders().map(t=>({...t,top:Object.keys(D.catalog[g][s][t.f])}))),D.joint[g+'/'+s].draws)
  change('tab','all')
 }
})
test('64 • 原复选号留档只读，形态总表按各自截止时的连长查询',()=>{
 const {ui,D,nodes}=start(),{change,db,q}=ui
 const source=JSON.parse(read('research.json')).records
 const baseline=JSON.stringify(source)
 ui.addRecords(source)
 for(let game of ['ssq','dlt']){
  change('g',game)
  for(let side of ['main','extra']){
   change('s',side)
   const key=game+'/'+db[game].at(-1).issue
   if(ui.records[key]){
    change('tab','pool')
    assert.match(nodes.panel.innerHTML,/主研究员原复式/)
    assert.match(nodes.panel.innerHTML,game==='ssq'?/共 56 注/:/共 63 注/)
    assert.doesNotMatch(nodes.panel.innerHTML,/undefined|NaN/)
   }
   change('tab','all');change('quick','repeat')
   assert.equal(q.len,String(ui.leaders(['repeat'])[0].l))
   assert.equal(q.dest,'same')
   assert.ok(nodes.panel.innerHTML.includes('当前连长与下期主备'))
   assert.ok(nodes.panel.innerHTML.includes('完整转移表'))
  }
 }
 assert.equal(baseline,JSON.stringify(source))
})
test('70 • 总表末行以真实结算状态判定，不能拿本页截断位置充当未开奖标记',()=>{
 const {ui,nodes}=start()
 const source=JSON.parse(read('research.json')).records
 for(const g of ['ssq','dlt']){
  ui.change('g',g)
  const base=ui.db[g].at(-1).issue
  const record=source.find(r=>r.game===g&&r.baseIssue===base)
  assert.ok(record)
  const k=g+'/'+base
  ui.addRecords([{...record,status:'pending'}])
  assert.equal(ui.records[k],undefined)
  const result={...record,status:'settled',actual:{issue:String(+base+1),date:record.targetDate}}
  ui.addRecords([{...result,actual:{...result.actual,date:'1900-01-01'}}])
  assert.equal(ui.records[k],undefined)
  ui.addRecords([result])
  assert.deepEqual(ui.records[k].main,record.joint.stages[2].main)
  ui.change('tab','pool')
  assert.match(nodes.panel.innerHTML,/主研究员原复式/)
 }
})

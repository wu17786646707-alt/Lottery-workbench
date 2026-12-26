import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {cfg66,shape66,fees66,draws66} from './grid66.js'

// In the workbench the history file is adjacent to this test.
const historyFile=new URL('./history.json',import.meta.url)
const hist=JSON.parse(readFileSync(existsSync(historyFile)?historyFile:new URL('../v65/history.json',import.meta.url),'utf8'))
const seq=n=>Array.from({length:n},(_,i)=>i+1)

test('66 · 主副区规则、分区边界、质合 01 分列及空选号',()=>{
 assert.deepEqual(cfg66('ssq'),{N:33,K:6,B:16,E:1,bounds:[11,22],big:17,main:'红球',extra:'蓝球'})
 assert.deepEqual(cfg66('dlt'),{N:35,K:5,B:12,E:2,bounds:[12,24],big:18,main:'前区',extra:'后区'})
 assert.deepEqual(shape66('ssq',[33,22,17,12,11,1]),{sum:96,span:32,zone:'2:3:1',odd:'4:2',big:'3:3',prime:'2:3:1',road:'2:2:2'})
 assert.deepEqual(shape66('dlt',[12,13,18,24,25]),{sum:92,span:13,zone:'1:3:1',odd:'2:3',big:'3:2',prime:'1:4:0',road:'3:2:0'})
 assert.deepEqual(shape66('ssq',[]),{sum:0,span:0,zone:'0:0:0',odd:'0:0',big:'0:0',prime:'0:0:0',road:'0:0:0'})
 assert.equal(shape66('dlt',[1]).span,0)
 assert.throws(()=>shape66('ssq',[1,1]))
 assert.throws(()=>shape66('dlt',[36]))
 assert.throws(()=>cfg66('bad'))
})

test('66 · 单式、复式、未选足和整区全选金额',()=>{
 for(const [g,a,b,bets] of [
  ['ssq',6,1,1],['ssq',7,4,28],['ssq',8,2,56],['ssq',8,1,28],
  ['dlt',5,2,1],['dlt',7,2,21],['dlt',7,3,63],['dlt',5,7,21],
  ['dlt',10,2,252],['ssq',33,16,17721088],['dlt',35,12,21425712],
  ['ssq',0,0,0],['ssq',5,16,0],['dlt',5,1,0],['dlt',4,12,0]
 ])assert.deepEqual(fees66(g,seq(a),seq(b)),{bets,cost:2*bets,ready:bets>0})
 for(const invalid of [[0],[2,2],['2'],[1.5],[13],new Array(2),null])assert.throws(()=>fees66('dlt',[],invalid))
})

test('66 · 大乐透 26133 至 26147 逐行核对给定参照图',()=>{
 const rows=draws66('dlt',hist.dlt.filter(r=>r.issue<='2026147')).slice(-15)
 const view=rows.map(q=>[q.issue.slice(2),q.weekday,q.main.join(','),q.extra.join(','),q.stats.sum,q.stats.span,q.stats.zone,q.stats.odd].join(' ')).join('\n')
 assert.equal(view,[
 '26133 六 10,11,25,30,32 9,10 108 22 2:0:3 2:3',
 '26134 一 4,15,17,24,31 6,9 91 27 1:3:1 3:2',
 '26135 三 1,8,20,24,33 3,4 86 32 2:2:1 2:3',
 '26136 六 1,12,24,28,32 1,8 97 31 2:1:2 1:4',
 '26137 一 1,6,10,17,26 2,5 60 25 3:1:1 2:3',
 '26138 三 5,6,8,17,19 6,8 55 14 3:2:0 3:2',
 '26139 六 3,13,17,29,32 4,5 94 29 1:2:2 4:1',
 '26140 一 2,4,12,18,27 5,12 63 25 3:1:1 1:4',
 '26141 三 1,2,6,18,34 8,11 61 33 3:1:1 1:4',
 '26142 六 13,23,28,31,35 3,9 130 22 0:2:3 4:1',
 '26143 一 1,4,21,25,28 6,10 79 27 2:1:2 3:2',
 '26144 三 11,23,24,26,31 6,12 115 20 1:2:2 3:2',
 '26145 六 13,16,17,25,29 1,10 100 16 0:3:2 4:1',
 '26146 一 2,11,15,21,25 2,12 74 23 2:2:1 4:1',
 '26147 三 2,17,18,23,32 5,12 92 30 1:3:1 2:3'
 ].join('\n'))
 assert.deepEqual(rows[0].missMain,[3,1,5,16,6,6,3,12,1,0,0,4,5,4,13,1,4,2,2,5,11,9,8,11,0,1,3,10,2,0,16,0,4,5,1])
 assert.deepEqual(rows[0].missExtra,[9,3,6,2,38,1,2,4,0,0,1,5])
 assert.deepEqual(rows.slice(0,5).map(r=>r.missExtra[4]),[38,39,40,41,0])
 assert.deepEqual(rows.slice(1,7).map(r=>r.hotMain),[[24],[1,24],[1,24],[1,17],[17],[17]])
 assert.deepEqual(rows.at(-1).missExtra,[2,1,5,8,0,3,16,6,5,2,6,0])
 assert.deepEqual(rows.at(-1).repeatExtra,[12])
 assert.deepEqual(rows.at(-1).repeatMain,[2])
 assert.deepEqual(rows.at(-1).hotMain,[])
})

test('66 · 两彩全库独立检查每一个遗漏格和重复号，顺序不影响值，原数据不变',()=>{
 for(const g of ['ssq','dlt']){
  const base=hist[g],old=JSON.stringify(base)
  const rows=draws66(g,base),cfg=cfg66(g)
  assert.deepEqual(draws66(g,base.slice().reverse()),rows)
  assert.equal(JSON.stringify(base),old)
  for(const [s,label,max] of [['main','Main',cfg.N],['extra','Extra',cfg.B]]){
   const last=Array(max+1).fill(-1)
   rows.forEach((r,i)=>{
    const drawn=r[s],repeat=drawn.filter(x=>last[x]===i-1&&i>0)
    assert.deepEqual(r['repeat'+label],repeat)
    for(const n of drawn)last[n]=i
    for(let n=1;n<=max;n++)assert.equal(r['miss'+label][n-1],i-last[n])
   })
  }
 }
})

test('66 · 首期、跨年、闰日、缺期、重复、越界和日期异常',()=>{
 const a={issue:'2025150',date:'2025-12-31',main:[1,2,3,4,5],extra:[1,12]}
 const b={...a,issue:'26001',date:'2026-01-03'}
 const c={...a,issue:'2026002',date:'2026-01-05'}
 const d=draws66('dlt',[c,b,a])
 assert.deepEqual(d.map(r=>r.issue),['2025150','2026001','2026002'])
 assert.deepEqual(d.map(r=>r.hotExtra),[[1,12],[1,12],[1,12]])
 assert.deepEqual(d.map(r=>r.missMain[34]),[1,2,3])
 assert.deepEqual(draws66('dlt',[b,a])[0].hotExtra,[])
 assert.equal(draws66('dlt',[{...a,issue:'2024021',date:'2024-02-29'}])[0].weekday,'四')
 assert.deepEqual(draws66('ssq',[]),[])
 for(const invalid of [[a,a],[a,c],[b,{...c,date:b.date}],[{...a,date:'2025-02-29'}],[{...a,date:'2026-01-01'}],[{...a,main:[1,2,3,4,4]}],[{...a,extra:[1]}],[{...a,issue:'2025000'}],null])assert.throws(()=>draws66('dlt',invalid))
})

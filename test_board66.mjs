import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {draws66,fees66} from './grid66.js'
import {key66,restore66,edit66,toText66,layout66,bank66,renderMarkup66} from './board66.js'

const local=new URL('./history.json',import.meta.url)
const history=JSON.parse(readFileSync(existsSync(local)?local:new URL('../v65/history.json',import.meta.url),'utf8'))
const dlt=draws66('dlt',history.dlt.filter(r=>r.issue<='2026147')).slice(-15)
const example={main:[1,6,11,13,20,21,25,30,31],extra:[8,11]}
const empty={main:[],extra:[]}
const count=(html,needle)=>html.split(needle).length-1
const put=(g,s,p,i=s.idx)=>{
 for(const side of ['main','extra'])for(const n of p[side].slice().reverse())edit66(g,s,'toggle',i,side,n)
}
const numbers=html=>Array.from(html.matchAll(/data-side="(main|extra)" data-n="(\d+)"/g),m=>m[1]+m[2])
const columnNames=(a,b)=>Array.from({length:a+b},(_,i)=>i<a?'main'+(i+1):'extra'+(i-a+1))
const metadata=html=>Array.from(html.matchAll(/<span class="meta66[^"]*">([^<]*)<\/span>/g),m=>m[1])

test('66 · 选号按彩种隔离，草稿与预选可恢复，损坏记录不进入表格',()=>{
 assert.notEqual(key66('ssq'),key66('dlt'))
 const fresh=restore66('dlt')
 assert.deepEqual(fresh,{rows:[empty,empty,empty,empty],idx:0,shelf:[]})
 const raw={rows:[{main:[35,1],extra:[]},example],idx:1,shelf:[example]}
 const restored=restore66('dlt',JSON.stringify(raw))
 assert.deepEqual(restored.rows[0].main,[1,35])
 assert.equal(restored.idx,1)
 assert.deepEqual(restored.shelf,[example])
 assert.equal(restore66('dlt',JSON.stringify({...raw,idx:8})).idx,0)
 assert.deepEqual(restore66('ssq',JSON.stringify(raw)),restore66('ssq'))
 for(const bad of [{rows:[]},{rows:[{main:[1,1],extra:[]}]},{rows:[{main:[],extra:[13]}]},
  {shelf:[empty]},{shelf:[{main:['<b>'],extra:[]}]},{rows:Array(33).fill(empty)},{shelf:Array(101).fill(example)}]){
  assert.deepEqual(restore66('dlt',JSON.stringify({...raw,...bad})),fresh)
 }
 assert.deepEqual(restore66('dlt','{"rows":'),fresh)
})

test('66 · 参照图 9+2 自选，重复点击撤销，不能保存残缺或重复预选',()=>{
 const s=restore66('dlt')
 put('dlt',s,example,1)
 assert.equal(s.idx,1)
 assert.equal(toText66(s.rows[1]),'01 06 11 13 20 21 25 30 31 + 08 11')
 assert.deepEqual(fees66('dlt',s.rows[1].main,s.rows[1].extra),{ready:true,bets:126,cost:252})
 assert.deepEqual(s.rows[0],empty)
 edit66('dlt',s,'toggle',1,'extra',8)
 assert.deepEqual(s.rows[1].extra,[11])
 assert.throws(()=>edit66('dlt',s,'save'))
 edit66('dlt',s,'toggle',1,'extra',8)
 edit66('dlt',s,'save')
 assert.throws(()=>edit66('dlt',s,'save'))
 edit66('dlt',s,'toggle',1,'main',1)
 edit66('dlt',s,'load',0)
 assert.equal(s.idx,0)
 assert.deepEqual(s.rows[0],example)
 edit66('dlt',s,'toggle',0,'extra',1)
 assert.deepEqual(s.shelf,[example])
 edit66('dlt',s,'remove',0)
 assert.deepEqual(s.shelf,[])
 assert.throws(()=>edit66('dlt',s,'load',0))
 assert.deepEqual(restore66('dlt',JSON.stringify(s)),s)
})

test('66 · 双色球草稿移动、复制、清空、删除、跨页添加与边界',()=>{
 const p={main:[1,2,3,4,5,33],extra:[16]},s=restore66('ssq')
 const edit=(op,...args)=>edit66('ssq',s,op,...args)
 put('ssq',s,p)
 edit('up')
 assert.equal(s.idx,0)
 edit('down')
 assert.equal(s.idx,1)
 assert.deepEqual(s.rows.slice(0,2),[empty,p])
 edit('up')
 edit('save')
 edit('dup')
 assert.equal(s.idx,4)
 edit('down')
 assert.equal(s.idx,4)
 edit('toggle',4,'extra',16)
 assert.deepEqual(s.rows[0],p)
 edit('clear')
 assert.deepEqual(s.rows[4],empty)
 edit('delete')
 assert.equal(s.idx,3)
 for(let i=0;i<4;i++)edit('delete')
 assert.deepEqual(s.rows,[empty])
 assert.equal(s.idx,0)
 edit('load',0)
 edit('load',0)
 assert.deepEqual(s.rows,[p,p])
 while(s.rows.length<32)edit('add')
 assert.throws(()=>edit('add'))
 assert.throws(()=>edit('dup'))
 edit('row',0)
 assert.deepEqual(s.rows[s.idx],p)
 const before=JSON.stringify(s)
 for(const args of [['row',-1],['row',32],['toggle',0,'main',34],['toggle',0,'extra',17],
  ['toggle',1,'main',0],['toggle',1,'main',1.5],['toggle',0,'wrong',1],['toggle',0,'extra','4'],['unknown']]){
  assert.throws(()=>edit(...args))
  assert.equal(JSON.stringify(s),before)
 }
})

test('66 · 预选 100 组的上限与腾出位置后再添加',()=>{
 const s=restore66('dlt')
 for(let a=1;a<=10;a++)for(let b=11;b<=20;b++){
  s.rows[0]={main:[a,b,21,22,23],extra:[1,2]}
  edit66('dlt',s,'save')
 }
 put('dlt',s,{main:[35],extra:[]})
 assert.throws(()=>edit66('dlt',s,'save'))
 assert.equal(s.shelf.length,100)
 edit66('dlt',s,'remove',99)
 edit66('dlt',s,'save')
 assert.equal(s.shelf.length,100)
 assert.deepEqual(s.shelf[0],s.rows[0])
})

test('66 · 横屏、竖屏与桌面缩放，主副区、固定列和七列形态等宽对齐',()=>{
 for(const [g,n] of [['dlt',47],['ssq',49]]){
  for(const [w,h] of [[390,640],[844,264],[1366,610],[1920,900]]){
   for(const zoom of [0,1,2])for(const groups of [0,1,4]){
    const x=layout66(g,w,h,15,groups,zoom)
    assert.ok(Object.values(x).every(v=>Number.isFinite(v)&&v>0))
    assert.equal(x.numbers,n*x.cw)
    assert.equal(x.paper,x.gut+x.numbers+4*x.mw+3*x.ww)
    assert.ok(x.gut>x.dow && x.ww>=x.mw)
    assert.ok(x.ball<=x.cw && x.ball<=x.rh)
    assert.ok(x.rh*(groups+4)<=h)
    if(w>=844&&zoom===0)assert.ok(x.gut+x.numbers<=w)
   }
   assert.ok(layout66(g,w,h,15,4,2).cw>=layout66(g,w,h,15,4,1).cw)
  }
 }
})

test('66 · 选号区每页最多四行，选中状态、球号、三区分隔与形态同步',()=>{
 for(const [g,a,b,end,side] of [['dlt',35,12,[12,24,35,12],'后区'],['ssq',33,16,[11,22,33,16],'蓝球']]){
  const s=restore66(g)
  put(g,s,{main:[1,a],extra:[b]})
  const html=bank66(g,s)
  assert.equal(count(html,'class="gr pick66'),4)
  assert.equal(count(html,'active66'),1)
  assert.equal(count(html,'aria-pressed="true"'),4)
  assert.equal(count(html,'class="hit66'),3)
  assert.ok(html.includes('aria-label="第1组'+side+b+'" aria-pressed="true"'))
  assert.deepEqual(numbers(html),Array(4).fill(columnNames(a,b)).flat())
  const cuts=Array.from(html.matchAll(/class="num66[^"]* end66"[^>]*data-n="(\d+)"/g),m=>Number(m[1]))
  assert.deepEqual(cuts,Array(4).fill(end).flat())
  assert.deepEqual(metadata(html).slice(0,4),[String(a+1),String(a-1),'1:0:1','2:0'])
  assert.deepEqual(metadata(html).slice(7),Array(21).fill(''))
  edit66(g,s,'dup')
  const next=bank66(g,s)
  assert.equal(count(next,'data-row="4"'),a+b)
  assert.equal(count(next,'data-row="0"'),0)
  assert.equal(bank66(g,s,true),'')
 }
})

test('66 · 大乐透参照图 15 期历史、遗漏、深色连开、星期、统计和后区连线',()=>{
 const html=renderMarkup66('dlt',dlt,restore66('dlt'))
 const [head,rest]=html.split('<div id="hist">')
 const [body]=rest.split('<div id="bank">')
 assert.deepEqual(numbers(head),columnNames(35,12))
 assert.deepEqual(metadata(head),['和值','跨度','区间比','奇偶比','大小比','质合一','012 路'])
 assert.equal(count(body,'class="gr hist66'),15)
 assert.equal(count(body,'class="miss66"'),15*40)
 assert.equal(count(body,'class="hit66'),15*7)
 assert.equal(count(body,'class="hit66 long66"'),9)
 assert.ok(body.includes('后区05 · 遗漏 41 期'))
 assert.ok(body.includes('>26133</button><span class="day66">6</span>'))
 assert.deepEqual(metadata(body).slice(0,4),['108','22','2:0:3','2:3'])
 assert.deepEqual(metadata(body).slice(-7,-3),['92','30','1:3:1','2:3'])
 assert.equal(count(body,'viewBox="0 0 47 15"'),2)
 const points=body.match(/<polyline points="([^"]+)"/)[1].split(' ')
 assert.equal(points.length,30)
 assert.deepEqual(points.slice(0,4),['43.5,0.5','44.5,0.5','40.5,1.5','43.5,1.5'])
 assert.deepEqual(points.slice(-2),['39.5,14.5','46.5,14.5'])
})

test('66 · 双色球倒序仍按开奖时间连线，关闭遗漏与线、收起草稿不会改写历史或自选',()=>{
 const rows=draws66('ssq',[
  {issue:'2026001',date:'2026-01-01',main:[1,2,3,4,5,6],extra:[1]},
  {issue:'2026002',date:'2026-01-04',main:[4,5,11,13,24,33],extra:[16]}
 ])
 const s=restore66('ssq')
 put('ssq',s,example)
 const saved=JSON.stringify([rows,s])
 const html=renderMarkup66('ssq',rows,s,{rev:true})
 assert.ok(html.indexOf('data-issue="2026002"')<html.indexOf('data-issue="2026001"'))
 assert.ok(html.includes('>26002</button><span class="day66">7</span>'))
 assert.ok(html.includes('points="33.5,1.5 48.5,0.5"'))
 assert.ok(html.includes('viewBox="0 0 49 2"'))
 const minimal=renderMarkup66('ssq',rows,s,{lines:false,misses:false,fold:true})
 assert.equal(count(minimal,'class="hit66'),14)
 for(const name of ['class="miss66"','<polyline','class="gr pick66'])assert.ok(!minimal.includes(name))
 assert.ok(minimal.indexOf('data-issue="2026001"')<minimal.indexOf('data-issue="2026002"'))
 assert.equal(JSON.stringify([rows,s]),saved)
})

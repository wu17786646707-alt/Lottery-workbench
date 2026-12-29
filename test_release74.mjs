import {RULE75,verify75} from './records75.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {entries74,formHTML,compare74,proofHTML,studyHTML} from './audit74.js'
import {paired74} from './paired74.mjs'
import {diag74} from './diag74.js'
import {recover74} from './recover74.mjs'
import {verify69} from './records69.js'
import {drawDeadline} from './issue-context.js'
const read=n=>JSON.parse(fs.readFileSync(n+'.json'))
const H=read('history'),B=read('health'),L=read('research'),now=new Date()
test('74 · 两彩试算独立，原档来源可信，已过开奖时间的记录不可用作本期',()=>{
 for(const g of ['dlt','ssq']){
  const x=entries74(g,H,L,B,now)
  assert.match(studyHTML(g),/共用前三期/)
  assert.match(proofHTML(g,L,B.alerts||[]),/开奖前对照/)
  for(const t of x.records.slice(0,2)){
   assert.ok((t.policy===RULE75?verify75:verify69)(t,H[g],L.records))
   const {html,summary:s}=diag74(g,H[g],t)
   assert.equal(s.pairs.length,g==='ssq'?16:66)
   assert.match(html,/逐号评分/)
   assert.match(formHTML(s.plan,g),/跨方案查重/)
   if(t.status==='pending')assert.ok(!entries74(g,H,L,B,new Date(drawDeadline(g,t.targetDate))).live)
  }
 }
})
test('74 · 26149 期原单、形态覆盖和扣分',()=>{
 const r=L.records.find(t=>t.id==='4d48a407')
 assert.ok(r)
 const {summary:s}=diag74('dlt',H.dlt,r)
 assert.equal(s.shapes.main.span.covered,0)
 assert.equal(s.numbers.extra.find(n=>n.n===6).penalty,0.48)
 assert.equal(s.pairs.filter(p=>p.covered).length,6)
 assert.equal(s.pairs.filter(p=>p.aligned).length,3)
 if(r.status==='settled')assert.deepEqual(s.hits.map(t=>[t.main.length,t.extra.length]),[[4,0],[2,0],[0,0],[2,0],[0,0],[1,0]])
 assert.match(compare74(s.plan,'01 04 15 20 28 + 01 10','dlt'),/与原单重复 1 注/)
 const k=structuredClone(H)
 recover74(k)
 assert.equal(recover74(k),false)
 k.dlt.find(x=>x.issue==='2026149').main[0]=2
 assert.throws(()=>recover74(k))
})
test('74 · 固定前三期的登记可回放，篡改即停，已结算期不补登记',()=>{
 const after=paired74(undefined,L.trial73,H,B.games,new Date('2099-01-01'))
 assert.ok(!after.changed)
 if(!L.paired74)return
 const x=paired74(L.paired74,L.trial73,H,B.games,now)
 assert.deepEqual(x.alerts,[])
 assert.deepEqual(x.state,L.paired74)
 for(const g of ['ssq','dlt']){
  if(!L.paired74[g].length)continue
  const bad=structuredClone(L.paired74)
  bad[g][0].lock.plan.comp.main[0]=0
  assert.ok(paired74(bad,L.trial73,H,B.games,now).alerts.length)
 }
})
import {compact74} from './compact74.js'
import {dedup74,parse74} from './tickets74.js'
test('74 · 交叉查重、紧凑输出和输入边界',()=>{
 for(const [g,sample] of [['dlt','胆 01 02 拖 03 04 05 06 07 + 01 02 03'],['ssq','01 02 03 04 05 06 07 + 01 02']]){
  const r=L.records.find(x=>x.game===g&&x.memory69)
  const {plan:p}=verify69(r,H[g])
  const single=p.singles[0].main.join(' ')+' + '+p.singles[0].extra.join(' ')
  const text=[sample,single,sample].join('\n')
  const a=dedup74(p,text,g),c=compact74(p,text,g)
  assert.equal(a.added,g==='dlt'?61:29)
  assert.ok(a.duplicates>=1+(a.added-1)/2)
  const b=dedup74(p,c.text,g)
  assert.equal(b.duplicates,0)
  assert.deepEqual(b.rows.map(t=>t.line).sort(),a.rows.filter(t=>t.status==='new').map(t=>t.line).sort())
  assert.throws(()=>parse74('99 00 + 01 01',g))
  assert.throws(()=>parse74(sample+' ×2',g))
 }
})

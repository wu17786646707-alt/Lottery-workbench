import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {run} from './automation_research.mjs'
import {stats60} from './stats60.js'
import {board50} from './board56.js?v=18.56'
import {render61,wire61} from './focus61.js?v=18.61'
const read=f=>fs.readFileSync(f,'utf8')
const plain=q=>['main','extra'].map(s=>q[s].map(n=>String(n).padStart(2,'0')).join(' ')).join(' + ')
test('61 • 当前两区只有一个锁定来源，点号可查，错期、过期或无原单时暂停',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'compare61-'))
 try{
  const raw=JSON.parse(read('history.json')),t=new Date('2026-12-25T09:00:00+08:00')
  for(const g of ['ssq','dlt'])raw[g]=[stats60[g].endCheck,...raw[g].filter(r=>r.issue<stats60[g].endCheck.issue)]
  fs.writeFileSync(path.join(dir,'history.json'),JSON.stringify(raw))
  run(t,dir)
  const log=JSON.parse(read(path.join(dir,'research.json')))
  for(const g of ['ssq','dlt']){
   const rows=raw[g],d=board50(g,rows,log,null,t),rec=log.records.find(q=>q.game===g)
   const html=render61(d,rows,rec)
   if(g==='dlt'){
    assert.deepEqual(d.publication68.flags,['repeat','parity','duplicate'])
    assert.match(html,/data-hold68="true"/)
    assert.doesNotMatch(html,/data-kind50|data-copy50|textarea|data-see61/)
    for(const q of [rec.joint.stages[2],...rec.joint.review.panel.map(x=>x[3])])assert.ok(!html.includes(plain(q)))
   }else{
   assert.equal(d.ref,rec.id)
   assert.equal(html.match(/data-kind50=/g)?.length,1)
   assert.equal(html.match(/data-copy50/g)?.length,1)
   assert.equal(html.match(/class="reason61 /g)?.length,g==='ssq'?49:47)
   assert.equal(html.match(/class="facts61"/g)?.length,g==='ssq'?49:47)
   for(const part of ['主大底','主精选','主复式','选号依据','未进大底','大底中未进精选','质合','近 20 期','当前遗漏'])assert.ok(html.includes(part),part)
   const ids=Array.from(html.matchAll(/id="(why61-[^"]+)"/g),a=>a[1])
   assert.equal(new Set(ids).size,ids.length)
   for(const [,id] of html.matchAll(/href="#(why61-[^"]+)"/g))assert.ok(ids.includes(id))
   assert.doesNotMatch(html,/undefined|NaN|Infinity|新版试算|旧版试算|对照小池|试验单|data-unique52/)
   for(const q of [rec.joint.stages[2],...rec.joint.review.panel.map(x=>x[3])])assert.ok(html.includes(plain(q)),g)
   const cmp=structuredClone(rec);cmp.study60={data:{plans:{J:'unpublished'}}};cmp.study57={};cmp.study58={}
   assert.equal(render61(d,rows,cmp),html)
   }
   for(const bad of [board50(g,rows,{records:[]},null,t),board50(g,rows,log,null,new Date('2026-12-29')),board50(g,rows,log,{games:{[g]:{latestIssue:'2026999'}}},t)]){
    assert.doesNotMatch(render61(bad,rows,rec),/data-copy50|class="chips61|data-see61/)
   }
   assert.doesNotMatch(render61(d,rows.slice(1),rec),/data-copy50|data-see61/)
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('61 • 历史回算移入复盘页，其他功能、逐号面板与离线依赖保留',()=>{
 const main=read('index.html'),sw=read('sw.js')
 const home=main.split('<section id="home"')[1].split('<section id="decision"')[0]
 assert.ok(home.includes('id="focus61"'))
 assert.doesNotMatch(home,/id="lab60"|id="tools60"|compare60\.html|audit58\.html/)
 assert.equal(main.match(/class="page( active)?"/g).length,13)
 assert.ok(main.indexOf('id="tools60"')>main.indexOf('id="review"'))
 for(const p of ['app.js?v=18.61','focus61.js?v=18.61','focus61.css?v=18.61','reason61.js'])assert.ok(sw.includes(p)&&fs.existsSync(p.split('?')[0]))
 assert.equal(typeof wire61,'function')
})

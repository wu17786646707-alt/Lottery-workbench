import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import {run} from './automation_research.mjs'
import {stats63,after63,layout63,lead63,counts63,lock63,variant63,verify63,home63} from './state63.js'
import {study63} from './summary63.js'
import {stats60} from './stats60.js'
import {match62} from './match62.js'
const read=f=>fs.readFileSync(f,'utf8'), db=JSON.parse(read('history.json')),games=['ssq','dlt']
const rows=Object.fromEntries(games.map(g=>[g,[stats60[g].endCheck,...db[g].filter(r=>r.issue<stats60[g].endCheck.issue)]]))
const s=rows.ssq.toReversed(),d=rows.dlt.toReversed()
test('63 • 连三期、刚到第三期、当前基期分开，向前的下一期不可越界',()=>{
 const series=stats63('ssq',s).big.series
 const q=after63(series,'3:3',3),z=after63(series,'3:3',3,true)
 assert.deepEqual([q.n,z.n],[160,106]);assert.deepEqual(['0:6','1:5','2:4','3:3','4:2','5:1','6:0'].map(a=>q.data[a]?.n||0),[2,6,41,54,44,13,0])
 assert.equal(z.data['3:3'].n,37)
 assert.equal(after63(['3','3','3'],'3',3).n,0)
 assert.equal(after63(['3','3','3','3'],'3',3,true).n,0)
 assert.equal(after63(['4','3','3','3','3'],'3',3,true).n,1)
 const now=stats63('ssq',s).big
 assert.deepEqual([now.run,now.from,now.q.n,now.top[0].n],[2,'4:2',215,79])
 assert.deepEqual(layout63('ssq',[1,3,5,7,18,20,22,24]).counts.big,{'2:4':6,'3:3':16,'4:2':6})
})
test('63 • 斜连、跨期后区、或与且',()=>{
 assert.deepEqual(lead63(s,'main',17,18,19).both,[13,117])
 assert.deepEqual(lead63(d,'main',17,18,19).both,[9,60])
 for(const [n,a,b,c,m] of [[12,75,95,163,509],[2,84,84,161,496]]){
  const r=lead63(d,'extra',n,1)
  assert.deepEqual(r.both,[a,m]);assert.deepEqual(lead63(d,'extra',n,12).both,[b,m])
  assert.deepEqual(counts63(d,r.idx,t=>t.extra.includes(1)||t.extra.includes(12)).both,[c,m])
  assert.deepEqual(counts63(d,r.idx,t=>t.extra.includes(1)&&t.extra.includes(12)).both,[7,m])
 }
})
test('63 • 全部页面标识、导航、版本和静态资源',()=>{
 const pages=fs.readdirSync('.').filter(x=>x.endsWith('.html'))
 const release=JSON.parse(read('manifest.webmanifest')).name.split(' V').at(-1)
 assert.match(release,/^18\.\d+$/)
 assert.ok(pages.length>=31)
 for(const page of pages){
  const source=read(page)
  assert.ok(source.includes(' V'+release+'</title>'),page)
  assert.ok(source.includes('name="workbench-release" content="'+release+'"')&&source.includes('release63.css?v='+release)&&source.includes('release63.js?v='+release)&&source.includes('atlas64.html'),page)
  if(page!=='index.html')assert.ok(source.includes('id="release63"'),page)
 }
 const sw=read('sw.js')
 for(const file of ['run63.js','summary63.js','trial63.js','state63.js','release63.css','release63.js','run63.css','run63.html'])assert.ok(fs.existsSync(file)&&sw.includes(file))
 assert.ok(sw.includes('dual-lottery-v'+release))
 assert.ok(read('atlas64.html').includes('run63.html'))
 assert.deepEqual(games.map(g=>study63.summary[g].n),[3485,2905])
})
test('63 • 新建时留档，沿用原单，不对旧档补写，结算查验并拒绝篡改',()=>{
 const dir=fs.mkdtempSync(os.tmpdir()+'/run63-')
 const save=(n,v)=>fs.writeFileSync(dir+'/'+n+'.json',JSON.stringify(v))
 const load=()=>JSON.parse(read(dir+'/research.json'))
 const now=new Date('2026-12-25T18:00:00+08:00')
 try{
  const h=structuredClone(rows);save('history',h);run(now,dir)
  const log=load(),old=structuredClone(log)
  assert.equal(log.records.length,2)
  for(const r of log.records){
   const g=r.game
   assert.ok(r.study63,r.error63);assert.equal(verify63(r,h[g]),null)
   assert.equal(Boolean(match62(g,h[g],log,null,0,now)),g==='ssq')
   const t=variant63(g,h[g].toReversed(),r)
   assert.equal(t.result.in,g==='ssq'?2:4)
   assert.match(home63(g,h[g],r),/换出/)
   assert.deepEqual(r.study63.trial,t.trial)
   const bad=structuredClone(r);bad.study63.trial.main[0]=99
   assert.throws(()=>verify63(bad,h[g]))
   const late=structuredClone(r);delete late.study63;late.createdAt='2026-12-29T00:00:00Z'
   assert.throws(()=>lock63(late,h[g]))
  }
  for(const r of old.records)delete r.study63
  save('research',old);run(now,dir);assert.deepEqual(load(),old);save('research',log)
  for(const r of log.records){
   const a=h[r.game]
   a.unshift({...a[20],issue:String(+r.baseIssue+1),date:r.targetDate})
  }
  save('history',h);run(new Date('2026-12-27T23:50:00+08:00'),dir)
  const settled=load()
  for(const r of log.records){
   const q=settled.records.find(t=>t.id===r.id)
   assert.deepEqual(q.study63,r.study63);assert.deepEqual(q.picks,r.picks);assert.deepEqual(q.joint,r.joint)
   assert.ok(q.grade63);assert.deepEqual(verify63(q,h[q.game]),q.grade63)
   q.grade63.trial.top=!q.grade63.trial.top
   assert.throws(()=>verify63(q,h[q.game]))
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {review68,audit68,card68} from './guard68.js'
import {issueContext} from './issue-context.js'
import {board50} from './board56.js'
import {render61} from './focus61.js'
import {match62} from './match62.js'
import {run} from './automation_research.mjs'
import {verify56} from './live56.js'
import {stats60} from './stats60.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const data=read('history.json'),game='dlt',now=new Date('2026-12-25T18:00:00+08:00')
const hist=Object.fromEntries(['ssq','dlt'].map(g=>[g,[stats60[g].endCheck,...data[g].filter(t=>t.issue<stats60[g].endCheck.issue)]]))
const rows=hist.dlt,last=rows[0],ticket=(main,extra)=>({main,extra})
const fixture=(cb)=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'publish68-'))
 const save=(n,x)=>fs.writeFileSync(path.join(dir,n+'.json'),JSON.stringify(x))
 const load=n=>read(path.join(dir,n+'.json'))
 try{cb(dir,save,load)}finally{fs.rmSync(dir,{recursive:true,force:true})}
}
test('68 • 大乐透 26148 主复式逐注核对，覆盖与奇偶分开统计',()=>{
 assert.equal(last.issue,'2026147')
 const c=ticket([2,6,17,18,23,25,32],[6,8,12])
 const s=[ticket([1,2,6,15,25],[4,12]),ticket([2,6,17,25,32],[8,12]),ticket([2,6,17,25,32],[6,12])]
 const a=audit68(game,last,c,s)
 assert.deepEqual(a.flags,['repeat','parity','duplicate'])
 assert.deepEqual(a.distribution,[0,0,0,30,30,3])
 assert.deepEqual([a.overlap,a.min,a.compound,a.total,a.unique],[5,3,63,66,64])
 assert.deepEqual(a.duplicates,[1,2])
 assert.ok(audit68(game,last,c,[ticket([1,3,5,7,9],[1,2])]).flags.includes('parity'))
 assert.deepEqual(audit68(game,last,{...c,extra:[3,6,12]}).flags,['repeat'])
 const html=card68(a)
 for(const t of ['暂停展示','至少带 3 个','全偶','B、C','132 元','64 种'])assert.ok(html.includes(t))
 assert.doesNotMatch(html,/data-copy50|textarea|data-see61|02 06 17/)
})
test('68 • 单项边界、整注顺序、坏记录和双彩隔离',()=>{
 const c=ticket([1,2,3,17,18,23,25],[1,2,3]),a=ticket([4,5,6,7,8],[4,5])
 assert.equal(audit68(game,last,c).min,2)
 assert.equal(audit68(game,last,c).hold,false)
 assert.deepEqual(audit68(game,last,{...c,extra:[1,3,5]}).flags,['parity'])
 assert.deepEqual(audit68(game,last,c,[a,ticket([8,7,6,5,4],[5,4])]).flags,['duplicate'])
 assert.equal(audit68(game,last,c,[a,{...a,extra:[5,6]}]).hold,false)
 assert.deepEqual(audit68(game,last,c,[ticket([3,17,18,23,25],[1,3])]).flags,['duplicate'])
 assert.equal(audit68(game,last,ticket([1,2,3,4,5,6],[1,2,3,4])).compound,36)
 assert.equal(audit68(game,last,ticket([1,2,3,4,5],[1,2,3,4,5,6,7])).compound,21)
 for(const p of [null,{...c,extra:[6,6,7]},ticket([0,1,2,3,4],[1,2]),{...c,extra:[1,13]}])assert.deepEqual(audit68(game,last,p).flags,['data'])
 assert.equal(review68({game:'ssq'},hist.ssq).hold,false)
 assert.equal(review68(null,rows).hold,true)
})
test('68 • 生成与读取使用同一保护，旧档不改，等待期无复制，开奖后原单仍可查',()=>fixture((dir,save,load)=>{
 save('history',hist);run(now,dir)
 const log=load('research'),q=log.records.find(p=>p.game===game)
 assert.equal(q.id,'7d730e17')
 assert.ok(verify56(q,rows))
 const a=review68(q,rows)
 assert.deepEqual(a.flags,['repeat','parity','duplicate'])
 assert.deepEqual(load('health').games.dlt.publication68,a)
 assert.equal(issueContext(game,rows,log,now).canRecommend,false)
 assert.equal(match62(game,rows,log,null,0,now),null)
 const html=render61(board50(game,rows,log,null,now),rows,q)
 assert.match(html,/data-ready50="paused"/);assert.doesNotMatch(html,/data-copy50|textarea|data-see61/)
 const fake=structuredClone(q);fake.picks[1].main[0]=35
 assert.deepEqual(review68(fake,rows).flags,['data'])
 assert.deepEqual(review68(q,rows.slice(1)).flags,['data'])
 run(now,dir);assert.deepEqual(load('research'),log)
 const after=new Date('2026-12-26T23:20:00+08:00')
 const complete=[{issue:'2026148',date:'2026-12-26',main:[4,10,23,28,33],extra:[4,9]},...rows]
 save('history',{...hist,dlt:complete});run(after,dir)
 const settled=load('research'),orig=settled.records.find(t=>t.id===q.id)
 assert.equal(orig.status,'settled')
 for(const k of ['picks','compoundPicks','joint','createdAt'])assert.deepEqual(orig[k],q[k])
 assert.equal(match62(game,complete,settled,null,1,after)?.id,q.id)
}))
test('68 • 本地合成的无异常测试样本可查，逐号说明和原档保持一致',()=>fixture((dir,save,load)=>{
 // In-memory test data only, no changes to any actual draw or research record.
 const simulated=[{...last,main:rows[5].main,extra:rows[5].extra},...rows.slice(1)]
 save('history',{...hist,dlt:simulated});run(now,dir)
 const log=load('research'),r=log.records.find(x=>x.game===game)
 assert.equal(review68(r,simulated).hold,false)
 const d=board50(game,simulated,log,null,now),html=render61(d,simulated,r)
 assert.equal(d.ref,r.id)
 assert.match(html,/data-ready50="locked"/);assert.equal(html.match(/data-copy50/g)?.length,1)
 assert.equal(html.match(/class="reason61 /g)?.length,47)
 assert.equal(html.match(/class="facts61"/g)?.length,47)
 assert.ok(html.includes('基本投注一倍 132 元'))
 assert.equal(match62(game,simulated,log,null,0,now)?.id,r.id)
 assert.doesNotMatch(render61(d,simulated.slice(1),r),/data-copy50/)
}))

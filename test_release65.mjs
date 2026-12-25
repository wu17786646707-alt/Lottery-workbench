import {test} from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync(f,'utf8')
test('65 • 站点入口、缓存、导航与原有全形态页面连通',()=>{
 const rel=JSON.parse(read('manifest.webmanifest')).name.split(' V').at(-1)
 const pages=fs.readdirSync('.').filter(x=>x.endsWith('.html'))
 assert.ok(pages.length>=32)
 for(const file of pages){
  const h=read(file)
  assert.ok(h.includes(' V'+rel+'</title>')&&h.includes('name="workbench-release" content="'+rel+'"'),file)
  assert.match(h,/<a data-jump63 [^>]*href="\.\/equal65\.html\?game=(ssq|dlt)"/,file)
  assert.ok(h.includes('atlas64.html?game='),file)
 }
 assert.match(read('equal65.html'),/equal65\.html\?game=ssq" aria-current="page"/)
 assert.match(read('atlas64.html'),/atlas64\.html\?game=ssq" aria-current="page"/)
 assert.match(read('index.html'),/entryRun63 equal65" href="\.\/equal65.html\?game=ssq"/)
 const sw=read('sw.js')
 for(const n of ['equal65.html','equal65.css','equal65.js','design65.js','summary65.js','atlas64.html','run63.html','five.html']){
  assert.ok(fs.existsSync(n)&&sw.includes('./'+n),n)
 }
 assert.ok(sw.includes('dual-lottery-v'+rel))
 assert.ok(read('app.js').includes('sw.js?v='+rel))
})
test('65 • 基期沿用限定同彩种，支持仓库子目录与前后返回',()=>{
 for(const [file,target] of [['equal65','atlas64'],['equal65','five'],['equal65','run63'],['five','equal65'],['atlas64','equal65'],['run63','equal65']]){
  const loc=new URL('https://test.invalid/sub/'+file+'.html?game=dlt&base=2026146')
  let active='dlt'
  const link={href:'./'+target+'.html?game=ssq',isConnected:true,getAttribute(){return this.href},setAttribute(k,v){this.href=v},querySelector(){return null}}
  const doc={readyState:'complete',querySelector(q){
    if(q==='#shape51 [data-base62]')return {dataset:{base62:'2026146',shape62:'dlt'}}
    if(q.includes('button[data-game][aria-pressed='))return {dataset:{game:active}}
    return null
   },querySelectorAll(q){return q==='a[data-jump63]'?[link]:[]},addEventListener(){},getElementById(){return null}}
  let refresh
  vm.runInNewContext(read('release63.js'),{URL,URLSearchParams,location:loc,document:doc,MutationObserver:class{observe(){}},addEventListener(k,cb){if(k==='popstate')refresh=cb},requestAnimationFrame(fn){fn();return 0}})
  assert.equal(link.href,'./'+target+'.html?game=dlt&base=2026146')
  active='ssq';refresh()
  assert.equal(link.href,'./'+target+'.html?game=ssq')
 }
})

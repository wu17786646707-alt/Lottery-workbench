import {test} from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync(f,'utf8')
test('66 • 自选走势与旧入口并存，支持离线缓存',()=>{
 const ix=read('index.html'),board=read('board66.html'),sw=read('sw.js')
 const pages=fs.readdirSync('.').filter(n=>n.endsWith('.html'))
 const rel=JSON.parse(read('manifest.webmanifest')).name.split(' V').at(-1)
 assert.ok(pages.length>=33)
 for(const n of pages){
  const source=read(n)
  assert.ok(source.includes(' V'+rel+'</title>')&&source.includes('name="workbench-release" content="'+rel+'"'),n)
 }
 const head=ix.split('aria-label="常用研究">')[1].split('</nav>')[0]
 assert.ok(head.includes('data-page="trend"')&&head.includes('./board66.html?game=ssq'))
 const trend=ix.split('<section id="trend" class="page">')[1]
 assert.ok(trend.split('走势研究室')[0].includes('class="openBoard66"'))
 for(const id of ['trend62','wideTrendPanel','trendCanvas','patternPanel'])assert.ok(trend.includes('id="'+id+'"'))
 assert.ok(board.includes('./index.html?game=ssq&amp;page=trend'))
 for(const n of ['board66.html','board66.css','board66.js','grid66.js','trend62.js','equal65.html','atlas64.html','run63.html']){
   assert.ok(fs.existsSync(n)&&sw.includes('./'+n),n)
 }
 assert.ok(sw.includes("u.pathname.endsWith('/board66.html')?'./board66.html'"))
 assert.ok(sw.includes('dual-lottery-v'+rel))
})
test('66 • 从首页和原走势打开后彩种相同，自选走势可返回原走势图',()=>{
 for(const path of ['index','board66']){
  let active='dlt',refresh
  const href=path==='index'?'./board66.html?game=ssq':'./index.html?game=ssq&page=trend'
  const link={href,isConnected:true,getAttribute(){return this.href},setAttribute(k,v){this.href=v}}
  const doc={body:{},readyState:'complete',querySelector(q){
   if(q==='[data-ready66]')return {dataset:{ready66:active}}
   if(q.includes('.games50 button'))return {dataset:{game:active}}
   return null
  },querySelectorAll(q){return q==='a[data-jump63]'?[link]:[]},addEventListener(){},getElementById(){return null}}
  vm.runInNewContext(read('release63.js'),{URL,URLSearchParams,location:new URL('https://test.invalid/app/'+path+'.html?game=ssq'),document:doc,MutationObserver:class{observe(){}},addEventListener(k,cb){if(k==='popstate')refresh=cb},requestAnimationFrame(fn){fn();return 0}})
  assert.equal(link.href,href.replace('ssq','dlt'))
  active='ssq';refresh();assert.equal(link.href,href)
 }
})

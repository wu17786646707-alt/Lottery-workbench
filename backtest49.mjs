// node backtest49.mjs dlt|ssq [last issue] > summary.json  (CSV on stderr, both local)
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ledger48} from './dist48.js'
import {decide49,ensure48} from './five48.js'
import {profile49} from './spread49.js'
import {similar49} from './history49.js'
import {score47} from './combo47.js?v=18.48'
const g=process.argv[2],s=g==='ssq',k=s?6:5
const history=JSON.parse(fs.readFileSync(new URL('history.json',import.meta.url)))[g]
const rows=history.filter(x=>!process.argv[3]||x.issue<=process.argv[3]).reverse()
const book=ledger48(g),follow=similar49([...rows].reverse(),g)
const empty=()=>({pairs:0,shared:0,blank:0,both:0,won:0,first:0,missing:0,singleWins:0})
const fresh=()=>({n:0,arms:[0,0,0],full:[0,0,0],old:empty(),current:empty()})
const all=fresh(),recent=fresh(),lastThird=fresh()
const nums=q=>q.map(n=>String(n).padStart(2,'0')).join(' ')
const ticket=t=>nums(t.main)+' + '+nums(t.extra)
const csv=[['彩种','目标期','基准期','日期','实际','纯排名大底','三区大底','低频补位大底','排名命中','三区命中','低频命中','A精选','A主复式','A单式','B单式','C单式','A大底命中','A精选命中','主复式命中','A命中','B命中','C命中','原副区组合数','新副区组合数','原三人共同主号数','新三人共同主号数','原整套副区全空','新整套副区全空','原整套副区全中','新整套副区全中','原有奖','新有奖','原头奖','新头奖','原未覆盖档数','新未覆盖档数']]
let prev
for(let i=0;i<rows.length;i++){
 const d=rows[i]
 if(i<60){book.push(d);continue}
 const h=rows.slice(0,i).reverse()
 const j=decide49(h,g,{book:book.read(),previous:prev}).joint
 assert.equal(ensure48(j,g),s?59:66)
 const c=j.stages[2],sp=j.five.spread,hit=t=>score47(t,d)
 const singles=j.review.panel.map(x=>x[3])
 const pools=[sp.arms.pure,sp.arms.band,sp.arms.mixed]
 const poolHits=pools.map(q=>q.filter(n=>d.main.includes(n)).length)
 const win=([u,v])=>s?v===1||u>=4:v===2||u+v>=3
 function count(t){
  const q=profile49(c,t,g),u=t.map(hit),z=[hit(c),...u]
  return {pairs:q.pairs,shared:q.shared.length,blank:+z.every(v=>!v[1]),both:+z.some(v=>v[1]===7-k),
   won:+z.some(win),first:+z.some(v=>v[0]===k&&v[1]===7-k),missing:q.gaps.reduce((n,w)=>n+w.miss.length,0),
   singleWins:u.filter(win).length}
 }
 const old=count(sp.before),current=count(singles)
 assert.equal(current.shared,0);assert.equal(current.pairs,s?5:6)
 for(const bucket of [all,...(i>=rows.length-30?[recent]:[]),...(i>=rows.length-Math.floor((rows.length-60)/3)?[lastThird]:[])]){
  bucket.n++
  poolHits.forEach((x,t)=>{bucket.arms[t]+=x;bucket.full[t]+=+(x===k)})
  for(const [key,x]of Object.entries({old,current}))for(const f in x)bucket[key][f]+=x[f]
 }
 csv.push([s?'双色球':'大乐透',d.issue,h[0].issue,d.date,ticket(d),...pools.map(nums),...poolHits,
  ...[j.stages[1],c,...singles].map(ticket),...[...j.stages.slice(0,3),...singles].map(t=>hit(t).join('+')),
  ...['pairs','shared','blank','both','won','first','missing'].flatMap(z=>[old[z],current[z]])])
 prev={issue:d.issue,main:c.main,source:'replay'}
 book.push(d)
}
console.log(JSON.stringify({game:g,start:rows[60].issue,end:rows.at(-1).issue,all,recent,lastThird,follow:follow.all}))
process.stderr.write(csv.map(r=>r.join(',')).join('\n')+'\n')

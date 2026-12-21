// V18.53. Every input is known before the draw. Trial chains are never production tickets.
import {rankFacts,shaped,selectGold,params} from './unified-rule.js'
import {globalShapes,shapeNames} from './global-shapes.js'
import {longSignals} from './coverage-choice.js'
import {officialExclusions} from './engine.js'
import {distribution48,moments48} from './dist48.js'
import {optimise,search,poolLoss,coverage48,witnesses} from './five48.js'
import {chain51} from './retain51.js'
import {allowed52,tally52} from './gate52.js'
import {consecutive47} from './combo47.js?v=18.48'
import {drawDeadline,nextRegularDate} from './issue-context.js'
export const rule53='v18.53-before-draw-1'
export const names53={A:'原规则 A',W:'三段频次',K:'回升再评',P:'优先保留',J:'三项合用',D:'只看排名',N:'关闭图形',T:'只留短图',L:'只留跨期图'}
export const fixed53=['A','W','K','P','J']
export const sides53=['main','extra']
export const kinds53=Object.keys(shapeNames)
const sorted=v=>v.slice().sort((x,y)=>x-y),nums=v=>sorted(v.map(x=>x.n))
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const ok=(y,m)=>{if(!y)throw Error(m)}
const byScore=(a,b)=>b.score-a.score||a.n-b.n
function facts53(rows,k,side,n,ban){
 const all=rankFacts(rows,n,side,params.analyst),shapes=globalShapes(rows,side,n,true)
 const markers=longSignals(shapes,n)
 for(const f of all) f.twenty=2*f.ten-f.change
 for(const f of all){
  f.tenRank=1+all.filter(q=>q.ten>f.ten).length
  f.twentyRank=1+all.filter(q=>q.twenty>f.twenty).length
  f.recover=f.n===ban&&f.change>0&&f.ten*n>10*k
  f.ban=f.n===ban
  f.multi=1-(.55*((f.tenRank+f.twentyRank+f.frequencyRank)/3-1)+.45*(f.trendRank-1))/(n-1)
  f.patterns=shapes.byNumber[f.n].examples
  f.cross=markers[f.n]
 }
 return {all,markers}
}
export function rank53(all,mode='A',kind=null){
 return all.filter(f=>!f.ban||(['K','J'].includes(mode)&&f.recover)).map(f=>{
  const points=kind?+f.patterns.some(p=>p.kind===kind):['N','L'].includes(mode)?0:f.patterns.length
  const base=['W','J'].includes(mode)?f.multi:f.score
  return {...f,score:base+Math.min(2,.5*points)/(all.length-1)}
 }).sort(byScore)
}
function solve(g,mode,books,geometry,spec,signals,signal,k){
 const ranked=rank53(geometry.main.all,mode),rear=rank53(geometry.extra.all,mode)
 const group=ranked.slice(0,23),outer=nums(group)
 if(mode==='D')return [23,15,k+2,k].map((n,i)=>({main:nums(ranked.slice(0,n)),extra:nums(rear.slice(0,[6,4,8-k,7-k][i]))}))
 const paths=['N','T'].includes(mode)?signals.map(()=>[]):signals
 const mid=shaped(group,15,[],spec,.65),gold=selectGold(mid,spec.zone)
 const seed=shaped(mid,k+2,gold,spec,.325)
 const plan={ranked,rear,gold,odd:spec.odd,shares:spec.shares,stages:[outer,nums(mid),nums(seed)].map(main=>({main}))}
 const pre={plans:{analyst:plan},signals:paths}
 let baseline
 if(mode==='P'||mode==='J'){
  const values=[];for (const f of ranked)values[f.n]=f.score
  const goals=moments48(g,books.dims)
  function cost(a,is15){
   let total=0,marks=0
   for(const n of a){total+=values[n];marks+=Math.min(paths[n].length,3)/3}
   const coverage=is15?poolLoss(a,g,goals):coverage48(a,g,books.dims).loss
   return coverage-(is15?.5:.55)*total/a.length-.08*marks/a.length-.005*Number(signal.groups.some(z=>z.every(n=>a.includes(n))))
  }
  const force=i=>[...new Set([...gold,...group.slice(0,i).map(x=>x.n)])]
  const fill=(items,list,n)=>sorted([...new Set([...items,...list.map(x=>x.n)])].slice(0,n))
  const held=force(k+2)
  const sub=search(fill(held,group,15),outer,held,a=>cost(a,true),2)
  const inner=group.filter(f=>sub.pick.includes(f.n))
  const pins=force(3)
  const main=search(fill(pins,inner,k+2),sub.pick,pins,a=>cost(a,false),2)
  baseline={sub,main}
 }else{
  baseline=optimise(plan,pre,g,books,signal,null,null)
 }
 return chain51(pre,g,0,books.dims,signal,true,baseline).stages
}
export function lab53(rows,g,{book,modes=Object.keys(names53),types=false}={}){
 const s=g==='ssq',k=s?6:5,w=s?11:12
 ok(['ssq','dlt'].includes(g)&&rows.length>=60&&consecutive47(rows.slice(0,60).reverse(),g),'需要最近 60 期连续开奖')
 ok(modes.every(m=>Object.prototype.hasOwnProperty.call(names53,m)),'未知研究规则')
 const books=book||distribution48(rows,g)
 ok(books.n===rows.length&&books.issue===rows[0].issue,'形态表与数据期次不符')
 const exclusions=officialExclusions(rows,g)
 const geo={main:facts53(rows,k,'main',s?33:35,exclusions.main[0].number),extra:facts53(rows,7-k,'extra',s?16:12,exclusions.extra[0].number)}
 const sample=rows.slice(0,30).flatMap(x=>x.main),zone=x=>Math.floor((x-1)/w)
 const spec={zone,shares:[0,1,2].map(i=>sample.filter(n=>zone(n)===i).length/sample.length),odd:sample.filter(n=>n%2).length/sample.length}
 const signal=witnesses(g,rows),plans={},individual={}
 for(const mode of modes){
  plans[mode]=solve(g,mode,books,geo,spec,geo.main.markers,signal,k)
  ok(allowed52(plans[mode],g),'层级数量或包含关系有误')
  for(const side of sides53){
   const b=geo[side].all.find(f=>f.ban)
   if(!b.recover||!['K','J'].includes(mode))ok(!plans[mode][0][side].includes(b.n),'排除校验失败')
  }
 }
 if(types)for(const type of kinds53)individual[type]=Object.fromEntries(sides53.map((side,i)=>[side,nums(rank53(geo[side].all,'A',type).slice(0,i?6:23))]))
 return {plans,geo,individual,signal}
}
export function snapshot53(rows,g,original){
 const {plans}=lab53(rows,g,{modes:fixed53})
 ok(equal(plans.A,original),'A 对照与原规则不同')
 return {rule:rule53,base:rows[0].issue,plans}
}
export function checkArchive53(r,rows,g,checkActual=true){
 ok(r.game===g&&r.study53?.rule===rule53&&r.study53.base===r.baseIssue,'前瞻记录标识不符')
 const i=rows.findIndex(x=>x.issue===r.baseIssue)
 ok(i>=0&&r.targetDate===nextRegularDate(g,rows[i].date)&&rows[i].date<r.targetDate&&Date.parse(r.createdAt)<drawDeadline(g,r.targetDate)&&Date.parse(r.createdAt)>=drawDeadline(g,rows[i].date),'锁定时间异常')
 const stored=r.study53
 ok(equal(stored,snapshot53(rows.slice(i),g,r.joint.lab52.plans.A)),'前瞻记录无法复现')
 if(checkActual){
  const d=rows[i-1]
  ok(r.status==='settled'&&d&&consecutive47([rows[i],d],g)&&d.date===r.targetDate&&d.issue===r.actual?.issue&&sides53.every(k=>equal(d[k],r.actual[k])),'结算期次或开奖号码不符')
  ok(equal(tally52(d,stored.plans),r.hits53),'结算信息不一致')
 }
 return true
}

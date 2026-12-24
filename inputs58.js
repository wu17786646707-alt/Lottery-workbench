import {simulate57} from './experiment57.js'
import {distribution48} from './dist48.js'
import {RULE56} from './live56.js'
import {consecutive47} from './combo47.js?v=18.48'
export const ensure58=(v,m)=>{if(!v)throw Error(m)}
export function inputs58(h,g,run,study){
 const j=run.joint
 ensure58(['ssq','dlt'].includes(g)&&h.length>=60&&j.rule===RULE56&&j.lab54.base===h[0].issue&&j.lab54.size===h.length&&consecutive47(h.slice(0,60).reverse(),g),'基期、历史或算法不匹配')
 const old=study||simulate57(h,g,run)
 const by={}
 for(const s of ['main','extra']){
  const all=s==='main'?run.plans.analyst.allMain:run.plans.analyst.allRear
  by[s]=run.z.detail[s].by.map(f=>f&&({n:f.n,score:f.score,freq:f.freq,tag:f.tag,ban:f.ban,miss:all.find(x=>x.n===f.n).miss}))
 }
 const policy=distribution48(h,g)
 return {g,base:h[0].issue,by,parents:j.review.panel.slice(1).map(p=>p[1]),basePlan:old.plans.V,forced:old.plans.T,prev:old.plans.J,bc:old.bc,branch:old.branch,groups:j.retention.signal.groups,active:policy.dims.map(q=>q.active),targets:policy.dims.map(q=>q.target)}
}

import {article} from './view58.js'
import {esc47 as esc,ticket47,nums47} from './combo47.js?v=18.48'
import {stats59} from './stats59.js'
import {verify59,checkFour59} from './bridge59.js'
const names={V:'原方案',D:'只去整注重复',Y:'仅分开蓝球',H:'分开蓝球并留红'}
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const keys=Object.keys(names)
const link='<p><a href="./ssq148.html">第 2026148 期 · 4+0 与三张单式的逐注复盘 ›</a></p>'
export function stat59(){
 const s=stats59.all
 return article('V18.59 · 双色球独立试算','三张单式能留下复式里的几红？',link+
 '<p>固定主复式 8+2 和 3 张单式。先列出主复式里 70 种四红，再逐组找出保留这些红球最多的一张。各张分别计分。</p>'+
 '<p>2003061 至 2026147 共 '+s.n+' 期。下表前两列只看主复式恰中 4+0 的 '+s.four+' 期。末两列看全部期中，是否有单张单式红球不低于门槛且蓝球也中。</p>'+
 table(['单式方案','留≥3红','留4红','≥3+1','≥4+1'],keys.map(k=>[names[k],s[k].keep3,s[k].keep4,...s[k].joint.slice(0,2)]))+
 '<aside class="amber">新试算的整套红球覆盖从原方案平均 '+s.V.reds.toFixed(1)+' 个收窄到 10 个。留红更多，同注高命中没有同步改善。主规则继续使用 V18.56。</aside>'+
 '<details><summary>看规则、对照和近 30 期</summary><p>D 仅处理重复整注，Y 在 D 的红球上给三张单式分配复式以外三个不同蓝球，从补位精选、主精选、主大底依次按分数选。H 沿用 Y 的蓝球。D、Y、H 展开后每期均有 59 种整注。</p>'+
 '<p>H 从主八红选出四个，优先取与补位精选重合、原评分高的号码。A 用这四个加补位精选中另两个池外红，优先补主精选漏号。B 从主八红去掉这四个中的第一、第四位，C 去掉第二、第三位。这样任选四红中至少有三个能落在一张，30 组能留全。无法保证主复式会中四红。</p>'+
 table(['范围','V 原单','D 去重','Y 分蓝','H 分蓝留红'],[stats59.last30,stats59.last300,s].map(q=>[q.n+' 期',...keys.map(k=>q[k].joint[0]+' / '+q[k].joint[1])]))+
 '<p>表内依次为同一单式 ≥3+1 / ≥4+1 的期数。研究规则在历史数据上比较，不能用来保证未来结果。每种都独立核对，绝不合并为投注。</p></details>')
}
function loss59(r,d){
 const s=r.joint,primary=s.stages,backup=s.lab56.path[1],hit=(p,k)=>d[k].filter(n=>p[k].includes(n))
 const render=(p,q,k)=>nums47(hit(p,k).filter(n=>!q[k].includes(n)))
 const rows=[['主大底未入',d,primary[0]],['大底至精选',primary[0],primary[1]],['精选至复式',primary[1],primary[2]],['补位精选至 A',backup,primary[3]],...s.review.panel.slice(1).map((p,i)=>['研究池至 '+('BC'[i]),p[2],p[3]])]
 if(!s.lab56.meta.replace)rows[3]=['主复式至 A',primary[2],primary[3]]
 return '<h3>每步漏掉的当期中奖号</h3>'+table(['原单路径','红球','蓝球'],rows.map(([l,p,q])=>[l,render(p,q,'main'),render(p,q,'extra')]))
}
function show(data,out){
 const {flagged,common,sameBlue}=data.signal
 const note='<p>补位精选有 '+flagged+'/15 个红球带标签。'+(flagged===15||!flagged?'所有候选组合的标签得分相同，无法区分优劣。':'')+'原 B、C 相同红球 '+common+' 个，蓝球'+(sameBlue?'相同':'不同')+'。</p>' 
 const c=data.c
 return note+'<p>共用主复式　'+ticket47(c)+(out?'　命中 '+out.comp.join('+'):'')+'</p>'+
 table(['方案','保住≥3红','保住4红','整套红 / 蓝','整注种数'],keys.map(k=>{
  const t=data.checks[k];return [names[k],(t.hist[3]+t.hist[4])+'/70',t.hist[4]+'/70',t.reds+' / '+t.blues,t.unique]}))+
 '<p>分母 70 是主八红中所有四红组合。相同红球配不同蓝球仍按各自整注核对。</p>'+
 '<details><summary>核对每一张独立试算和取号依据</summary><p>H 中四个共用红球按排序为 '+nums47(data.anchors)+'。A 另取 '+nums47(data.reserve)+'。三张蓝球依次为 '+nums47(data.blue)+'。</p>'+
 keys.map(k=>'<h3>'+names[k]+'</h3>'+data.plans[k].map((t,i)=>'<p>'+'ABC'[i]+'　'+ticket47(t)+(out?'　<strong>'+out[k].hits[i].join('+')+'</strong>':'')+'</p>').join('')+
 (out?'<p>一张单式最多接住复式命中红球 '+out[k].keep+' 个。</p>':'')).join('')+'</details>'
}
export function now59(r,h,now=Date.now()){
 try{
  const c=r.joint.stages[2],slots=r.joint.review.panel.map(t=>t[3])
  const hist=checkFour59(c,slots),n=hist[3]+hist[4]
  const notice='<aside'+(n?'':' class="amber"')+'>原单可把至少三个留在同一张的组合有 '+n+'/70，四个全保留的有 '+hist[4]+'/70。三张单式分别与主八红重合 '+slots.map(t=>t.main.filter(n=>c.main.includes(n)).length).join('、')+' 个。</aside>'
  let part='<p>这期没有可核验的 V18.59 开奖前记录。仅展示原单检查，不补录。</p>'
  if(r.study59&&Date.parse(r.createdAt)<=now){verify59(r,h);part='<p>开奖前独立留档 '+esc(r.study59.ref)+' · 与原单分开，不追加注数。</p>'+show(r.study59.data)}
  return article('V18.59 · 原单检查','如果主复式中四红，单式能留几红？',notice+part+link)
 }catch{return article('V18.59','独立记录未通过核对','<p>本期试算不展示、不计分。其他版本单独核验。</p>')}
}
export function results59(results,h){
 const good=[]
 for(const {q} of results){
  if(!q.study59)continue
  try{const out=verify59(q,h);if(out)good.push({q,out})}catch{}
 }
 return article('V18.59 · 最近 30 条已核验的 V18.58 记录中','通过独立核验 '+good.length+' 期',link+
 '<p>只统计在新锁单时保存、开奖后能从当时数据复算的试验。已有旧单和事后演示均不计入。</p>'+
 (good.length?table(['单式方案','≥3+1','≥4+1','≥5+1','6+1'],keys.map(k=>[names[k],...[0,1,2,3].map(i=>good.reduce((a,t)=>a+t.out[k].joint[i],0))])):'')+
 good.map(({q,out})=>'<details><summary>第 '+esc(q.actual.issue)+' 期 · 主复式 '+out.comp.join('+')+'</summary>'+loss59(q,q.actual)+show(q.study59.data,out)+'</details>').join(''))
}

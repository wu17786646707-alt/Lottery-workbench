import {RULE49} from './spread49.js';
import {decide49,decide48,ensure48,coverage48,RULE48} from './five48.js'
import {shapeLabels,binLabel,fair48,total,encode} from './dist48.js'
import {nums47 as nums,pad47 as pad,esc47 as esc,ticket47 as ticket,score47 as hits} from './combo47.js?v=18.48'
export const game48=g=>g==='ssq'?'双色球':'大乐透'
export const moves48=(a,b)=>{
 const lost=a.filter(x=>!b.includes(x)),added=b.filter(x=>!a.includes(x))
 return added.length?nums(lost)+' 换为 '+nums(added):'保留原组合'
}
const pct=x=>(x*100).toFixed(1)+'%'
const top=a=>a.indexOf(Math.max(...a))
const repeat=(a,b)=>a.filter(v=>b.includes(v)).length
const fold=(s,text)=>'<details><summary>'+s+'</summary>'+text+'</details>'
const line=(a,b)=>'<div class="f48line"><span>'+a+'</span><b>'+b+'</b></div>'
const link=(g,b)=>'./five.html?game='+g+'&amp;base='+encodeURIComponent(b)
export function notice48(rec){
 const f=rec.joint.five,g=rec.game
 if(!f){
  if(!rec.joint.lead||String(rec.id).startsWith('历史模拟'))return ''
  return '<aside class="f48note">此期沿用升级前的锁定记录。<a href="'+link(g,rec.baseIssue)+'">查看五层重算及换号原因 ›</a></aside>'
 }
 const t=rec.joint.stages[2],r=f.result.repeat
 return '<aside class="f48note"><strong>V'+esc(f.v)+' · 五层选号</strong>'+
 '<p>同基准旧版 → 本版　'+moves48(f.old[2].main,t.main)+'</p>'+
 (r.previous?'<p>上期方案保留 '+repeat(t.main,r.previous.main)+' / '+t.main.length+' 个主号。'+(r.changed?'已采用接近的替代组合。':'')+'</p>':'')+
 '<p>条件转移启用 '+f.dims.filter(d=>d.active).length+' / 5 项，强且增强组合 '+f.signal.groups.length+' 组。单式从各自的 15 码分支，与主复式去重，共 '+(g==='ssq'?59:66)+' 种不同整注。</p>'+
 '<a href="'+link(g,rec.baseIssue)+'">大底对照、后区配对、形态缺口与相似期 ›</a></aside>'
}
export function verify48(rec,rows){
 const g=rec.game,base=rows.filter(r=>r.issue<=rec.baseIssue).sort((x,y)=>y.issue.localeCompare(x.issue))
 if(![RULE48,RULE49].includes(rec.joint?.rule)||base[0]?.issue!==rec.baseIssue)return null
 const previous=rec.joint.five.result.repeat.previous
 const run=(rec.joint.rule===RULE49?decide49:decide48)(base,g,{previous})
 if(JSON.stringify(run.joint)!==JSON.stringify(rec.joint))return null
 if(rec.picks)for(const [mode,p] of Object.entries(run.plans)){
  const same=(a,b)=>a&&String(a.main)===String(b.main)&&String(a.extra)===String(b.extra)
  if(!same(rec.picks.find(t=>t.mode===mode),p.stages[3])||!same(rec.compoundPicks?.find(t=>t.mode===mode),p.stages[2]))return null
  if(!same(rec.columnSourceByMode?.[mode],p.stages[0])||p.stages.slice(1).some((v,i)=>!same(rec.stagesByMode?.[mode]?.[i],v)))return null
 }
 return run
}
export function reason48(j,i,part,n,verified){
 const q=j.review.panel[i],s=j.five,t=s.notes[i],out=j.exclusions[part].find(f=>f.number===n)
 const list=q.map((v,k)=>['大底','精选',i?'小池':'主复式','单式'][k]+(v[part].includes(n)?' ✓':' ×')).join('　')
 let body='<p>'+list+'</p>'
 if(!verified)return body+'<p>本地数据与锁定记录未能完整核对。仅列归档结果，不推测原因。</p>'
 const p=verified.plans[['analyst','veteran','trend'][i]],ranking=part==='main'?p.ranked:p.rear
 if(out)return body+'<p>正式排除。近 30 期出现 '+out.frequency+' 次，在本区排在低频首位，同频取小号。</p>'
 const f=ranking.find(v=>v.n===n)
 if(!f)return body
 const rank=ranking.indexOf(f)+1
 body+='<p>近 30 期 '+f.thirty+' 次，近 10 期 '+f.ten+' 次，前 10 期 '+(f.ten-f.change)+' 次。连续遗漏 '+(f.miss===j.gapDepth?'至少 ':'')+f.miss+' 期。</p><p>频次第 '+f.frequencyRank+'，升降第 '+f.trendRank+'，短期图形加 '+f.shapeUnits+' 个名次。排除后第 '+rank+'，综合分 '+f.score.toFixed(4)+'。</p>'
 if(s.spread&&part==='extra'){
  const e=s.spread.extra[i]
  return body+'<p>先登记主复式的全部副区结果，再依次为三注单式选不同配对。兼顾奇偶与重复使用，A 从前四名选，B、C 可从个人前六名补至精选。</p><p>副区原单式 '+nums(e.before)+'，本版 '+nums(e.extra)+'。'+(e.added.length?'精选补入 '+nums(e.added)+'，移出 '+nums(e.removed)+'。':'精选未调整。')+'</p>'
 }
 if(part==='extra')return body+'<p>副区依次取前 6、前 4，再按排名缩小。A、B、C 的单式副区错开，需要补位时从本人前四名中选择，并同步个人小池。</p>'
 const paths=j.review.paths.main[n]||[]
 body+='<p>长周期图形 '+paths.length+' 类。'+(p.gold.includes(n)?'该号来自原精选池区内领先组，作为保护号保留。':'')+'</p>'
 if(s.spread&&i){
  const info=s.spread.roles[i]
  body+='<p>'+(i===1?'B 按三个分区轮流取号，配额 '+info.count.join('∶')+'。':'C 在大底与精选观察低频号 '+nums(info.reserve)+'，单式不强制保留。')+(info.ranked.includes(n)!==q[0].main.includes(n)?(q[0].main.includes(n)?'本规则补入该号。':'本规则将该号让出。'):'')+'</p>'
 }
 if(!q[0].main.includes(n))return body+'<p>超过大底 23 个名额。</p>'
 const {sub,main,repeat:r}=s.result
 const gap=v=>v!=null?'含该号的最佳已评候选落后 '+v.toFixed(5)+' 分。':''
 const inside=k=>q[k].main.includes(n)
 if(!i){
  body+='<p>精选　'+(inside(1)?s.old[1].main.includes(n)?'保留在原精选内。':'按五项期望及排序换入。':'未进 15 码。'+gap(sub.margin[n]))+'</p>'
  if(inside(1))body+='<p>主复式　'+(inside(2)?s.old[2].main.includes(n)?'保留在主复式。':'优化后补入。':'未进主复式。'+gap(main.margin[n]))+
   '五项分布偏差 '+pct(s.result.oldTerms[0])+' → '+pct(s.result.newTerms[0])+'。'+(r.changed?'本次触发跨期分散。':'')+'</p>'
 }else body+='<p>本人前两轮按综合分、三区和奇偶逐步筛选，'+(s.spread?'不强制继承 A 的保护号。':'保护号优先。')+'第三层为个人小池，只供单式参考。</p>'
 if(inside(1))body+='<p>单式　'+(inside(3)?t.outside.includes(n)?'从 15 码补入，避开整注重复。':'入选最优可用单式。':'未入选。'+(gap(t.margin[n])||(s.spread&&i?'受单式重合上限和个人小池限制。':'受保护号、整注去重或至多补入一号限制。')))+'共比较 '+t.eligible+' 个可用方案。权重依次为形态、单号、长周期、未覆盖号'+(t.weights.length===5?'、未覆盖形态':'')+'，分别占 '+t.weights.map(pct).join(' / ')+'。</p>'
 return body+'<small>复算与归档一致。分差仅表示规则内的取舍，不能换算为中奖概率。</small>'
}
export function ticketBlock48(j,d,g){
 const names=['A 主复式','A 数据派','B 经验派','C 走势派']
 return [j.stages[2],...j.review.panel.map(c=>c[3])].map((t,i)=>{
  const part=k=>'<span class="f48zone">'+t[k].map(n=>'<span class="f48ball '+k+(d?.[k].includes(n)?' hit':'')+'">'+pad(n)+'</span>').join('')+'</span>'
  return '<div class="f48ticket"><div class="f48line"><b>'+names[i]+'</b><small>'+(d?'命中 '+hits(t,d).join('+'):i?'单式':(g==='ssq'?'8 + 2':'7 + 3'))+'</small></div><div class="f48nums">'+part('main')+'<span>＋</span>'+part('extra')+'</div></div>'
 }).join('')
}
export function analysis48(j,g,d){
 const n=ensure48(j,g),f=j.five,x=f.result,ref=fair48(g),actual=d?encode(d.main,g):null
 const dims=f.dims.map((r,i)=>({...r,base:ref[i],target:r.active?ref[i].map((v,k)=>(100*v+r.counts[k])/(100+r.n)):ref[i]}))
 const a=coverage48(f.old[2].main,g,dims),b=coverage48(j.stages[2].main,g,dims)
 const r=x.repeat,old=f.old[2],t=j.stages[2],sig=f.signal
 const shape=dims.map((v,i)=>{
  const tag=h=>binLabel(g,i,h),observed=v.n?top(v.counts):null,mode=top(v.target)
  const hist=v.counts,comp=v.check
  const rows=v.base.map((q,k)=>k).filter(k=>v.base[k]>0).sort((q,k)=>v.target[k]-v.target[q])
  const details=rows.map(k=>'<tr'+(actual?.[i]===k?' class="f48actual"':'')+'><th>'+tag(k)+(actual?.[i]===k?' ✓':'')+'</th><td>'+pct(v.base[k])+'</td><td>'+(v.n?pct(hist[k]/v.n):'—')+'</td><td>'+pct(v.target[k])+'</td><td>'+a.hist[i][k]+' → '+b.hist[i][k]+'</td></tr>').join('')
  return fold(shapeLabels[i]+'　'+tag(v.from)+' → '+tag(mode)+'　'+(v.active?'转移':'理论'),
   '<p>此前出现同类上期形态 '+v.n+' 次。'+(observed!=null?'随后最多为 '+tag(observed)+'，共 '+v.counts[observed]+' 次。':'')+'整列目标参与计算。</p>'+
   '<div class="f48scroll"><table><thead><tr><th>分档</th><th>理论</th><th>随后</th><th>目标</th><th>原→新组数</th></tr></thead><tbody>'+details+'</tbody></table></div>'+
   '<p>转移模型在 '+comp.n+' 个非平局区段中胜出 '+comp.w+' 段，累计误差改善 '+comp.gain.toFixed(3)+'，校正后 p '+comp.p.toFixed(4)+'。'+(v.active?'采用平滑转移。':'保留理论分布。')+'</p>')
 }).join('')
 const direction=['形态偏差','单号排序','长周期图形','增强组合'].map((l,i)=>line(l,x.oldTerms[i].toFixed(4)+' → '+x.newTerms[i].toFixed(4))).join('')
 const detail=j.review.panel.map((chain,i)=>fold('ABC'[i]+' · '+(i?'个人小池':'主复式')+'与独立单式',
  chain.map((u,k)=>'<p>'+['大底','精选',i?'小池':'主复式','单式'][k]+(d?' · '+hits(u,d).join('+'):'')+'<br><b>'+ticket(u)+'</b></p>'+
   (d?'<small>本步漏掉　'+['main','extra'].map(part=>nums(d[part].filter(v=>(!k||chain[k===3?1:k-1][part].includes(v))&&!u[part].includes(v)))).join(' ＋ ')+'</small>':'')).join('')+
  '<p>保护号 '+nums(j.review.choices[i].gold)+'。单式从精选分支，补入 '+nums(f.notes[i].outside)+'。约束过滤 '+(f.notes[i].rejected??f.notes[i].duplicates)+' 个，比较 '+f.notes[i].eligible+' 个合规组合。</p>')).join('')
 return '<section><h2>01　已知数据</h2><p>基准 '+esc(f.basis)+'，使用此前及当期共 '+f.n+' 期。主区看近 30 期频次和两段 10 期的变化，长周期图形观察至 60 期。</p>'+
 line('各区排除',nums(j.exclusions.main.map(v=>v.number))+' ＋ '+nums(j.exclusions.extra.map(v=>v.number)))+line('A 保护号',nums(j.gold))+
 (r.previous?line('与上期推荐重合',repeat(t.main,r.previous.main)+' / '+t.main.length)+'<small>'+(r.previous.source==='lock'?'上期公开记录':'上期模拟')+'　'+nums(r.previous.main)+'</small>':'<small>没有可比的上期方案，跳过跨期比较。</small>')+
 fold('逐号核对 A 评分与入围', '<div class="f48scroll"><table><tr><th>号码</th><th>30期</th><th>近10</th><th>前10</th><th>长图类</th><th>主复式</th></tr>'+j.evidence.map(([v,c,change,,,,ten])=>'<tr><th>'+pad(v)+'</th><td>'+c+'</td><td>'+ten+'</td><td>'+(ten-change)+'</td><td>'+j.review.paths.main[v].length+'</td><td>'+(t.main.includes(v)?'✓':'—')+'</td></tr>').join('')+'</table></div>')+'</section>'+
 '<section><h2>02　五项形态的分布</h2><p>将主复式展开成 '+b.count+' 组主号，逐组计算五项形态。条形越短，和目标分布越接近。</p>'+
 shapeLabels.map((l,i)=>'<div class="f48bar"><b>'+l+'</b><div><i style="width:'+pct(a.gaps[i])+'"></i><i style="width:'+pct(b.gaps[i])+'"></i></div><span>'+pct(a.gaps[i])+' → '+pct(b.gaps[i])+'</span></div>').join('')+
 '<small>灰色为同基准旧算法，绿色为本版。取每档占比与目标之差的绝对值之和，再除以二。五项等权。</small></section>'+
 '<section><h2>03　上期到下期的转移</h2><p>箭头左侧为上期实际，右侧为本次目标分布中占比最高的一档。展开看全分布和每档覆盖。'+(d?'✓ 标出实际开出的档位。':'')+'</p>'+shape+
 '<small>主区按'+(g==='ssq'?' 17 起算大号，分区界线为 11、22':' 18 起算大号，分区界线为 12、24')+'。和值每 20 一档，跨度每 5 一档。各档可以重叠影响同一注，不将五项概率相乘。</small></section>'+
 '<section><h2>04　证据检验</h2>'+line('转移通过',dims.filter(q=>q.active).length+' / 5')+line('组合偏强 → 增强 → 复核',sig.found+' → '+sig.rising+' → '+sig.checked)+line('多重校正后采用',sig.labels.length+' 组')+(sig.labels.length?'<p>'+esc(sig.labels.join('、'))+'</p>':'')+
 fold('查看检验规则','<p>从 60 期起，逐期比较平滑条件分布与理论分布的 Brier 误差。平滑加入相当于 100 期的理论计数。每 30 期为一段，至少 8 段，前后半段均有改善，单侧符号检验按五项校正后低于 0.05，且同类转移不少于 50 次才使用。分段结果可能相关，只作稳定性检查。</p><p>扫描两号、三号、上期一号或两号带下期一号。沿用 30 期增强和热度复核，再将两项尾概率较大值乘以 '+sig.family+' 校正，至多 0.05 才有小额加分。筛选含探索性，不能当作下期胜率。</p>')+'</section>'+
 '<section><h2>05　组合取舍</h2>'+line('精选变化',moves48(f.old[1].main,j.stages[1].main))+line('主复式变化',moves48(old.main,t.main))+line('不同整注',n+' 种')+
 '<p>原复式　'+ticket(old)+'<br>新复式　'+ticket(t)+'</p>'+
 (r.delta!==null?'<p>最优候选与上期完全相同。替代方案分差 '+r.delta.toFixed(5)+'，'+(r.changed?'在 0.01 以内，采用替代。':'超过 0.01，保留原选。')+'</p>':'')+
 fold('为什么这样换 · 比较 '+x.main.n+' 次',direction+line('综合代价 · 越低越优',total(x.oldTerms).toFixed(4)+' → '+total(x.newTerms).toFixed(4))+'<p>精选在保留原小池的前提下最多交换一号，对比五项期望和排序。主复式从精选中保留保护号，最多两轮单号替换，以五项平均偏差减去 0.55 倍平均单号分、0.08 倍长周期支持度和至多 0.005 组合加分。整组跨期重复时，仅在代价差不超过 0.01 时优先分散。参数是设计选择，搜索不保证全局最优。</p>')+
 '<p>展开核对 23 码、15 码、复式与单式。单式允许在各自 15 码中另补一个号，三注副区错开。</p>'+detail+'</section>'
}

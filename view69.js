// Read-only evidence for the one frozen plan. Never synthesize substitute picks here.
import {RULE69,verify69} from './records69.js'
import {RULE75,verify75} from './records75.js'
import {escapeHTML,pad} from './core.js'
// Consumers use current69 as the common family of records with a single verified compound.
export const draw75=r=>r?.policy===RULE75||r?.joint?.rule===RULE75
export const current69=r=>draw75(r)||r?.policy===RULE69||r?.joint?.rule===RULE69
export const link69=(g,r)=>r?.policy===RULE69
 ?'<a href="./source69.html?game='+(g==='dlt'?'dlt':'ssq')+'">查看旧版轮换规则与历史回测 ›</a>'
 :'<a href="./explain75.html?game='+(g==='dlt'?'dlt':'ssq')+'">查看本期逐号评分与缩水 ›</a>'
export function checked69(r,rows,records=null){
 try{
  const rule=draw75(r)?RULE75:RULE69
  if(!r?.id||r.policy!==rule||r.joint?.rule!==rule||!rows?.length)return null
  if(r.status==='pending'&&(r.actual||rows[0].issue!==r.baseIssue))return null
  return draw75(r)?verify75(r,rows,records):verify69(r,rows,records)
 }catch{return null}
}
const sides=['main','extra']
const format=a=>a.length?a.map(pad).join(' '):'无'
const common=(a,b=[])=>a.filter(n=>b.includes(n))
const difference=(a,b=[])=>a.filter(n=>!b.includes(n))
const nameOf=g=>g==='dlt'?['前区','后区']:['红球','蓝球']
const esc=s=>escapeHTML(String(s))
function describe69(f,side,r,plan,base){
 const {big,mid,comp,singles}=plan,drawOnly=draw75(r)
 const n=f.n,hit=t=>!!t?.[side]?.includes(n),main=side==='main'
 const inBig=hit(big),inMid=hit(mid),inComp=hit(comp),last=hit(base),prior=!drawOnly&&hit(r.memory69?.[0])
 const slots=singles.map((t,i)=>hit(t)?'ABC'[i]:'').join('')
 const pool=main?'15 码精选':'大底副区'
 const constraints=[]
 if(!drawOnly&&main&&f.streak>=3)constraints.push('连续进入前 3 次主复式，本期主复式轮休')
 if(last&&main)constraints.push('属于上期开奖，主复式主区只留至多 2 个上期号')
 if(prior)constraints.push('属于上次主复式，同区至多保留 '+(main?3:1)+' 个')
 if(!main)constraints.push('主复式副区须同时有奇数与偶数')
 const why=drawOnly
  ?(main?'逐位比较分区、奇偶、大小与近 10 期未开号比例。大底与精选不为跨期轮换预留名额。':'副区按奇偶分别排序，大底各取 3 个，精选各取 2 个。')
  :main?'主区逐个取号，兼顾分区、奇偶、大小和近 10 期未开号的比例，并为主复式留出轮换空间。':'按奇偶分别保留名额，限制重复使用上次副区号码。'
 const count=f.ten+'、'+(f.twenty-f.ten)+'、'+(f.thirty-f.twenty)
 return {...f,rank:f.ban?null:f.rank,big:inBig,mid:inMid,comp:inComp,slots,
  bigWhy:f.ban?'先按排除清单剔除，后续各层均不使用。':inBig?'进入大底 '+big[side].length+' 码。'+why:'大底只留 '+big[side].length+' 个。'+why,
  midWhy:!inBig?'未进大底。':inMid?'进入精选 '+mid[side].length+' 码。':'未进入精选 '+mid[side].length+' 码。'+(main?'':'仍可从大底补入单式。'),
  compWhy:(!inMid?'未进主复式候选池。':inComp?'本期主复式保留。':'本期主复式未保留，按整组条件选取。')+(constraints.length?constraints.join('。')+'。':''),
  slotWhy:slots?'进入单式 '+slots.split('').join('、')+'，取自'+pool+'。':!(main?inMid:inBig)?'不在本区单式取号范围。':'未分配到三张单式。单式还要补充主复式外的副区组合。',
  scoreWhy:'由近到远每 10 期分别开出 '+count+' 次。'+
    (drawOnly?'历史推荐不参与评分或筛选。':'最近 '+r.memory69.length+' 次同彩种主复式选入 '+f.used+' 次，连续选入 '+f.streak+' 次。')+
    (f.ban?'按排除规则移出。':'基础分 '+f.base.toFixed(4)+'，斜连加分 '+(f.ray?'0.04':'0')+
    (drawOnly?'':'，反复入选扣分 '+f.penalty.toFixed(2))+'。总分用于排序，不表示开奖概率。')
 }
}
export function evidence69(r,rows,verified){
 const run=verified||checked69(r,rows),base=rows.find(t=>t.issue===r.baseIssue)
 if(!run||!base)return null
 const {plan,facts}=run
 return Object.fromEntries(sides.map(s=>[s,facts[s].map(f=>describe69(f,s,r,plan,base)).sort((a,b)=>a.n-b.n)]))
}
export function reason69(record,rows,source,part,n){
 const f=source?.[part]?.find(t=>t.n===n)
 if(!f)return '<p>本期原档未通过核对，暂停解释。</p>'
 return '<p>截至 '+esc(record.baseIssue)+' 期 · '+(f.rank?'排序分 '+esc(f.score.toFixed(4))+'，区内第 '+esc(f.rank)+' 名':'规则排除')+' · 遗漏 '+esc(f.miss)+' 期</p>'+
  ['scoreWhy','bigWhy','midWhy','compWhy','slotWhy'].map((k,i)=>'<p><b>'+['评分','大底','精选','复式','单式'][i]+'</b>　'+esc(f[k])+'</p>').join('')+link69(record.game,record)
}
export function summary69(r,last,comp,total,unique){
 const labels=nameOf(r.game),odd=comp.extra.filter(n=>n%2).length
 const front=common(comp.main,last.main)
 if(draw75(r)){
  return '<section class="tile61 guard68 summary68" data-draw75><b>本期主复式核对</b>'+
   '<p>上期推荐过的号码本期仍可入选。过去的推荐不会改变任何一层的得分或名额。</p>'+
   '<p data-repeat71>与上期开奖重合的'+labels[0]+'　<b>'+format(front)+'</b>（最多 2 个）<br>'+labels[1]+'　<b>'+format(common(comp.extra,last.extra))+'</b>（只提示）</p>'+
   '<p>含三张单式共 '+total+' 注，覆盖 '+unique+' 种整注，基本投注一倍 '+2*total+' 元。</p>'+link69(r.game,r)+'</section>'
 }
 const old=r.memory69[0]
 const note=old?'上次主复式保留 '+common(comp.main,old.main).length+' 个'+labels[0]+'、'+common(comp.extra,old.extra).length+' 个'+labels[1]+'。':'首次建立同彩种主复式记录。'
 const details=r.memory69.map((t,i)=>'<p><b>前 '+(i+1)+' 次主复式</b>　'+esc(t.issue)+' 期</p>'+
  sides.map((s,j)=>'<p>'+labels[j]+'重合 '+format(common(comp[s],t[s]))+'　·　新进 '+format(difference(comp[s],t[s]))+'　·　未留 '+format(difference(t[s],comp[s]))+'</p>').join('')).join('')
 return '<section class="tile61 guard68 summary68"><b>主复式轮换核对</b><p>'+note+'与上期开奖同号的'+labels[0]+'有 '+front.length+' 个。'+labels[1]+' '+odd+' 奇 '+(comp.extra.length-odd)+' 偶。</p>'+
  '<p data-repeat71><b>与上期开奖重合的'+labels[1]+'　'+format(common(comp.extra,last.extra))+'</b>　上期 '+format(last.extra)+'。重号只作提示，不自动排除。</p><details><summary>重号规则 · 6,391 期等额比较</summary><style>.summary68 table{font-size:12px;width:100%;text-align:center;line-height:2}.summary68 th{background:#e1f2ec}</style><h3>双色球 · 118 元 / 期</h3><table><tr><th>规则</th><th>有奖期</th><th>近600期有奖</th><th>同注达标期</th></tr><tr><td>当前</td><td>1177</td><td>191</td><td>14</td></tr><tr><td>复式避重</td><td>1227</td><td>213</td><td>12</td></tr><tr><td>全避重</td><td>1177</td><td>214</td><td>11</td></tr><tr><td>降权</td><td>1164</td><td>196</td><td>8</td></tr></table><h3>大乐透 · 132 元 / 期</h3><table><tr><th>规则</th><th>有奖期</th><th>近600期有奖</th><th>同注达标期</th></tr><tr><td>当前</td><td>962</td><td>185</td><td>10</td></tr><tr><td>避整对</td><td>945</td><td>179</td><td>11</td></tr><tr><td>全避重</td><td>962</td><td>190</td><td>9</td></tr><tr><td>降权</td><td>976</td><td>198</td><td>12</td></tr></table><p>统计截至两彩第 2026148 期。双色球 3,485 期，大乐透 2,906 期。每期含主复式与三单。同注达标指至少 4 红加蓝或至少 3 前加双后。近 600 期包含在全期内。</p><p>复式避重允许单式保留蓝球。避整对只允许保留上期后区中的一个或零个。降权将上期副区分数减 0.10。多项比较后未证实稳定改善，保留原规则。中奖期数不代表盈利。</p></details>'+
  '<p>含三张单式共 '+total+' 注，覆盖 '+unique+' 种整注，基本投注一倍 '+2*total+' 元。</p>'+
  '<details><summary>区分上期开奖与上次主复式</summary><p>与上期开奖重合　'+format(front)+' + '+format(common(comp.extra,last.extra))+'</p>'+details+'</details>'+link69(r.game,r)+'</section>'
}
export function method69(r){
 if(draw75(r))return {
  intro:'同彩种历史推荐不参与评分与缩水。主复式和三张单式共用主区精选和副区大底，单式在本期内分散覆盖。',
  method:[
   '把最近 30 期开奖由近到远分成三段，每段 10 期。各段出现次数 x 按 x ÷ (x + 2) 折算，权重为 40%、35%、25%。最近两期相邻号码沿原方向延伸一步，落点加 0.04。',
   '每区先按 30 期冷号规则排除 1 个号码。逐位选主区时，同区已有的每个号码扣 0.115，奇偶、大小和近 10 期未开号数量偏离目标的幅度分别乘 0.09、0.08、0.105 扣分。',
   '主复式的'+nameOf(r.game)[0]+'与上期开奖最多重合 2 个，'+nameOf(r.game)[1]+'保留奇偶搭配。此前推荐过几次都不影响这两项规则。',
   '仅在本期分配三张单式时，主复式与排在前面的单式每用过一次该主区号，后续单式选这一号码的得分减 0.36。本期结束即清零。副区用主复式之外的大底号码补位，整套覆盖'+(r.game==='dlt'?' 6 对后区号码。':' 5 个蓝球。'),
   '五层条件首选、和值、跨度和其他图形供核对，未直接用作换号条件。排序分和覆盖分布不能代表下期开奖概率。'
  ]
 }
 return {intro:'主复式与三张单式共用大底和精选。评分阶段把近 30 期拆成三个互不重叠的窗口，并回看此前同彩种主复式，分别处理开奖重号和反复入选。',method:[
  '每段 10 期的出现次数记为 x，使用 x ÷ (x + 2)，由近到远按 40%、35%、25% 合并。一步等差斜连延伸加 0.04。',
  '近三次同彩种主复式中，每入选一次减 0.12。连续入选每多一期再减 0.06。这里只比较同一区。',
  '大底与精选同时看分区、奇偶、大小和最近 10 期未开号比例。每次选主区号时，已选同区每多一个扣 0.115；奇偶、大小、未开数量偏离目标分别乘 0.09、0.08、0.105 扣分。选单式时，主复式或前面单式每用过一次再扣 0.36。',
  '主复式主区与上期开奖最多重 2 个，与上次主复式最多重 3 个。连续三次入选的主区号本期不进入主复式。',
  '副区奇偶都保留，与上次主复式最多重 1 个。三张单式从 15 码精选选主区、从大底的 6 码选副区。整套核对不同整注，共覆盖'+(r.game==='dlt'?' 6 对后区号码。':' 5 个蓝球。'),
  '这些条件限制组合集中程度。频繁出现或长期遗漏都不代表某个号码下一期一定会开出。'
 ]}
}

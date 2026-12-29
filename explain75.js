import {RULE75,verify75} from './records75.js'
import {RULE69,verify69} from './records69.js'
import {build75} from './source75.js'
import {drawDeadline,tentativeIssue,issueContext} from './issue-context.js'
import {combinations47} from './combo47.js'
import {verify62} from './model62.js'
import {bins62,captions62,titles62} from './shape62.js'
import {trace67} from './rays67.js'
import {study75} from './study75.js'
const fmt=n=>String(n).padStart(2,'0'),list=a=>a.map(fmt).join(' ')||'无'
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const price=x=>x.toFixed(3)
const tr=(a,t='td')=>'<tr>'+a.map(s=>'<'+t+'>'+esc(s)+'</'+t+'>').join('')+'</tr>'
const table=(labels,rows)=>'<div class="scroll"><table><thead>'+tr(labels.split(' '),'th')+'</thead><tbody>'+rows.map(a=>tr(a)).join('')+'</tbody></table></div>'
const fold=(k,p)=>'<details><summary>'+k+'</summary>'+p+'</details>'
const ticket=t=>'<div class="num">'+list(t.main)+' <i>+ '+list(t.extra)+'</i></div>'
const names=['大底','15 码精选','主复式','单式一','单式二','单式三']
const parts=p=>[p.big,p.mid,p.comp,...p.singles]
const labels=['big','mid','comp','single1','single2','single3']
const kinds={repeat:'重号',step:'等步斜连',skip:'隔期连线',v:'V 形',iv:'倒 V',box:'矩形',par:'平行四边形',trap:'梯形',dia:'菱形'}
const classify=(p,s,f)=>['comp','mid','big'].find(k=>p[k][s].includes(f.n))||(f.ban?'ban':'')
const describe={big:'止于大底',mid:'止于精选',comp:'主复式',ban:'冷号排除','':'未进大底'}
const common=(a,b)=>a.filter(n=>b.includes(n))
const modes=['odd','big','sum','span','zone']
function shape(g,rec,comp){
 const lines=combinations47(comp.main,g==='ssq'?6:5).map(line=>bins62(g,'main',line))
 const bad=[],data=[]
 let n=0,all=lines
 for(const field of modes){
  const v=rec.shape62.main.single[field][2],keys=Object.keys(v).sort((a,b)=>v[b]-v[a])
  const tie=!keys.length||v[keys[0]]===v[keys[1]],sel=keys[0]
  const count=lines.filter(t=>t[field]===sel).length
  if(!tie){n++;all=all.filter(t=>t[field]===sel);if(!count)bad.push(captions62[field]+' '+sel)}
  data.push([captions62[field],tie?'无唯一首选':sel,tie?'—':count+' / '+lines.length])
 }
 return '<h3>五层形态 · 组合覆盖</h3>'+table('形态 条件首选 覆盖组数',data)+(bad.length?'<p class="warn">该复式无法覆盖 '+esc(bad.join('、'))+'。</p>':'')+
  (n===5?'<p>五项同时符合的主区组合有 <b>'+all.length+' / '+lines.length+'</b> 组。</p>':'')+
  '<small>首选取此前相同形态之后出现次数最多的档位。组合会均衡分区、奇偶、大小和冷热。五项首选及以下图形只供核对，不强制换号。</small>'
}
export function inspect75(g,H,L,B,r,now=new Date()){
 const rows=H[g],i=rows.findIndex(t=>t.issue===r.baseIssue)
 if(i<0||r.game!==g||!['pending','settled'].includes(r.status))throw Error('期次错误')
 const isNew=r.policy===RULE75
 if(r.status==='pending'){
  const ctx=issueContext(g,rows,L,now),active=B.games[g].activePlan
  if(!isNew||!ctx.canRecommend||i!==0||ctx.record?.id!==r.id||active?.id!==r.id||active?.rule!==RULE75||B.games[g].latestIssue!==r.baseIssue||+now>=drawDeadline(g,r.targetDate))throw Error('等待新记录')
 }
 const record=(isNew?verify75:verify69)(r,rows,L.records)
 if(!record)throw Error('未通过原单检查')
 verify62(r,rows)
 const past=rows.slice(i,i+r.window),run=build75(past,g,[],{trace:true})
 if(isNew&&JSON.stringify(record.plan)!==JSON.stringify(run.plan))throw Error('方案存在差异')
 const old=isNew?(L.superseded||[]).find(t=>t.id===r.replaces?.id):r
 const prior=old?.policy===RULE69&&old.baseIssue===r.baseIssue&&old.targetDate===r.targetDate?verify69(old,past,L.records):null
 const graphs=[past,past.filter(t=>new Date(t.date).getUTCDay()===new Date(r.targetDate).getUTCDay())].map(a=>trace67(g,a.slice(0,4).reverse()).future)
 const preceding=L.records.find(t=>t.game===g&&t.status==='settled'&&t.actual?.issue===r.baseIssue)
 const prev=preceding?.compoundPicks?.find(x=>x.mode===preceding.primaryCompoundMode)
 return {r,past,isNew,run,prior,graphs,prev,g}
}
const graphInfo=(z,s,n)=>z.graphs.map((v,i)=>{
 const p=v.find(t=>t.side===s&&t.n===n)
 return '<p><b>'+(i?'同星期':'连续期')+'</b>　'+(p?p.types.map(t=>kinds[t]).join('、'):'无落点')+'</p>'+
 (p?'<small>'+p.paths.map(t=>kinds[t.type]+'　'+t.pts.map(q=>fmt(q[0])).join(' → ')).join('<br>')+'</small>':'')
}).join('')
export function detail75(z,s,n){
 const {r,g,run,past,prior}=z,p=run.plan
 const f=run.facts[s].find(v=>v.n===n),old=prior?.facts[s].find(v=>v.n===n)
 const place=describe[classify(p,s,f)],within=p.singles.map((t,i)=>t[s].includes(n)?'一二三'[i]:'').filter(Boolean)
 let h='<h3>'+titles62[g][s]+' '+fmt(n)+'　'+place+(within.length?' · 单式'+within.join('、'):'')+'</h3>'
 h+='<p>三段开出次数　'+[f.ten,f.twenty-f.ten,f.thirty-f.twenty].join(' / ')+'　遗漏 '+f.miss+' 期</p>'
 h+='<div class="note">基础 '+price(f.base)+' ＋ 斜连 '+(f.ray?'0.040':'0.000')+' ＝ <b>'+price(f.score)+'</b>　'+(f.ban?'冷号排除':'第 '+f.rank+' 名')+'<br>历史推荐影响　<b>0</b>　'+(past[0][s].includes(n)?'上期开奖有此号':'上期开奖未出')+'</div>'
 if(old)h+=table('规则 推荐扣分 得分 排名 层级',[['旧版',price(old.penalty),price(old.score),old.rank||'—',describe[classify(prior.plan,s,old)]],['新版','0',price(f.score),f.rank||'—',place]])
 if(f.ban)h+='<p>近 30 期冷号筛选在本区排除一个号码，本号在评分前被排除。</p>'
 else if(s==='main'){
  for(const [i,k] of labels.entries()){
   const steps=run.trace[k].filter(t=>t.candidates.some(c=>c.n===n))
   if(!steps.length)continue
   const last=steps.at(-1),a=last.candidates.find(c=>c.n===n),won=last.winner===n
   const title=names[i]+' · '+(won?'第 '+last.i+' 位入选':a.reason||'最后一位选了 '+fmt(last.winner))
   const body=steps.map(t=>{
    const b=t.candidates.find(c=>c.n===n),w=t.candidates.find(c=>c.n===t.winner)
    return [t.i,fmt(t.winner),price(w.value),b.reason||price(b.value),...['district','parity','size','cool','spread'].map(x=>b.reason?'—':price(b[x]))]
   })
   h+=fold(title,'<small>从排序分依次减去右侧五项。横滑可查每一步，分数相同沿用原顺序。</small>'+table('位置 入选 胜出分 本号分 分区 奇偶 大小 冷热 同期',body))
  }
  if(!p.mid.main.includes(n))h+='<p>主复式和三个单式的主区都从 15 码中取。未进精选的号码不再参与后续竞争。</p>'
 }else{
  const candidates=run.facts.extra.filter(t=>!t.ban&&t.n%2===n%2)
  h+='<p>本号在'+(n%2?'奇':'偶')+'数里排第 '+(candidates.indexOf(f)+1)+'。大底各取前三，精选各取前二。主复式先取最高分及相反奇偶的最高分，大乐透再取剩余最高分。单式从大底里选主复式以外的号码。</p>'
 }
 return h+graphInfo(z,s,n)+'<small>只有连续两期相邻、沿同方向再走一步才加 0.04。其他图形可核对，不叠加分数。</small>'
}
export function panel75(z){
 const {r,g,run,prior,prev,isNew}=z,p=run.plan,a=r.actual
 const rows=parts(p).map((t,i)=>'<div class="pair"><b>'+names[i]+'</b>'+(a?'　'+common(t.main,a.main).length+'+'+common(t.extra,a.extra).length:'')+ticket(t)+'</div>').join('')
 const delta=prior?fold(isNew?'查看升级前的原单':'查看当时的正式原单',parts(prior.plan).map((u,j)=>'<div class="pair">'+names[j]+ticket(u)+'</div>').join('')):''
 const grid=['main','extra'].map(s=>'<h3>'+titles62[g][s]+'</h3><div class="pool">'+run.facts[s].slice().sort((a,b)=>a.n-b.n).map(f=>'<button type="button" data-key="'+s+'-'+f.n+'" aria-pressed="false" class="'+classify(p,s,f)+(a?.[s].includes(f.n)?' won':'')+'">'+fmt(f.n)+'</button>').join('')+'</div>').join('')
 const overlap=prev?'<p class="note">与上份实际主复式重合　'+common(prev.main,p.comp.main).length+' + '+common(prev.extra,p.comp.extra).length+'。仅展示，不参与评分。</p>':''
 return '<section><span class="badge">'+(isNew?(a?'新版已结算':'新版已核验'):'旧期按新版事后重算')+'</span>　'+esc(tentativeIssue(r.baseIssue,r.targetDate))+' 期'+
 '<p class="dim">基于 '+esc(r.baseIssue)+' 期　·　原档 '+esc(r.id)+'</p>'+(isNew?'':'<p class="warn">此处展示事后模拟。原始记录保持不变，命中统计以当时留档为准。</p>')+
 ticket(p.comp)+overlap+fold('展开大底、精选、复式和三组单式',rows)+delta+'</section>'+
 '<section><h2>点号码，查入选与落选原因</h2><small>绿色由浅到深依次为大底、精选、主复式。划线为排除号，开奖后橙点标注实际开出。</small>'+grid+'<div id="detail" aria-live="polite"></div></section>'+
 '<section>'+shape(g,r,p.comp)+fold('查看评分计算方式','<p>近 1–10、11–20、21–30 期分别统计次数 n，计算 n/(n+2)，再按 40%、35%、25% 加权。每区按近 30 期冷号规则先排除一个号。组合阶段均衡三区、奇偶、大小、近 10 期未出号比例。主复式主区与上期开奖最多重合两个号。同一期单式对已用主区号每次扣 0.36，分散当期覆盖。</p>')+'</section>'
}
export function results75(g){
 const s=study75[g],d=g==='dlt'
 return '<section><h2>同额回放 · V18.69 与 V18.75</h2><p>截至两彩各自 2026149 期。每期主复式加三单式，'+(d?'7+3，132':'8+2，118')+' 元。旧版使用自己前三份主复式，新版只用开奖数据。先有 60 期历史，再逐期回放。</p>'+['all','recent'].map(key=>{
  const b=s[key]
  return '<h3>'+(key==='all'?'全部 ':'最近 ')+b.n+' 期</h3>'+table('指标 旧版 新版',[['主复式有奖','main'],['整套有奖','whole'],[d?'至少 3+2':'至少 4+1','goal'],[d?'至少 3 前':'至少 4 红','frontHigh'],[d?'双后全中':'蓝球命中','rearAll'],['主复式 0+0','blank'],['整套一等奖','wholeFirst'],['与上份完全相同','exact']].map(([a,k])=>[a,b.old[k],b.new[k]]))
 }).join('')+'<small>计有奖期数，不统计追加、派奖和收益。除了整套两项，其余均为主复式。相邻两期的 30 期窗口共享 29 期，取消轮换后可能高度重复。历史差异不能证明未来更准。</small></section>'
}
if(typeof document!=='undefined'){
 const el=k=>document.getElementById(k)
 const loc=new URL(location.href)
 let g=loc.searchParams.get('game')==='dlt'?'dlt':'ssq',gen=0,expire
 async function load(){
  const seq=++gen;clearTimeout(expire)
  el('review').innerHTML='';el('history75').innerHTML=results75(g)
  loc.searchParams.set('game',g);history.replaceState(null,'',loc.href)
  for(const b of document.querySelectorAll('[data-game]'))b.setAttribute('aria-pressed',String(b.dataset.game===g))
  el('status').textContent='正在核对原单…'
  try{
   const [H,L,B]=await Promise.all(['history','research','health'].map(async n=>{
    const f=await fetch('./'+n+'.json',{cache:'no-store'});if(!f.ok)throw Error();return f.json()
   }))
   if(seq!==gen)return
   const entries=L.records.filter(t=>t.game===g&&[RULE69,RULE75].includes(t.policy)&&
    (t.status==='settled'||(t.policy===RULE75&&t.status==='pending'&&Date.now()<drawDeadline(g,t.targetDate))))
    .sort((a,b)=>b.targetDate.localeCompare(a.targetDate))
   const active=entries.find(t=>t.status==='pending')
   if(active)expire=setTimeout(load,Math.min(2147483640,Math.max(0,drawDeadline(g,active.targetDate)-Date.now()+50)))
   el('review').innerHTML='<label for="period">选择核对期次</label><select id="period"><option value="">本期暂无可核验的新版方案</option>'+entries.map((r,i)=>'<option value="'+i+'">'+esc(r.targetDate)+' · '+esc(tentativeIssue(r.baseIssue,r.targetDate))+' · '+(r.status==='pending'?'本期':r.policy===RULE75?'已结算':'旧期重算')+'</option>').join('')+'</select><div id="content"></div>'
   const pick=el('period')
   if(active)pick.value=String(entries.indexOf(active))
   const show=()=>{
    el('content').innerHTML=''
    if(pick.value===''){el('status').textContent='请同步后再核验本期，或切换到已开奖记录。';return}
    try{
     const z=inspect75(g,H,L,B,entries[+pick.value])
     el('content').innerHTML=panel75(z)
     el('status').textContent=(navigator.onLine?'':'离线缓存 · ')+(z.r.status==='pending'?'同一期只保留一份正式方案':'历史核对 · 不作为本期方案')
     const buttons=el('content').querySelectorAll('[data-key]')
     for(const button of buttons)button.onclick=()=>{
      if(z.r.status==='pending'&&Date.now()>=drawDeadline(g,z.r.targetDate)){load();return}
      for(const item of buttons)item.setAttribute('aria-pressed',String(item===button))
      const [s,n]=button.dataset.key.split('-')
      el('detail').innerHTML=detail75(z,s,+n)
     }
     el('content').querySelector('[data-key="main-'+z.run.plan.comp.main[0]+'"]').click()
    }catch{el('content').innerHTML='';el('status').textContent='原档、版本或开奖基期不匹配。请同步后再核对。'}
   }
   pick.onchange=show;show()
  }catch{if(seq===gen)el('status').textContent='读取失败，请联网后同步。'}
 }
 for(const b of document.querySelectorAll('[data-game]'))b.onclick=()=>{g=b.dataset.game;load()}
 el('refresh').onclick=load
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
 load()
}

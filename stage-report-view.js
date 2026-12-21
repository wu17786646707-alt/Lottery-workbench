import {jointCard} from './joint-view.js';
const modes=['analyst','veteran','trend'],names=['A 数据','B 经验','C 走势'];
const fmt=a=>a.map(n=>String(n).padStart(2,'0')).join(' ')||'—';
const ticket=p=>fmt(p.main)+' ＋ '+fmt(p.extra);
export const ruleText='V18.54　逐期按开奖前可用数据复算。A 沿用原大底，B 两区按冷热分配大底与精选名额，C 与 A 同大底、与 B 同缩水。'
export const goldText='本版取消锁胆。旧版无胆和跳过大底的试验仅作历史参照。'
function row(d,m,j){
  const a=d.audit[m],ps=[a.outer,...d.byMode[m]],gold=a.gold.filter(n=>d.main.includes(n));
  return '<tr><th>'+names[j]+'</th>'+ps.map(p=>'<td>'+p.hits.join('＋')+'</td>').join('')+'<td>'+(a.gold.length?gold.length+'/'+a.gold.length:'无')+'</td></tr>';
}
function details(d,m,j){
  const a=d.audit[m],ps=[a.outer,...d.byMode[m]],labels=['23码','15码','复式','单式'];
  const nums=ps.map((p,i)=>'<p>'+labels[i]+'　'+ticket(p)+'<br><small>当期命中　'+ticket({main:p.main.filter(n=>d.main.includes(n)),extra:p.extra.filter(n=>d.extra.includes(n))})+'</small></p>').join('');
  return '<details><summary>'+names[j]+' · 逐球、金胆和对照</summary>'+nums+'<p>金胆 '+fmt(a.gold)+'，命中 '+fmt(a.gold.filter(n=>d.main.includes(n)))+'。与旧版无胆对照相比未选 '+fmt(a.noGold[1].main.filter(n=>!ps[3].main.includes(n)))+'。</p><p>旧版无胆对照复式／单式 '+a.noGold.map(t=>ticket(t)+'（中 '+t.hits.join('＋')+'）').join(' ／ ')+'。旧版跳过23码后的单式 '+ticket(a.direct)+'（中 '+a.direct.hits.join('＋')+'）。原流程同规格复式／单式 '+a.old.map(p=>p.hits.join('＋')).join(' ／ ')+'。</p><p>近30期三区占比 '+a.shares.map(n=>(n*100).toFixed(1)+'%').join('／')+'。</p><details><summary>核对23码入围边界和全体主区排名</summary><p>依次为号码、频次名次、走势名次、综合分。B 采用分组配额，不能按总名次判断入围。</p>'+a.facts.map((f,i)=>(i+1)+'　'+f.join('　')).join('<br>')+'</details></details>';
}
export function renderReport(games){
  return ['ssq','dlt'].map(g=>'<section><h2>'+(g==='ssq'?'双色球':'大乐透')+'</h2>'+games[g].draws.map(d=>'<article><h3>'+d.issue+' 期 · '+d.date+'</h3><p>开奖 '+ticket(d)+' · 历史截至 '+d.base+'</p>'+(d.joint?jointCard({id:'历史模拟-'+d.issue,game:g,baseIssue:d.base,targetDate:d.date,status:'settled',actual:d,joint:d.joint}):'')+'<h4>A、B、C 各自结果</h4><table><thead><tr><th>研究员</th><th>23码</th><th>15码</th><th>复式</th><th>单式</th><th>胆中/选</th></tr></thead><tbody>'+modes.map((m,j)=>row(d,m,j)).join('')+'</tbody></table>'+modes.map((m,j)=>details(d,m,j)).join('')+'</article>').join('')+'</section>').join('');
}

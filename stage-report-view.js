import {jointCard} from './joint-view.js';
const modes=['analyst','veteran','trend'],names=['A 数据','B 经验','C 走势'];
const fmt=a=>a.map(n=>String(n).padStart(2,'0')).join(' ')||'—';
const ticket=p=>fmt(p.main)+' ＋ '+fmt(p.extra);
export const ruleText='V18.49 先按低频排除，再结合 30 期频次、两段 10 期变化和图形。A 按五项形态优化 15 码及主复式。B 均衡三区，C 保留两席低频到精选。三人主号不共同锚定，副区避开复式。此页固定使用前 300 期，独立试算每一期，未提供上期推荐，不作跨期分散。全历史、跨期回放见五层选号。';
export const goldText='调整前的15码池各区第一名须同时满足频次排名前10、短期次数增长、区内领先第二名至少0.04分。通常取最多两区；三区第一都在频次前6且近10期次数比前10期至少多2次时才取三胆。无符合者空胆。仅 A 保留金胆进入复式及单式，复式按全部组合计注。';
function row(d,m,j){
  const a=d.audit[m],ps=[a.outer,...d.byMode[m]],gold=a.gold.filter(n=>d.main.includes(n));
  return '<tr><th>'+names[j]+'</th>'+ps.map(p=>'<td>'+p.hits.join('＋')+'</td>').join('')+'<td>'+gold.length+'/'+a.gold.length+'</td></tr>';
}
function details(d,m,j){
  const a=d.audit[m],ps=[a.outer,...d.byMode[m]],labels=['23码','15码','复式','单式'];
  const nums=ps.map((p,i)=>'<p>'+labels[i]+'　'+ticket(p)+'<br><small>当期命中　'+ticket({main:p.main.filter(n=>d.main.includes(n)),extra:p.extra.filter(n=>d.extra.includes(n))})+'</small></p>').join('');
  return '<details><summary>'+names[j]+' · 逐球、金胆和对照</summary>'+nums+'<p>金胆 '+fmt(a.gold)+'，命中 '+fmt(a.gold.filter(n=>d.main.includes(n)))+'。与旧版无胆对照相比未选 '+fmt(a.noGold[1].main.filter(n=>!ps[3].main.includes(n)))+'。</p><p>旧版无胆对照复式／单式 '+a.noGold.map(t=>ticket(t)+'（中 '+t.hits.join('＋')+'）').join(' ／ ')+'。旧版跳过23码后的单式 '+ticket(a.direct)+'（中 '+a.direct.hits.join('＋')+'）。原流程同规格复式／单式 '+a.old.map(p=>p.hits.join('＋')).join(' ／ ')+'。</p><p>近30期三区占比 '+a.shares.map(n=>(n*100).toFixed(1)+'%').join('／')+'。</p><details><summary>核对23码入围边界和全体主区排名</summary><p>依次为号码、频次名次、走势名次、综合分。第23行是入围线。</p>'+a.facts.map((f,i)=>(i+1)+'　'+f.join('　')).join('<br>')+'</details></details>';
}
export function renderReport(games){
  return ['ssq','dlt'].map(g=>'<section><h2>'+(g==='ssq'?'双色球':'大乐透')+'</h2>'+games[g].draws.map(d=>'<article><h3>'+d.issue+' 期 · '+d.date+'</h3><p>开奖 '+ticket(d)+' · 历史截至 '+d.base+'</p>'+(d.joint?jointCard({id:'历史模拟-'+d.issue,game:g,baseIssue:d.base,targetDate:d.date,status:'settled',actual:d,joint:d.joint}):'')+'<h4>A/B/C 协同结果</h4><table><thead><tr><th>研究员</th><th>23码</th><th>15码</th><th>复式</th><th>单式</th><th>胆中/选</th></tr></thead><tbody>'+modes.map((m,j)=>row(d,m,j)).join('')+'</tbody></table>'+modes.map((m,j)=>details(d,m,j)).join('')+'</article>').join('')+'</section>').join('');
}

import {shapeNames} from './global-shapes.js';
import {escapeHTML} from './core.js';
const pad=n=>String(n).padStart(2,'0');

export function figure(example,proof,n) {
  const xs=example.points.map(p=>p[0]),min=Math.min(...xs),span=Math.max(1,Math.max(...xs)-min);
  const scale=Math.min(120/span,58/example.span);
  const xy=([x,t])=>[72+(x-min-span/2)*scale,37+(t+example.span/2)*scale];
  const nodes=example.points.map(p=>xy(p).join(',')).join(' ');
  const dots=example.points.map(p=>{
    const [x,y]=xy(p);return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+(p[1]===0?'#d17616':'#187580')+'"/>';
  }).join('');
  const caption=example.points.filter(([x,t],i,ps)=>i===0||x!==ps[0][0]||t!==ps[0][1]).map(([x,t])=>
    (t===0?'目标期':escapeHTML(proof.periods[-t-1]||'')+'期')+' '+pad(x)).join(' · ');
  return '<figure><svg width="148" height="76" viewBox="0 0 148 76" role="img" aria-label="'+shapeNames[example.kind]+'的顶点示意"><polyline points="'+nodes+'" fill="none" stroke="#577987" stroke-width="1.6"/>'+dots+'</svg><figcaption>'+shapeNames[example.kind]+' · 跨 '+example.span+' 期 · 同类同跨度标记 '+example.marked+' 码。'+caption+'。所查号码 '+pad(n)+'。</figcaption></figure>';
}
export function ticketSignals(j) {
  if(!j.geometry)return '';
  const comp=j.stages[2],single=j.stages[3],proof=j.geometry;
  return '<section data-ticket-signals><h4>正式票逐号依据</h4><p>频次取近30期，升降取最近10期与此前10期的次数差。每类图形每个跨度单独计算，圈号超过本区四分之一仅供观察。每种入围图形加半个顺位，同类只计一次，上限两个顺位。</p>'+
   ['main','extra'].map(part=>{
    const evidence=part==='main'?j.evidence:j.rearEvidence,rows=comp[part].map(n=>{
      const e=evidence.find(row=>row[0]===n),examples=proof[part][n]||[],kept=single[part].includes(n);
      const tags=examples.map(p=>shapeNames[p.kind]).join('、')||'无窄范围落点';
      return '<li><b>'+pad(n)+'</b>　'+(kept?'复式、单式均保留':'止于复式')+'　近30期 '+e[1]+' 次（第 '+e[3]+'），两段10期变化 '+(e[2]>0?'+':'')+e[2]+'（第 '+e[4]+'）。'+tags+'。'+(examples.length?'<details><summary>看顶点与期号</summary>'+examples.map(p=>figure(p,proof,n)).join('')+'</details>':'')+'</li>';
    }).join('');
    return '<details><summary>'+ (part==='main'?'主区':'副区')+' · 复式 '+comp[part].map(pad).join(' ')+' → 单式 '+single[part].map(pad).join(' ')+'</summary><ul>'+rows+'</ul></details>';
   }).join('')+'<p><a href="./global-shape-review.html">查看双彩各60期逐期验证</a></p></section>';
}

export function polygonView(groups,kind,span,periods,ball,max,actual) {
  const group=groups.find(s=>s.kind===kind&&s.span===span);
  const numbers=[...(group?.marks.keys()||[])].sort((a,b)=>a-b);
  const list=a=>a.map(pad).join(' ')||'无';
  const eligible=numbers.length>0&&numbers.length<=Math.floor(max/4);
  const examples=numbers.map(n=>'<details'+(n===ball?' open':'')+'><summary>'+pad(n)+' · 查看顶点</summary>'+figure({kind,span,marked:numbers.length,points:group.marks.get(n)},{periods},n)+'</details>').join('');
  return '<p><b>目标行落点 '+numbers.length+' 码</b>　'+list(numbers)+'</p><p>'+
    (eligible?(span>30?'该组供长周期对照，C 可用主区图形补位。':'该组符合30期图形加分条件。'):numbers.length?'圈号超过四分之一，该组仅供观察。':'已知顶点没有推出这一组的落点。')+'</p>'+
    (actual?'<p>实际开出　'+list(numbers.filter(n=>actual.includes(n)))+'</p>':'')+examples;
}

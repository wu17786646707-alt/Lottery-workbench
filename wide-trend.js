import {escapeHTML} from './core.js';

// rows use the same newest-first snapshot as the main workbench.
export function wideTrend(rows, game, part, windowSize) {
  if (!rows.length) return '<p>同步开奖历史后显示全局走势。</p>';
  const main = part === 'main', ssq = game === 'ssq';
  const max = main ? (ssq ? 33 : 35) : (ssq ? 16 : 12);
  const name = main ? (ssq ? '红球' : '前区') : (ssq ? '蓝球' : '后区');
  const cut = ssq ? 11 : 12;
  const displayed = rows.slice(0, windowSize).reverse();
  const x = n => 76 + (n - 1) * 455 / (max - 1);
  const height = 37 + displayed.length * 15;
  const marks = [], centers = [];
  for (let n = 1; n <= max; n++) {
    if (n === 1 || n === max || n % 5 === 0) marks.push('<text x="'+x(n)+'" y="13" text-anchor="middle">'+n+'</text>');
  }
  if (main) {
    for (const edge of [cut, 2*cut]) {
      const px = (x(edge) + x(edge+1)) / 2;
      marks.push('<path d="M'+px+' 19 V'+height+'" stroke="currentColor" opacity=".35" stroke-dasharray="3 3"/>');
    }
  }
  displayed.forEach((r,i) => {
    const idx = displayed.length-1-i, y = 30+15*i;
    if (!i || idx%5 === 0) marks.push('<text x="0" y="'+(y+4)+'">'+escapeHTML(String(r.issue))+'</text>');
    marks.push('<path d="M70 '+y+' H539" stroke="currentColor" opacity=".12"/>');
    for (const n of r[part]) marks.push('<circle cx="'+x(n)+'" cy="'+y+'" r="3.3"><title>'+name+' '+n+'</title></circle>');
    const prior = rows.slice(idx,idx+5);
    if (prior.length===5) {
      const group = prior.flatMap(draw=>draw[part]);
      centers.push(x(group.reduce((a,b)=>a+b,0)/group.length)+','+y);
    }
  });
  if (centers.length>1) marks.push('<polyline fill="none" stroke="#d48a30" stroke-width="2" points="'+centers.join(' ')+'"/>');
  let blocks = '';
  if (main && rows.length>=30) {
    const counts = [20,10,0].map(start=>{
      const balls = rows.slice(start,start+10).flatMap(r=>r.main), zones=[0,0,0];
      balls.forEach(n=>zones[Math.floor((n-1)/cut)]++);
      return zones.join('／');
    });
    blocks='<p class="footnote">最近30期按每10期分段，三区球次由早到近为 '+counts.join(' → ')+'。三区分界在 '+cut+' 和 '+(2*cut)+' 后。</p>';
  }
  return '<p>'+name+' · '+escapeHTML(String(displayed[0].issue))+' 至 '+escapeHTML(String(rows[0].issue))+' 期</p>'+
    '<div style="overflow-x:auto"><svg role="img" aria-label="'+name+'全局走势" viewBox="-2 0 550 '+height+'" style="display:block;width:100%;max-width:55rem;fill:currentColor;font:11px system-ui">'+marks.join('')+'</svg></div>'+blocks;
}

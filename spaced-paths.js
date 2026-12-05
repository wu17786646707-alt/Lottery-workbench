const pad=n=>String(n).padStart(2,'0');

// Coordinates are [number, row], from the older draw (0) to the target (2).
export function spacedPaths(older,latest){
 const paths=[];
 for(let n=1;n<=33;n++){
  if(older.includes(n-1)&&older.includes(n+1))
   paths.push({kind:'隔期V',n,points:[[n-1,0],[n,2],[n+1,0]]});
  for(const step of [-2,2]){
   if(older.includes(n-2*step)&&latest.includes(n-step))
    paths.push({kind:step===2?'上行两格':'下行两格',n,points:[[n-2*step,0],[n-step,1],[n,2]]});
  }
 }
 return paths;
}

export function pathPanel(rec,older,latest){
 const paths=spacedPaths(older.main,latest.main);
 const cards=paths.map(({kind,n,points})=>{
  const min=Math.min(...points.map(p=>p[0]));
  const coords=points.map(([v,t])=>[94+(v-min)*34,20+t*32]);
  const svg='<svg role="img" aria-label="'+kind+' '+pad(n)+'" viewBox="0 0 270 103" style="display:block;width:100%;max-width:270px;fill:currentColor">'+
   ['上上期','上期','目标期'].map((label,t)=>'<text x="4" y="'+(24+t*32)+'" font-size="12">'+label+'</text>').join('')+
   '<polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="currentColor"/>'+
   coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3"/><text x="'+(x+6)+'" y="'+y+'" font-size="11">'+pad(points[i][0])+'</text>').join('')+'</svg>';
  const stages=rec.joint.stages;
  const dest=rec.joint.exclusions?.main?.some(x=>x.number===n)?'正式排除':!stages[0].main.includes(n)?'大底外':!stages[1].main.includes(n)?'止于23码':!stages[2].main.includes(n)?'止于15码':!stages[3].main.includes(n)?'止于复式':'保留至单式';
  return '<p><b>'+kind+' · '+pad(n)+'</b>　'+dest+(rec.actual?(rec.actual.main.includes(n)?' · 开出':' · 未开出'):' · 待开奖')+'</p>'+svg;
 });
 return '<details><summary>红球具体路径：隔期V与两格斜线</summary><p>从上到下为 '+Number(older.issue)+'、'+Number(latest.issue)+' 和目标期。目标点按前两期推算，含正式排除号。隔期V为新增回看规则。</p>'+ (cards.join('')||'<p>本期两类路径均无候选。</p>')+'<a href="./spaced-study.html">查看逐期候选与命中</a></details>';
}

import {compoundSelection} from './shrink-audit.js';

const balls = values => values.map(n=>String(Number(n)).padStart(2,'0')).join(' ');

// Compare the same unrounded score used by this version's red/front ranking.
export function boundaryTie(plan) {
  if (plan.rule!=='research-v18.30-joint' || !plan.exclusions) return null;
  const selected=new Set(plan.stages[0].main);
  const banned=new Set(plan.exclusions.main.map(row=>row.number));
  const rows=plan.evidence.filter(row=>!banned.has(row[0]));
  const last=rows.filter(row=>selected.has(row[0])).at(-1);
  if (!last) return null;
  const max=plan.evidence.length;
  const score=row=>1-(.55*(row[3]-1)+.45*(row[4]-1))/(max-1);
  const ties=rows.filter(row=>score(row)===score(last)).map(row=>row[0]);
  const outside=ties.filter(n=>!selected.has(n));
  return outside.length?{inside:ties.filter(n=>selected.has(n)),outside}:null;
}

export function choiceSummary(rec) {
  const j=rec.joint, {reference,chosen,removed,added}=compoundSelection(j);
  const tied=boundaryTie(j);
  const boundary=tied?'<p><b>23码边界同分</b>　留下 '+balls(tied.inside)+'，落在大底外 '+balls(tied.outside)+'。名额跨过同分组时，原规则按号码升序取舍。</p>':'';
  const changes=removed.length?'换出 '+balls(removed)+'，换入 '+balls(added)+'。':'按分与按结构选出的号码相同。';
  let blue='';
  if(rec.game==='ssq'){
    const [,four,two,one]=j.stages;
    blue='<p><b>蓝球取舍</b>　'+balls(four.extra)+' → '+balls(two.extra)+' → '+balls(one.extra)+'</p>';
    if(rec.actual){
      const n=rec.actual.extra[0];
      const first=j.stages.findIndex(s=>!s.extra.includes(n));
      const fate=['在6蓝大底外','6蓝缩4蓝时落选','4蓝缩2蓝时落选','2蓝缩独蓝时落选','保留至独蓝'][first===-1?4:first];
      blue+='<p>实际蓝球 '+balls([n])+'，'+fate+'。</p>';
    }
    blue+='<p><a href="./blue-retention.html">查看891期蓝球留存与随机对照</a></p>';
  }
  return '<section aria-label="本期关键取舍">'+boundary+'<p><b>15码缩复式</b>　与同池、同金胆、同名额按分选相比，'+changes+'</p>'+
    '<details><summary>对照两组完整号码</summary><p>同胆按分　'+balls([...reference].sort((a,b)=>a-b))+'</p><p>正式复式主区　'+balls(chosen)+'</p></details>'+blue+'</section>';
}

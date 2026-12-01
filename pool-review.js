import {escapeHTML} from './core.js';
import {trace,usablePair} from './trajectory.js';
const num = n => String(n).padStart(2,'0');

export function poolReview(rec, rows=[]) {
  const j=rec.joint, pool=j.stages[1].main, chosen=j.stages[2].main;
  const ranked=j.evidence.map(r=>r[0]).filter(n=>pool.includes(n));
  const plain=[...j.gold,...ranked.filter(n=>!j.gold.includes(n))].slice(0,chosen.length);
  const i=rows.findIndex(r=>r.issue===rec.baseIssue), latest=rows[i], older=rows[i+1];
  const marks=i>=0 && older && usablePair([older,latest],2)
    ?trace(older.main,latest.main,rec.game==='ssq'?33:35):null;
  const legend=marks?'轨迹按基准期及其上一期的开奖重画。':'当前缺少连续的基准期开奖，轨迹待核。';
  const lines=ranked.filter(n=>!chosen.includes(n)).map(n=>{
    const windows=j.proposals.flatMap((p,i)=>p.includes(n)?[i===0?'30期':'10期']:[]);
    const flags=[windows.length?windows.join('、')+'候选有收录':'两套候选均落选',plain.includes(n)?'同金胆按分可入围':'按分也在名额外'];
    if(marks)flags.push(marks.has(n)?'有轨迹标记':'无轨迹标记');
    if(rec.actual?.main.includes(n))flags.push('当期开出');
    return '<p><b>'+escapeHTML(num(n))+'</b>　池内第 '+(ranked.indexOf(n)+1)+'　'+flags.join(' · ')+'</p>';
  });
  const picks=['analyst','veteran','trend'].map(m=>rec.picks?.find(p=>p.mode===m));
  const same=picks.every(p=>p && ['main','extra'].every(k=>Array.isArray(p[k])&&[...p[k]].sort((a,b)=>a-b).join(',')===[...picks[0][k]].sort((a,b)=>a-b).join(',')));
  return (same?'<p><b>三位研究员独立单式同票</b> · 两区号码完全相同。</p>':'')+
    '<details><summary>15码缩复式：逐个看落选号</summary><p>'+legend+' 池内排名取自这一版公开记录。</p>'+lines.join('')+'</details>';
}

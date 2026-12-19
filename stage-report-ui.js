import {renderReport,ruleText,goldText} from './stage-report-view.js';
document.getElementById('rules').textContent=ruleText+' '+goldText;
const node=document.getElementById('report');
try {
  const response=await fetch('selection-data.json',{cache:'no-store'});
  if(!response.ok)throw Error();
  const games=(await response.json()).stageReplay;
  if(!games?.ssq?.policy?.includes('18.48')||!games?.dlt?.policy?.includes('18.48'))document.getElementById('rules').textContent='此组回放按升级前规则生成，等待下一轮同步。请到五层选号页查看新版。';
  node.innerHTML=renderReport(games);
}catch{node.textContent='回测数据暂未就绪，请稍后刷新。'}

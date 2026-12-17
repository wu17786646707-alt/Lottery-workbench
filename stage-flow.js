import {escapeHTML} from './core.js';
import {tentativeIssue} from './issue-context.js';

const modes = ['analyst', 'veteran', 'trend'];
const names = ['A 数据派', 'B 经验派', 'C 走势派'];
const pad = n => String(n).padStart(2,'0');
const parts = ['main','extra'];
const valid = chain => Array.isArray(chain) && chain.length === 4 &&
  chain.every(stage => parts.every(k => Array.isArray(stage?.[k]) &&
    stage[k].length && stage[k].every(Number.isInteger)));

// A historical joint plan may differ from all three personal plans.
export function recordedFlows(record) {
  const joint = record.joint;
  const lists = [];
  if (!joint?.lead && valid(joint?.stages)) {
    lists.push({name:'联合方案',chain:joint.stages,primary:true});
  }
  for (const [i,mode] of modes.entries()) {
    const primary = joint?.lead === mode;
    let chain = primary ? joint.stages : joint?.review?.panel?.[i];
    if (!valid(chain)) {
      const saved = record.stagesByMode?.[mode];
      const source = record.columnSourceByMode?.[mode];
      if (Array.isArray(saved) && source) chain = [source,...saved];
    }
    if (valid(chain)) lists.push({name:names[i],chain,primary});
  }
  return lists;
}

function stageView(ticket,index,entry,actual,zoneNames) {
  const {chain,primary} = entry;
  const label = [ticket.main.length+' 码大底',ticket.main.length+' 码精选',
    primary ? '主复式' : '个人复式池','最终单式'][index];
  const size = ticket.main.length+'＋'+ticket.extra.length;
  const hits = actual ? parts.map(k=>ticket[k].filter(n=>actual[k].includes(n)).length) : null;
  const summary = hits ? (index===3?'命中 ':'覆盖 ')+hits.join('＋') : '';
  const groups = parts.map((k,j)=>{
    const balls = ticket[k].map(n=>{
      const matched = !!actual?.[k].includes(n);
      return '<span class="flow-ball'+(matched?' flow-hit':'')+'"'+
        (matched?' aria-label="'+pad(n)+' 命中"':'')+'>'+pad(n)+'</span>';
    });
    return '<div class="flow-zone" data-zone="'+k+'"><span>'+zoneNames[j]+'</span><div>'+balls.join('')+'</div></div>';
  });
  const dropped = index===0 ? '' : parts.map((k,j)=>{
    const lost = chain[index-1][k].filter(n=>!ticket[k].includes(n));
    const values = lost.map(n=>pad(n)+(actual?.[k].includes(n)?'✓':''));
    return zoneNames[j]+' '+(values.join(' ')||'无');
  }).join('　');
  return '<div class="flow-step"><div class="flow-title"><b>'+label+'</b><span>'+size+'</span><strong>'+summary+
    '</strong></div>'+groups.join('')+(dropped?'<small>本轮淘汰　'+dropped+'</small>':'')+'</div>';
}

export function stageFlow(record,{archive=false}={}) {
  const lists = recordedFlows(record);
  if (!lists.length) return archive ?
    '<p class="flow-missing">该期没有完整的四层原始记录，下方展示当时已保存的内容。</p>' : '';
  const {actual,game} = record;
  const issue = actual?.issue || tentativeIssue(record.baseIssue,record.targetDate);
  const zoneNames = game==='ssq' ? ['红球','蓝球'] : ['前区','后区'];
  const href = './selection.html?game='+encodeURIComponent(game)+'&amp;date='+encodeURIComponent(record.targetDate);
  const tabs = lists.map(({name},i)=>'<button type="button" data-flow-mode="'+i+'" aria-pressed="'+
    (i===0)+'">'+name+'</button>').join('');
  const panels = lists.map((entry,i)=>'<div data-flow-panel="'+i+'"'+(i?' hidden':'')+'>'+
    entry.chain.map((ticket,j)=>stageView(ticket,j,entry,actual,zoneNames)).join('')+'</div>').join('');
  const draw = actual ? '<p>开奖　'+parts.map(k=>actual[k].map(pad).join(' ')).join(' ＋ ')+
    '<br>绿色号码为命中，✓ 表示被淘汰后开出。</p>' : '';
  return '<section class="stage-flow" aria-label="逐期选号过程"><div class="flow-heading"><b>选号过程</b><span>'+
    escapeHTML(String(issue||record.targetDate))+' 期</span>'+
    (archive?'':'<a href="'+href+'">查看往期 ›</a>')+'</div>'+
    '<div class="flow-switch" role="group" aria-label="切换选号方案">'+tabs+'</div>'+draw+panels+'</section>';
}

if(typeof document!=='undefined') document.addEventListener('click',event=>{
  const button = event.target.closest('[data-flow-mode]');
  if(!button)return;
  const root = button.closest('.stage-flow');
  for(const tab of root.querySelectorAll('[data-flow-mode]')) {
    tab.setAttribute('aria-pressed',String(tab===button));
  }
  for(const panel of root.querySelectorAll('[data-flow-panel]')) {
    panel.hidden = panel.dataset.flowPanel!==button.dataset.flowMode;
  }
});

import {current69,checked69,evidence69,reason69} from './view69.js'
import {RULE56,verify56,reason56} from './live56.js'
import {RULE54,verify54,reason54} from './live54.js'
import {RULE52,verify52} from './live52.js'
import {reason52} from './report52.js'
import {RULE51,verify51} from './retain51.js'
import {reason51} from './audit51.js'
import {verify48,reason48} from './view48.js';
import {verifyTrace} from './selection-trace.js?v=18.46.1';
import {reasonBody} from './number-reasons.js?v=18.46.1';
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
    lists.push({name:'联合方案',mode:'joint',chain:joint.stages,primary:true});
  }
  for (const [i,mode] of modes.entries()) {
    const primary = joint?.lead === mode;
    let chain = primary ? joint.stages : joint?.review?.panel?.[i];
    if (!valid(chain)) {
      const saved = record.stagesByMode?.[mode];
      const source = record.columnSourceByMode?.[mode];
      if (Array.isArray(saved) && source) chain = [source,...saved];
    }
    if (valid(chain)) lists.push({name:names[i],mode,chain,primary});
  }
  return lists;
}

// One active draw per game on each page. Build its audit only on first tap.
const sources=new Map();
function numberButton(part,n,label,matched,dropped){
  const style=dropped?'why-removed':'flow-ball';
  return '<button type="button" class="'+style+(matched?' flow-hit':'')+
    '" data-why="'+part+'" data-number="'+n+'" aria-haspopup="dialog" aria-label="'+
    label+' '+pad(n)+(matched?' 开出':'')+'，查看取舍依据">'+pad(n)+(matched&&dropped?'✓':'')+'</button>';
}

function stageView(ticket,index,entry,actual,zoneNames,maxima) {
  const {chain,primary} = entry;
  const label = [ticket.main.length+' 码大底',ticket.main.length+' 码精选',
    primary||entry.shared69 ? '主复式' : '个人复式池',entry.shared69?'独立补位单式':entry.side?'补位单式':entry.branch?'精选分支 · 独立单式':'最终单式'][index];
  const size = ticket.main.length+'＋'+ticket.extra.length;
  const hits = actual ? parts.map(k=>ticket[k].filter(n=>actual[k].includes(n)).length) : null;
  const summary = hits ? (index===3?'命中 ':'覆盖 ')+hits.join('＋') : '';
  const groups = parts.map((k,j)=>{
    const balls=ticket[k].map(n=>numberButton(k,n,zoneNames[j],actual?.[k].includes(n),false));
    return '<div class="flow-zone" data-zone="'+k+'"><span>'+zoneNames[j]+'</span><div>'+balls.join('')+'</div></div>';
  });
  const dropped=parts.map((k,j)=>{
    const prior=entry.shared69&&index===3?chain[k==='main'?1:0][k]:entry.side&&index===3?entry.side[1][k]:index?chain[entry.branch&&index===3?1:index-1][k]:Array.from({length:maxima[j]},(_,i)=>i+1);
    const lost=prior.filter(n=>!ticket[k].includes(n));
    if(!lost.length)return '';
    const buttons=lost.map(n=>numberButton(k,n,zoneNames[j],actual?.[k].includes(n),true));
    return '<div class="why-drops"><span>'+zoneNames[j]+'</span><div>'+buttons.join('')+'</div></div>';
  }).join('');
  const removed=dropped?'<div class="why-loss"><b>'+['未进大底','未进精选','未进复式','未进单式'][index]+
    '</b>'+dropped+'</div>':'';
  return '<div class="flow-step"><div class="flow-title"><b>'+label+'</b><span>'+size+'</span><strong>'+summary+
    '</strong></div>'+groups.join('')+removed+'</div>';
}

export function stageFlow(record,{archive=false,rows=[],activeMode=null}={}) {
  const lists = recordedFlows(record);
  if (!lists.length) return archive ?
    '<p class="flow-missing">该期没有完整的四层原始记录，下方展示当时已保存的内容。</p>' : '';
  const {actual,game} = record;
  if(current69(record)){
    if(!checked69(record,rows))return '<p class="flow-missing">本期记录未通过复核，暂停显示选号过程。</p>'
    for(const [i,entry] of lists.entries()){entry.shared69=true;entry.name='主复式与单式 '+'ABC'[i]}
  }else if(record.joint?.lab56){
    const z=record.joint.lab56
    if(z.meta.replace)lists[0].side=z.path
  }else if(record.joint?.five)for(const entry of lists)entry.branch=true;
  const issue = actual?.issue || tentativeIssue(record.baseIssue,record.targetDate);
  const zoneNames = game==='ssq' ? ['红球','蓝球'] : ['前区','后区'];
  const key=game+(archive?'-archive':'-current');
  const maxima=game==='ssq'?[33,16]:[35,12];
  if(typeof document!=='undefined')sources.set(key,{record,lists,rows,issue,zoneNames,maxima});
  const href = './selection.html?game='+encodeURIComponent(game)+'&amp;date='+encodeURIComponent(record.targetDate);
  const active=Math.max(0,lists.findIndex(e=>e.mode===activeMode));
  const tabs = lists.map(({name,mode},i)=>'<button type="button" data-flow-mode="'+i+'" data-researcher="'+mode+'" aria-pressed="'+
    (i===active)+'">'+name+'</button>').join('');
  const panels = lists.map((entry,i)=>'<div data-flow-panel="'+i+'"'+(i===active?'':' hidden')+'>'+
    entry.chain.map((ticket,j)=>(entry.side&&j===3?'<details><summary>A 补位路径 · 另选单式</summary><p>从补位精选直接选单式。对照小池由该单式扩出，不额外计注。</p>'+entry.side.slice(0,3).map((q,k)=>'<p>'+['补位大底','补位精选','对照小池'][k]+'　'+q.main.map(pad).join(' ')+' + '+q.extra.map(pad).join(' ')+'</p>').join('')+'</details>':'')+stageView(ticket,j,entry,actual,zoneNames,maxima)).join('')+'</div>').join('');
  const draw = actual ? '<p>开奖　'+parts.map(k=>actual[k].map(pad).join(' ')).join(' ＋ ')+
    '<br>绿色号码为命中，✓ 表示被淘汰后开出。</p>' : '';
  return '<section data-reasons="'+key+'" class="stage-flow" aria-label="逐期选号过程"><div class="flow-heading"><b>选号过程</b><span>'+
    escapeHTML(String(issue||record.targetDate))+' 期</span>'+
    (archive?'':'<a href="'+href+'">查看往期 ›</a>')+'</div>'+
    '<div class="flow-switch" role="group" aria-label="切换选号方案">'+tabs+'</div><p class="why-hint">点任意号码，查看入选或落选原因。</p>'+draw+panels+'</section>';
}

function openReason(button){
  const key=button.closest('.stage-flow').dataset.reasons;
  const source=sources.get(key);
  const {record,lists,rows,issue,zoneNames,maxima}=source;
  const entry=lists[Number(button.closest('[data-flow-panel]').dataset.flowPanel)];
  const part=button.dataset.why;
  const j=parts.indexOf(part);
  let number=Number(button.dataset.number);
  if(source.plans===undefined){
    try{source.plans=current69(record)?evidence69(record,rows):record.joint?.rule===RULE56?verify56(record,rows):record.joint?.rule===RULE54?verify54(record,rows):record.joint?.rule===RULE52?verify52(record,rows):record.joint?.rule===RULE51?verify51(record,rows):record.joint?.five?verify48(record,rows):verifyTrace(record,lists,rows);}
    catch{source.plans=null;}
  }
  const plan=source.plans?.[entry.mode];
  const dialog=document.createElement('dialog');
  dialog.className='why-dialog';
  dialog.setAttribute('aria-labelledby','why-heading');
  dialog.innerHTML='<div class="why-bar"><div><small></small><h3 id="why-heading"></h3></div>'+
    '<button type="button" autofocus>关闭</button></div><div class="why-scroll" tabindex="0"></div>'+
    '<div class="why-nav"><button type="button">上一个号</button><button type="button">下一个号</button></div>';
  const body=dialog.querySelector('.why-scroll');
  const [close,prev,next]=dialog.querySelectorAll('button');
  dialog.querySelector('small').textContent=(record.game==='ssq'?'双色球':'大乐透')+' '+issue+' 期 · '+entry.name;
  function show(n){
    number=n;
    const result=record.actual?.[part].includes(n)?' · 已开出':'';
    dialog.querySelector('h3').textContent=zoneNames[j]+' '+pad(n)+' 的取舍依据'+result;
    const note=plan?'按 V18.'+plan.version+' 规则复核，数据截至 '+record.baseIssue+' 期，四层号码与归档一致。分值仅用于排序。':'';
    body.innerHTML=current69(record)?reason69(record,rows,source.plans,part,n):record.joint?.rule===RULE56?reason56(record.joint,lists.indexOf(entry),part,n,source.plans):record.joint?.rule===RULE54?reason54(record.joint,lists.indexOf(entry),part,n,source.plans):record.joint?.rule===RULE52?reason52(record.joint,lists.indexOf(entry),part,n,source.plans):record.joint?.rule===RULE51?reason51(record.joint,lists.indexOf(entry),part,n,source.plans):record.joint?.five?reason48(record.joint,lists.indexOf(entry),part,n,source.plans):reasonBody(entry,plan,part,n)+'<small>'+escapeHTML(note)+'</small>';
    body.scrollTop=0;
    prev.disabled=n===1;
    next.disabled=n===maxima[j];
  }
  close.onclick=()=>dialog.close();
  prev.onclick=()=>show(number-1);
  next.onclick=()=>show(number+1);
  dialog.onclose=()=>dialog.remove();
  show(number);
  document.body.append(dialog);
  dialog.showModal();
}

if(typeof document!=='undefined') document.addEventListener('click',event=>{
  const ball=event.target.closest('.stage-flow [data-why]');
  if(ball)return openReason(ball);
  const button = event.target.closest('[data-flow-mode]');
  if(!button)return;
  const root = button.closest('.stage-flow');
  const modeSelect=root.closest('#content') && document.querySelector('#filters #mode');
  if(modeSelect && modeSelect.value!==button.dataset.researcher){
    modeSelect.value=button.dataset.researcher;
    modeSelect.dispatchEvent(new Event('change',{bubbles:true}));
    return;
  }
  for(const tab of root.querySelectorAll('[data-flow-mode]')) {
    tab.setAttribute('aria-pressed',String(tab===button));
  }
  for(const panel of root.querySelectorAll('[data-flow-panel]')) {
    panel.hidden = panel.dataset.flowPanel!==button.dataset.flowMode;
  }
});

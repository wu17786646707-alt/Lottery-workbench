import {escapeHTML} from './core.js';
import {figure} from './ticket-signals.js';
import {globalShapes,shapeNames} from './global-shapes.js';
import {consecutive} from './chart-patterns.js';

const pad = n => String(n).padStart(2,'0');
const nums = a => a.map(pad).join(' ') || '—';
const only = (a,b) => a.filter(n => !b.includes(n));
const labels = ['大底','精选','复式池','单式'];
const parts = ['main','extra'];
const names = ['A 数据派','B 经验派','C 走势派'];

function movement(from,to,draw) {
  const added = only(to,from), lost = only(from,to);
  if (!added.length) return '相同';
  const result = draw ? '，开出 '+nums(added.filter(n=>draw.includes(n)))+' / '+nums(lost.filter(n=>draw.includes(n))) : '';
  return '换入 '+nums(added)+'，换出 '+nums(lost)+result;
}

export function coverageSummary(j,actual) {
  const {choices,panel,paths} = j.review;
  if (!choices) return '';
  const range = parts.map(k=>new Set(panel.flatMap(chain=>chain[3][k])).size);
  const updates = choices.slice(1).map(({changes},idx) => {
    const chain = panel[idx+1];
    const items = parts.map((k,i) => {
      if (!changes[k]) return '';
      const {previous,before} = changes[k];
      const added = only(chain[3][k],previous)[0];
      const extra = i===1;
      const why = extra ? '避开已用组合' : idx===0 ? '在个人复式内补位' :
        '从个人精选补位，'+pad(added)+' 有 '+paths.main[added].length+' 类长图';
      const pool = only(chain[2][k],before).length ?
        '<br>个人复式同步'+movement(before,chain[2][k],actual?.[k]) : '';
      return '<p>'+['主区','副区'][i]+' · '+why+'<br>'+movement(previous,chain[3][k],actual?.[k])+pool+'</p>';
    }).join('');
    return '<b>'+names[idx+1]+'</b>'+(items || '<p>沿用个人初选。</p>');
  }).join('');
  return '<details class="coverage-audit"><summary>三注互补 · 共覆盖 '+range.join(' ＋ ')+' 个不同号码</summary>'+
    '<p>三注分别核对。A 先选，B、C 依次尝试换掉一个与前人重复的低分非胆号。三注副区组合各不相同。</p>'+
    (actual?'<p>每行开出号码依次对应换入组和换出组。</p>':'')+updates+'</details>';
}

export function decisionAudit(j,actual,i) {
  if (!j.review.choices) return '';
  const choice = j.review.choices[i], chain = j.review.panel[i];
  const compare = choice.compare.map(({data,graph},step) => {
    const chosen=chain[step].main;
    return '<details><summary>'+labels[step]+' · 数据和图形各有 '+only(data,graph).length+' 个分歧号</summary>'+
      '<p>纯数据独有　'+nums(only(data,graph))+'<br>长图优先独有　'+nums(only(graph,data))+'</p>'+
      '<p>正式结果相对纯数据　'+movement(data,chosen,actual?.main)+'</p>'+
      '<p>正式结果相对长图优先　'+movement(graph,chosen,actual?.main)+'</p></details>';
  }).join('');
  return '<p>金胆　'+nums(choice.gold)+'<br>个人复式池　'+nums(chain[2].main)+' ＋ '+nums(chain[2].extra)+
    '<br>最终单式　'+nums(chain[3].main)+' ＋ '+nums(chain[3].extra)+'</p>'+
    '<p>以下主区对照固定上层池、名额和本层金胆。纯数据看频次与升降，长图优先看图形类别数，同数按纯数据排名。'+
    (actual?'开出号码按换入组 / 换出组列示。':'')+'</p>'+compare;
}

export function longView(rec) {
  const {joint:j,actual,game} = rec;
  if (!j.review.paths) return '';
  const {paths,panel} = j.review;
  const header = game==='ssq'?['红球','蓝球']:['前区','后区'];
  const controls = parts.map((part,i)=>{
    const options=paths[part].slice(1).map((examples,id)=>{
      const n=id+1;
      const end=panel.map((chain,index)=>{
        let last=chain.length-1;while(last>=0&&!chain[last][part].includes(n))last--;
        return 'ABC'[index]+' '+(last<0?'大底外':labels[last]);
      });
      const killed=j.exclusions[part].some(x=>x.number===n);
      const hit=actual?.[part].includes(n);
      const status=killed ? (hit?'误杀':'已排除') : end.join('　')+(hit?' · 开出':'');
      return '<option data-status="'+status+'" data-part="'+part+'" value="'+n+'" data-paths="'+
        escapeHTML(JSON.stringify(examples))+'">'+pad(n)+'　'+examples.length+' 类'+(killed?' · 排除':'')+(hit?' · 开出':'')+'</option>';
    });
    return '<optgroup label="'+header[i]+'">'+options.join('')+'</optgroup>';
  }).join('');
  const conflicts=parts.map((k,i)=>header[i]+' '+nums(j.exclusions[k].filter(x=>paths[k][x.number].length).map(x=>x.number)));
  const selected=panel[2][3].main.find(n=>!panel[0][2].main.includes(n)&&paths.main[n].length) ||
     panel[0][1].main.slice().sort((a,b)=>paths.main[b].length-paths.main[a].length)[0];
  return '<details class="coverage-audit" data-path-audit data-game="'+game+'" data-base="'+escapeHTML(String(rec.baseIssue))+
    '" data-periods="'+escapeHTML(JSON.stringify(j.geometry.periods))+'"><summary>长周期图形与淘汰去向 · 逐号查</summary>'+
    '<p>跨度 8 至 '+j.geometry.periods.length+' 期。同类同跨度标记超过本区四分之一时忽略，每类展示最少落点的一条路径。橙点是目标位置。</p>'+
    '<p>排除号与长图重合　'+conflicts.join('，')+'</p>'+
    '<label>逐号查看 <select data-path-choice>'+controls.replace('value="'+selected+'"','value="'+selected+'" selected')+
    '</select></label><div data-path-result></div></details>';
}

// Compute the historical reference only on demand. Stop at the recorded base.
let source;
const cache=new Map();
async function historyRates(game,base,part) {
  const key=[game,base,part].join('/');
  if (cache.has(key)) return cache.get(key);
  source = source ?? fetch('./history.json',{cache:'no-cache'}).then(r=>r.json()).catch(e=>{source=null;throw e;});
  const all=(await source)[game];
  const start=all.findIndex(row=>String(row.issue)===base);
  if(start===-1)throw Error('缺少基准期');
  const rows=all.slice(start);
  const max=part==='main'?(game==='ssq'?33:35):(game==='ssq'?16:12);
  const rates=new Map();
  for(let i=0;i<60 && i+60<rows.length;i++){
    const prior=rows.slice(i+1,i+61);
    if(!consecutive(prior,60,rows[i]))continue;
    for(const g of globalShapes(prior,part,max,true).groups){
      if(g.span<8||g.marks.size>Math.floor(max/4))continue;
      const id=g.kind+'|'+g.span;
      const r=rates.get(id) || {marked:0,hits:0,draws:0};
      r.draws++;
      r.marked+=g.marks.size;
      r.hits+=rows[i][part].filter(n=>g.marks.has(n)).length;
      rates.set(id,r);
    }
  }
  cache.set(key,rates);
  return rates;
}

async function showPaths(box){
  const option=box.querySelector('select').selectedOptions[0];
  const out=box.querySelector('[data-path-result]');
  const paths=JSON.parse(option.dataset.paths);
  out.innerHTML='<p>'+option.dataset.status+'</p>';
  if(!paths.length){
    out.insertAdjacentHTML('beforeend','<p>未找到符合条件的长周期图形。</p>');
    return;
  }
  const proof={periods:JSON.parse(box.dataset.periods)};
  const items=paths.map(([kind,span,marked,points])=>{
    const el=document.createElement('div');
    el.innerHTML=figure({kind,span,marked,points},proof,Number(option.value))+'<small>正在核对历史落点…</small>';
    out.append(el);
    return el.querySelector('small');
  });
  try{
    const rates=await historyRates(box.dataset.game,box.dataset.base,option.dataset.part);
    paths.forEach(([kind,span],i)=>{
      const r=rates.get(kind+'|'+span);
      items[i].textContent=r ? '截至基准期近60期内，'+shapeNames[kind]+'同跨度有 '+r.draws+' 期符合条件，共标记 '+r.marked+' 个号码，开出 '+r.hits+' 个。' : '同跨度暂无可对照样本。';
    });
  }catch{
    for(const item of items)item.textContent='历史对照暂不可用。';
  }
}
if(typeof document!=='undefined'){
  document.addEventListener('toggle',e=>{
    if(e.target.matches('[data-path-audit]')&&e.target.open)showPaths(e.target);
  },true);
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-path-choice]'))showPaths(e.target.closest('[data-path-audit]'));
  });
}

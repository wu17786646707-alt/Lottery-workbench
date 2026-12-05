import {comparisonPanel} from './rear-track-view.js';
import {samePair} from './rear-track.js';
import {consecutive} from './chart-patterns.js';
import {GAMES,mergeDraws,escapeHTML} from './core.js';
import {patternNames} from './chart-patterns.js';
import {historicCase,rearCase} from './pattern-study.js';
import {rearNames} from './rear-methods.js';
import {mountPatterns,balls,table} from './pattern-ui.js';

const $=id=>document.getElementById(id);
const host=$('patternHost'),read=k=>host.querySelector('[data-choice="'+k+'"]').value;
const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
const hits=(pick,actual)=>pick.filter(n=>actual.includes(n)).length;
const q=new URLSearchParams(location.search);
let data,log,generation=0,display=[],allCases=[],shown=0;
const memory={ssq:new Map(),dlt:new Map()};
function filterRows(){
  const opt=$('rowFilter').value;
  display=allCases.filter(({rear})=>opt==='any'||(opt==='changed'?!samePair(rear.stages[3],rear.trial.pick):rear.trial.repeat));
  shown=0;$('studyRows').replaceChildren();
  $('filterCount').textContent='共 '+display.length+' 期符合筛选。';page();
}
function page(){
  const end=Math.min(display.length,shown+30);
  const html=display.slice(shown,end).map(({shape,rear})=>{
    const a=shape.actual, extra=a.extra;
    const details=table(['方法','当期候选','命中数'],Object.entries(rear.picks).map(([k,p])=>[rearNames[k],balls(p),hits(p,extra)]));
    const pool=rear.stages[2], covered=extra.every(n=>pool.includes(n));
    return '<details><summary>'+escapeHTML(a.issue)+' · '+escapeHTML(a.date)+'　图形中 '+shape.hits.length+' / 标 '+shape.marks.length+'　现行中 '+hits(rear.picks.official,extra)+'，走势中 '+hits(rear.trial.pick,extra)+'</summary><p>开奖 '+balls(a.main)+' ＋ '+balls(extra)+'</p><p>图形候选 '+balls(shape.marks)+'　命中 '+balls(shape.hits)+'　完整图形 '+shape.complete+' / '+shape.paths+' 条'+(shape.kind==='inverted'?'，仅中一端 '+shape.oneSide+' 条':'')+'</p><p>上期副区 '+balls(rear.trial.previous)+'　现行 '+balls(rear.stages[3])+'　走势对照 '+balls(rear.trial.pick)+'</p>'+details+'<p>复式副区 '+balls(pool)+'　'+(covered?'圈全':'未圈全')+'</p>'+table(['同池缩水','保留号码','命中数'],Object.entries(rear.inside).map(([k,p])=>[rearNames[k],balls(p),hits(p,extra)]))+'</details>';
  }).join('');
  $('studyRows').insertAdjacentHTML('beforeend',html);shown=end;$('more').hidden=shown>=display.length;
}
async function recalc(){
  const seq=++generation,game=$('studyGame').value,rows=data[game],cfg=GAMES[game];
  const {part,kind,step,gap}={part:read('part'),kind:read('kind'),step:+read('step'),gap:+read('gap')};
  const start=read('target')==='next'?0:rows.findIndex(r=>r.issue===read('target'));
  const span=$('studyWindow').value;
  const long=span==='all'||span==='2021';
  const limit=long?rows.length:Math.min(rows.length,start+Number(span));
  const raw={total:0,repeat:0};
  $('rowFilter').disabled=true;allCases=[];display=[];$('filterCount').textContent='';
  $('rowFilter').querySelector('[value="repeat"]').disabled=game!=='dlt';
  if(game!=='dlt'&&$('rowFilter').value==='repeat')$('rowFilter').value='any';
  $('studyResults').textContent='正在按期核对…';$('studyRows').replaceChildren();$('more').hidden=true;
  let n=0,skip=0,totalMarks=0,totalHits=0,paths=0,complete=0,oneSide=0,covered=0;
  const methods={},inside={},cases=[];
  for(let i=start;i<limit && (span!=='2021'||rows[i].date>='2021-01-01');i++){
    if((i-start)%45===0){await new Promise(r=>setTimeout(r,0));if(seq!==generation)return;}
    if(i+1<rows.length&&consecutive([rows[i+1]],1,rows[i])){
      raw.total++;raw.repeat+=samePair(rows[i].extra,rows[i+1].extra);
    }
    const s=historicCase(game,rows,i,{part,kind,step,gap});if(!s){skip++;continue;}
    let rear=memory[game].get(i);
    if(!rear){rear=rearCase(game,rows,i);memory[game].set(i,rear);}
    n++;totalMarks+=s.marks.length;totalHits+=s.hits.length;paths+=s.paths;complete+=s.complete;oneSide+=s.oneSide;
    const actual=s.actual.extra,allIn=actual.every(x=>rear.stages[2].includes(x));
    if(allIn)covered++;
    for(const [k,p] of Object.entries(rear.picks)){
      const m=methods[k]??=[0,0];const h=hits(p,actual);m[0]+=Number(h>0);m[1]+=Number(h===actual.length);
    }
    for(const [k,p] of Object.entries(rear.inside))inside[k]=(inside[k]??0)+Number(allIn && hits(p,actual)===actual.length);
    cases.push({shape:{...s,kind},rear});
  }
  if(seq!==generation)return;
  if(!n){$('studyResults').textContent='所选时间段缺少完整开奖历史。';return;}
  const k=cfg[part+'Count'],N=cfg[part+'Max'],full=kind==='inverted'?k*(k-1)/(N*(N-1)):k/N;
  const rearLabel=cfg.extraName;
  $('studyResults').innerHTML='<h3>'+patternNames[kind]+' · '+cfg[part+'Name']+' · '+step+' 格 · 期距 '+gap+'</h3><p>'+cases.at(-1).shape.actual.date+' 至 '+cases[0].shape.actual.date+'，共 '+n+' 期'+(skip?'，另跳过训练期不足或缺期资料 '+skip+' 期':'')+'。同一号码当期去重，每条完整路径另计。回测包括所选规则标出的全部号码。</p>'+
    '<p>标记 '+totalMarks+' 球次，命中 '+totalHits+' 球次（'+pct(totalHits,totalMarks)+'）。同数量随机每个标记命中 '+pct(k,N)+'。完整成形 '+complete+' / '+paths+' 条（'+pct(complete,paths)+'），随机情况下每条完整成形 '+pct(full,1)+'。'+(kind==='inverted'?'仅中一端 '+oneSide+' 条。':'')+'</p>'+
    '<h3>'+rearLabel+' · 全号域同注数比较</h3>'+table(['取法','至少中一枚','全部命中'],Object.entries(methods).map(([m,a])=>[rearNames[m],a[0]+' / '+n,a[1]+' / '+n]))+
    '<p>随机参照：'+(game==='ssq'?'一枚蓝球命中 1/16（6.25%）。':'两枚至少中一枚 21/66（31.82%），两枚全中 1/66（1.52%）。')+'</p>'+
    '<h3>同一个正式复式池，最后一步怎么缩</h3><p>'+ (game==='ssq'?'2蓝缩1蓝':'3码缩2码')+'。只看复式已圈全实际'+rearLabel+'的 '+covered+' 期，同池均匀抽取后仍圈全的参考概率为 '+(game==='ssq'?'1/2':'1/3')+'。</p>'+
    table(['取法','仍圈全 / 池内原本圈全','留存率'],Object.entries(inside).map(([m,v])=>[rearNames[m],v+' / '+covered,pct(v,covered)]))+
    comparisonPanel(cases,game,raw)+'<p>热号按出现次数排序，同次取小号。遗漏从基准期向前数。邻号取上期号码相邻一格，按30期频次选足。平衡法挑大小与奇偶各一的两码，按30期合计次数排序，平手先取小号组合。同池若无合格组合，取池内合计频次最高的一对。表内现行方案均按统一规则历史重算。</p><h3>逐期明细</h3>';
  allCases=cases;$('rowFilter').disabled=false;filterRows();
}
function mount(initial={}){
  const g=$('studyGame').value;
  mountPatterns(host,data[g],g,log,initial);
  if(initial.focus){
    const select=host.querySelector('[data-choice="focus"]');
    if([...select.options].some(o=>o.value===initial.focus)){select.value=initial.focus;select.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  recalc();
}
async function json(file){const r=await fetch(file,{cache:'no-cache'});if(!r.ok)throw Error('读取开奖档案失败');return r.json();}
async function start(){
  const [h,r]=await Promise.allSettled([json('./history.json'),json('./research.json')]);
  if(h.status!=='fulfilled')throw Error('未能读取开奖历史，请刷新重试。');
  log=r.status==='fulfilled'?r.value:null;
  data=Object.fromEntries(Object.keys(GAMES).map(g=>[g,mergeDraws([],h.value[g],g).rows]));
  $('studyGame').value=q.get('game')==='dlt'?'dlt':'ssq';
  $('studyGame').addEventListener('change',()=>mount());
  host.addEventListener('change',e=>{
    const k=e.target.dataset.choice;
    if(['target','part','kind','step','gap'].includes(k))recalc();
  });
  $('rowFilter').onchange=filterRows;
  if(q.get('sample')==='all')$('studyWindow').value='all';
  $('studyWindow').onchange=recalc;$('more').onclick=page;
  mount(Object.fromEntries(q)); 
}
start().catch(e=>{host.textContent=e.message;});

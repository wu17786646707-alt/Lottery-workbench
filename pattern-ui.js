import {current69,checked69} from './view69.js'
import {trackPanel,forPlan} from './rear-track-view.js';
import {GAMES,pad,escapeHTML} from './core.js';
import {issueContext} from './issue-context.js?v=18.75';
import {decide52} from './live52.js';
import {acceptedFactor} from './joint-config.js';
import {rearStudy,rearNames} from './rear-methods.js';
import {consecutive,isComplete,oneArm,patternNames} from './chart-patterns.js';
import {patternPlot} from './pattern-plot.js';

export const balls=a=>a?.length?a.map(pad).join(' '):'—';
export const table=(heads,lines)=>'<div class="pattern-table"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+lines.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const options=list=>list.map(([v,s])=>'<option value="'+escapeHTML(String(v))+'">'+escapeHTML(String(s))+'</option>').join('');
const controls=(label,key,list)=>'<label>'+label+'<select data-choice="'+key+'">'+options(list)+'</select></label>';
const effects={v:'同一期的两点向下合到中点。隔一期时，中间一行可以没有落点。',inverted:'一个顶点向下展开成左右两点。只有目标期两端同时开出，才记一次完整倒 V。',line:'沿两个已开点的方向，再走相同格数。可看连续三期或隔一期取一个点。',turn:'连续取三个时点，先向左或向右走，再折回起始号码。'};
const setup=new WeakMap();
export function mountPatterns(root,rows,game,log,initial={}){
  if(!root)return;
  let state=setup.get(root);
  if(!state){
    root.classList.add('pattern-ui');
    root.innerHTML='<div class="pattern-controls">'+controls('目标期','target',[])+controls('区域','part',[])+controls('图形','kind',Object.entries(patternNames))+controls('横向步长','step',[[1,'1 格'],[2,'2 格']])+controls('期距','gap',[[1,'逐期'],[2,'隔一期']])+controls('显示窗口','window',[[10,'10 期'],[20,'20 期'],[30,'30 期']])+controls('只看目标号码','focus',[])+'</div><div class="pattern-controls"><label><span><input type="checkbox" data-choice="lines" checked> 显示历史成形线</span></label><label><span><input type="checkbox" data-choice="zoom"> 放大横向间距</span></label></div><div data-out></div>';
    state={read:k=>root.querySelector('[data-choice="'+k+'"]'),out:root.querySelector('[data-out]')};
    setup.set(root,state);root.addEventListener('change',()=>paint(state));
  }
  const {read}=state;
  const changed=state.game!==game||state.top!==rows[0]?.issue||state.rows?.length!==rows.length;
  Object.assign(state,{game,rows,log,top:rows[0]?.issue});
  if(changed){
    read('part').innerHTML=options([['main',GAMES[game].mainName],['extra',GAMES[game].extraName]]);
    const entries=rows.slice(0,120).map(r=>[r.issue,r.issue+' 期']);
    if(initial.issue && !entries.some(e=>e[0]===initial.issue) && rows.some(r=>r.issue===initial.issue))entries.push([initial.issue,initial.issue+' 期']);
    read('target').innerHTML=options([['next','下一期'],...entries]);
    for(const [k,v] of Object.entries({target:initial.issue,part:initial.part,kind:initial.kind??'line',step:initial.step??2,gap:initial.gap})){
      if(v!=null && [...read(k).options].some(o=>o.value===String(v)))read(k).value=String(v);
    }
    state.focusKey='';state.cached=null;
  }else if(state.cached?.rows!==rows || state.cached?.log!==log){state.cached=null;}
  paint(state);
}
function paint(state){
  const {read,rows,game,log,out}=state,cfg=GAMES[game];
  const part=read('part').value,kind=read('kind').value,step=+read('step').value,gap=+read('gap').value;
  const max=cfg[part+'Max'],focusKey=game+part;
  if(state.focusKey!==focusKey){
    read('focus').innerHTML=options([[0,'全部'],...Array.from({length:max},(_,i)=>[i+1,pad(i+1)])]);
    state.focusKey=focusKey;
  }
  const target=read('target').value,index=target==='next'?-1:rows.findIndex(r=>r.issue===target);
  const actual=index>=0?rows[index]:null,past=rows.slice(index+1);
  const ctx=issueContext(game,past,actual?null:log);
  const hide68=!actual&&(!ctx.canRecommend||!ctx.record);
  if(!actual&&!ctx.canRecommend&&!ctx.publication68?.hold){out.textContent='开奖数据待同步，仍可切换到历史期复盘。';return;}
  if(!consecutive(past,(kind==='turn'||kind==='line')?2*gap:gap,actual)){out.textContent='这段历史缺少连续期次，无法画出所选路径。';return;}
  const title=String(actual?.issue??ctx.targetIssue??'下一期'),focus=+read('focus').value;
  const {html,paths,marks}=patternPlot({past,actual,title,part,max,kind,step,gap,windowSize:+read('window').value,historyLines:read('lines').checked,zoom:read('zoom').checked,focus});
  const date=actual?.date??ctx.targetDate;
  if(!state.cached||state.cached.target!==title||state.cached.hide68!==hide68){
    const rec=!actual?ctx.record:log?.records?.filter(r=>r.game===game&&r.baseIssue===past[0].issue&&r.targetDate===date&&r.joint).sort((a,b)=>(b.revision??0)-(a.revision??0))[0];
    if(!hide68&&current69(rec)&&!checked69(rec,rows,log.records)){out.textContent='本期原档无法复核，请同步后查看。';return}
    const ready=consecutive(past,30,actual);
    state.cached={target:title,rows,log,hide68,plan:hide68?null:rec?.joint??(ready&&past.length>=60?decide52(past,game,{records:log?.records}).joint:null),saved:!hide68&&Boolean(rec),rear:!hide68&&!current69(rec)&&ready?rearStudy(past,game):null};
  }
  const {plan,saved,rear}=state.cached;
  const trial=part==='extra'&&plan&&!current69({joint:plan})?(saved?forPlan(game,past,plan):rear?.trial):null;
  const rearChart=part==='extra'&&current69({joint:plan})?'<p>主复式副区 '+balls(plan.stages[2].extra)+'。三张单式从副区大底单独补位。</p>':part==='extra'?trackPanel(game,past,trial,actual,title,+read('window').value,saved):'';
  const status=actual?'已开奖复盘':'下期推演';
  const intro='<p><b>'+status+' · '+escapeHTML(title)+'</b>　基准 '+escapeHTML(past[0].issue)+'。'+effects[kind]+'</p>';
  const legend='<p>每行一期，越靠下越新。白点为开奖，绿色实线为已完成的历史图形，金色虚线延到目标期，空心圈为候选。</p>';
  const results=actual?'<p>实际 '+balls(actual[part])+'　标记命中 '+balls(marks.filter(n=>actual[part].includes(n)))+'　完整图形 '+paths.filter(p=>isComplete(p,actual[part])).length+' / '+paths.length+' 条'+(kind==='inverted'?'，仅中一端 '+paths.filter(p=>oneArm(p,actual[part])).length+' 条':'')+'</p>':'';
  const lines=paths.map(p=>'<li>'+p.points.map(([n,t])=>(t===0?title:escapeHTML(past[-t-1].issue))+' 期 '+pad(n)).join(' → ')+'</li>');
  let stage='';
  if(plan){
    const stages=plan.stages;
    const groups=[['正式排除',plan.exclusions?.[part]?.map(x=>x.number)??[]],['保留至单式',current69({joint:plan})?[...new Set(plan.review.panel.flatMap(a=>a[3][part]))]:stages[3][part]],['止于复式',stages[2][part]],['止于第二层',stages[1][part]],['止于大底',stages[0][part]]];
    const remains=new Set(marks);const destinations=[];
    for(const [label,ns] of groups){
      const used=ns.filter(n=>remains.delete(n));if(used.length)destinations.push([label,balls(used)]);
    }
    if(remains.size)destinations.push(['大底外',balls([...remains])]);
    stage='<details><summary>看标记号码的缩水去向</summary><p>'+ (saved?'按工作台公开记录':'按当前主方案规则重算')+' · '+stages.map(s=>s[part].length).join(' → ')+' 码</p>'+table(['最终去向','号码'],destinations)+'</details>';
  }
  const rearPanel=rear?'<details><summary>'+cfg.extraName+'民间取法与现行单式对照</summary><p>现行单式取自'+(saved?'该期公开记录':'当前规则重算')+'。民间方法在全号域按相同注数独立取号。</p>'+table(['取法','落点',...(actual?['命中个数']:[])],Object.entries(rear.picks).map(([k,p])=>{
    const ns=k==='official'&&plan?plan.stages[3].extra:p;
    return [rearNames[k],balls(ns),...(actual?[ns.filter(n=>actual.extra.includes(n)).length]:[])];
  }))+'</details>':'';
  const invalid=part==='extra'&&game==='ssq'&&['v','inverted'].includes(kind);
  const params=new URLSearchParams({game,part,kind,step,gap,issue:target});
  const chartScroll=out.querySelector('.pattern-scroll:not(.rear-trail)');
  const priorLeft=chartScroll?.scrollLeft??0;
  out.innerHTML=rearChart+intro+legend+html+'<p><b>目标期标记 '+marks.length+' 码</b>　'+balls(marks)+'</p>'+results+
   (invalid?'<p>双色球每期只开一枚蓝球，同一行需要两点的 V 型无法成形。单蓝可查看三期折返或斜连。</p>':'')+
   (lines.length?'<details><summary>逐条查看起点、期号和落点（'+lines.length+'）</summary><ul>'+lines.join('')+'</ul></details>':'')+stage+rearPanel+
   '<p><a href="./pattern-study.html?'+params.toString()+'#study">核对此图形和后区方法的逐期表现</a></p>';
  const rearScroll=out.querySelector('.rear-trail');
  if(rearScroll)rearScroll.scrollLeft=rearScroll.scrollWidth;
  const scroller=out.querySelector('.pattern-scroll:not(.rear-trail)');
  if(scroller){
    scroller.scrollTop=scroller.scrollHeight;
    scroller.scrollLeft=focus?Math.max(0,scroller.scrollWidth*(69+focus*23)/(84+max*23)-scroller.clientWidth/2):priorLeft;
  }
}

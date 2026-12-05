import {pad,escapeHTML} from './core.js';
import {pathsFor,isComplete,distinctMarks,consecutive,patternNames} from './chart-patterns.js';

export function patternPlot({past,actual,title,part,max,kind,step,gap,windowSize,historyLines,zoom,focus}) {
  const history=past.slice(0,windowSize).reverse(),last=history.length;
  if(!last)return {html:'尚无开奖历史。',paths:[],marks:[]};
  const paths=pathsFor(past,part,max,kind,step,gap);
  const candidate=paths.filter(p=>!focus||p.ends.includes(focus));
  const width=84+max*23,height=62+(last+1)*23;
  const x=n=>69+n*23,y=t=>39+t*23;
  const point=([n,t],base)=>[x(n),y(base+t)];
  const segments=(path,base,mode)=>{
    const pts=path.points;
    return pts.slice(1).map((v,i)=>{
      const [ax,ay]=point(pts[i],base),[bx,by]=point(v,base);
      const line=mode==='forecast'&&pts[i][1]!==0&&v[1]!==0?'known':mode;
      return '<line class="'+line+'" x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'"/>';
    }).join('');
  };
  let grid='',lines='',dots='';
  for(let n=1;n<=max;n++)grid+='<text x="'+x(n)+'" y="15" text-anchor="middle">'+pad(n)+'</text>';
  for(let i=0;i<=last;i++){
    const row=i===last?actual:history[i],draw=row?.[part]??[];
    grid+='<path class="grid" d="M70 '+y(i)+'H'+(width-4)+'"/><text x="2" y="'+(y(i)+4)+'">'+escapeHTML(String(row?.issue??title))+'</text>';
    if(row && i<last && historyLines){
      const earlier=history.slice(0,i).reverse();
      if(earlier[0]&&consecutive(earlier,1,row)){
        for(const path of pathsFor(earlier,part,max,kind,step,gap)){
          if(isComplete(path,draw)&&(!focus||path.ends.includes(focus)))lines+=segments(path,i,'formed');
        }
      }
    }
    for(const n of draw)dots+='<circle class="actual" cx="'+x(n)+'" cy="'+y(i)+'" r="3.7"><title>'+escapeHTML(String(row.issue))+' · '+pad(n)+'</title></circle>';
  }
  for(const path of candidate)lines+=segments(path,last,'forecast');
  const marks=distinctMarks(candidate);
  for(const n of marks)dots+='<circle class="endpoint" cx="'+x(n)+'" cy="'+y(last)+'" r="8"><title>目标 '+pad(n)+'</title></circle>';
  const html='<div class="pattern-scroll" tabindex="0" aria-label="可左右滑动的走势图"><svg class="pattern-svg" style="min-width:'+(zoom?width:Math.min(width,570))+'px" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+patternNames[kind]+' · '+escapeHTML(title)+'">'+grid+lines+dots+'</svg></div>';
  return {html,paths:candidate,marks};
}

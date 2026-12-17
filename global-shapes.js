import {consecutive, pathsFor, patternNames} from './chart-patterns.js';

export const shapeNames = {...patternNames, star:'星形点阵', square:'正方形', rectangle:'长方形',
  diamond:'菱形', parallel:'其他平行四边形', trapezoid:'梯形'};
const depths=[2,3,4,6,8,10,15,20,24,30];

// A is the oldest corner, AB is parallel to CD. Coordinates use one unit per
// number and one per draw. Only D is projected. Exclude zero-area figures.
export function fourthCorner(a,b,c,ratio) {
  const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1];
  const d=[c[0]+ratio*x,c[1]+ratio*y];
  if(d[1]!==0 || !Number.isInteger(d[0]) || x*v===y*u) return null;
  if(ratio!==1) return {kind:'trapezoid',d};
  const perpendicular=x*u+y*v===0, sameLength=x*x+y*y===u*u+v*v;
  const kind=perpendicular?(sameLength?'square':'rectangle'):(sameLength?'diamond':'parallel');
  return {kind,d};
}

export function globalShapes(past,part,max,extended=false) {
  const groups=new Map();
  const spans=extended ? [...depths,36,40,48,60] : depths;
  const gaps=extended ? [1,2,3,5,8,10,15,18,20,24,30,36,40,48,60] : [1,2,3,5,8,10,15];
  function mark(kind,span,n,points) {
    if(n<1||n>max) return;
    const key=kind+'|'+span;
    if(!groups.has(key))groups.set(key,{kind,span,marks:new Map()});
    const marks=groups.get(key).marks;
    if(!marks.has(n))marks.set(n,points);
  }
  for(const kind of Object.keys(patternNames))for(const gap of gaps)for(const step of (gap<=2?[1,2]:[1,2,3,4])){
    for(const p of pathsFor(past,part,max,kind,step,gap)){
      const span=Math.max(...p.points.map(([,t])=>-t));
      if(span>60 || (gap>15 && span<=30) || (span>30 && !spans.includes(span)))continue;
      for(const n of p.ends)mark(kind,span,n,p.points);
    }
  }
  if(consecutive(past,2)) for(let n=1;n<=max;n++)for(const step of [1,2]){
    const points=[[n-step,-2],[n+step,-2],[n-2*step,-1],[n+2*step,-1]];
    if(points.every(([x,t])=>past[-t-1][part].includes(x)))mark('star',2,n,[...points,[n,0]]);
  }
  for(const span of spans){
    if(!consecutive(past,span))break;
    const oldest=past[span-1][part];
    const rises=[...new Set([span/4,span/3,span/2,2*span/3,3*span/4].filter(Number.isInteger))];
    for(const rise of rises)for(const ratio of [.5,1,2]){
      const gap=rise*ratio;
      if(!Number.isInteger(gap)||gap>=span)continue;
      const middle=past[span-rise-1][part],latest=past[gap-1][part];
      for(const ax of oldest)for(const bx of middle)for(const cx of latest){
        const a=[ax,-span],b=[bx,-span+rise],c=[cx,-gap];
        const corner=fourthCorner(a,b,c,ratio);
        if(corner)mark(corner.kind,span,corner.d[0],[a,b,corner.d,c,a]);
      }
    }
  }
  const cap=Math.floor(max/4), byNumber=Array.from({length:max+1},()=>({kinds:[],examples:[]}));
  for(const group of groups.values()){
    // Long projections belong to the independent comparison, not the 30-draw bonus.
    if(group.span>30 || group.marks.size>cap)continue;
    for(const [n,points] of group.marks){
      const row=byNumber[n],index=row.kinds.indexOf(group.kind);
      const proof={kind:group.kind,span:group.span,marked:group.marks.size,points};
      if(index<0){row.kinds.push(group.kind);row.examples.push(proof);}
      else if(group.span>row.examples[index].span)row.examples[index]=proof;
    }
  }
  return {groups:[...groups.values()],byNumber};
}

export function applyShapeEvidence(facts,shapes) {
  const max=facts.length;
  return facts.map(f=>{
    const e=shapes.byNumber[f.n],units=Math.min(2,e.kinds.length*.5);
    return {...f,baseScore:f.score,score:f.score+units/(max-1),shapeUnits:units,shapeKinds:e.kinds};
  }).sort((a,b)=>b.score-a.score||a.n-b.n);
}

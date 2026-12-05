import {usablePair} from './trajectory.js';

// Relative coordinates are [number, draws from target]. Negative rows are known.
export const patternNames = {v:'V 型合拢', inverted:'倒 V 型展开', line:'等步斜连', turn:'三期折返'};
export function consecutive(past, length, target=null) {
  if(past.length<length) return false;
  for(let i=1;i<length;i++) if(!usablePair([past[i],past[i-1]],2)) return false;
  return !target || usablePair([past[0],target],2);
}
export function pathsFor(past, part, max, kind, step, gap) {
  const depth=(kind==='turn'||kind==='line')?2*gap:gap;
  if(!consecutive(past,depth)) return [];
  const near=past[gap-1][part], far=past[depth-1][part], out=[];
  for(let n=1;n<=max;n++) {
    if(kind==='v' && near.includes(n-step) && near.includes(n+step))
      out.push({points:[[n-step,-gap],[n,0],[n+step,-gap]],ends:[n]});
    if(kind==='inverted' && near.length>1 && near.includes(n) && n-step>=1 && n+step<=max)
      out.push({points:[[n-step,0],[n,-gap],[n+step,0]],ends:[n-step,n+step]});
    if(kind==='line'||kind==='turn') {
      for(const delta of [-step,step]) {
        const start=kind==='line'?n-2*delta:n, via=n-delta;
        if(far.includes(start)&&near.includes(via))
          out.push({points:[[start,-depth],[via,-gap],[n,0]],ends:[n]});
      }
    }
  }
  return out;
}
export const distinctMarks=paths=>[...new Set(paths.flatMap(p=>p.ends))].sort((a,b)=>a-b);
export const isComplete=(path,actual)=>path.ends.every(n=>actual.includes(n));
export const oneArm=(path,actual)=>path.ends.length===2 && path.ends.filter(n=>actual.includes(n)).length===1;

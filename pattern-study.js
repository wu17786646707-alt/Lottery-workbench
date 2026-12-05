import {GAMES} from './core.js';
import {pathsFor,consecutive,distinctMarks,isComplete,oneArm} from './chart-patterns.js';
import {rearStudy} from './rear-methods.js';
export function historicCase(game,rows,index,config){
  const actual=rows[index],past=rows.slice(index+1);
  if(!actual||!consecutive(past,30,actual))return null;
  const {part,kind,step,gap}=config;
  const paths=pathsFor(past,part,GAMES[game][part+'Max'],kind,step,gap);
  const marks=distinctMarks(paths),hits=marks.filter(n=>actual[part].includes(n));
  return {actual,marks,hits,paths:paths.length,oneSide:paths.filter(p=>oneArm(p,actual[part])).length,complete:paths.filter(p=>isComplete(p,actual[part])).length};
}
export function rearCase(game,rows,i){
  const actual=rows[i],past=rows.slice(i+1);
  if(!actual||!consecutive(past,30,actual))return null;
  return rearStudy(past,game);
}

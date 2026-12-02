import assert from 'node:assert/strict';
import test from 'node:test';
import {boundaryTie} from './choice-summary.js';
const ev=(n,f,t)=>[n,0,0,f,t,0];
const plan={rule:'research-v18.30-joint',evidence:[ev(3,1,1),ev(19,2,3),ev(24,2,3),ev(29,2,3),ev(31,3,3)],stages:[{main:[3,19]}],exclusions:{main:[{number:29}]}};
test('23码边界按原始加权排名识别，不含杀号',()=>{
 assert.deepEqual(boundaryTie(plan),{inside:[19],outside:[24]});
 assert.equal(boundaryTie({...plan,stages:[{main:[3]}]}),null);
 assert.equal(boundaryTie({...plan,rule:'legacy'}),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recordedFlows,stageFlow} from './stage-flow.js';
import {verifyTrace} from './selection-trace.js';
import {reasonBody} from './number-reasons.js';

const history=JSON.parse(readFileSync(new URL('./history.json',import.meta.url)));
const {records}=JSON.parse(readFileSync(new URL('./research.json',import.meta.url)));

test('Pre-draw d8cd2963 retains 04 over 12 for its original score margin',()=>{
  const rec=records.find(r=>r.id==='d8cd2963');
  const entries=recordedFlows(rec);
  const plans=verifyTrace(rec,entries,history.dlt);
  const html=reasonBody(entries[0],plans.analyst,'main',12);
  assert.match(html,/未进复式/);
  assert.match(html,/04 取得/);
  assert.match(html,/0.0412/);
  assert.match(reasonBody(entries[0],plans.analyst,'extra',5),/杀号排除/);
  const changed=structuredClone(rec);
  changed.joint.stages[1].main.pop();
  assert.equal(verifyTrace(changed,recordedFlows(changed),history.dlt),null);
  assert.equal(verifyTrace(rec,entries,[]),null);
});

test('A missing rule or conflicting source cannot generate a rationale',()=>{
  const rec=records.find(r=>r.id==='d8cd2963');
  const entries=recordedFlows(rec);
  assert.equal(verifyTrace({...rec,policy:'unknown'},entries,history.dlt),null);
  const changed=structuredClone(rec);
  changed.joint.evidence[0][5]=0;
  assert.equal(verifyTrace(changed,entries,history.dlt),null);
  assert.match(reasonBody(entries[0],null,'main',12),/无法确认具体原因/);
});

test('All number buttons and their explanations agree with each archived stage',()=>{
  for(const rec of records){
    const entries=recordedFlows(rec);
    if(!entries.length||!/^research-v18\.(23|28|30|40|43|44)-/.test(rec.policy))continue;
    const snapshot=JSON.stringify(rec);
    const plans=verifyTrace(rec,entries,history[rec.game]);
    assert.ok(plans,rec.id);
    const html=stageFlow(rec,{archive:true});
    for(const entry of entries){
      const p=plans[entry.mode];
      for(const part of ['main','extra']){
        const facts=part==='main'?p.allMain:p.allRear;
        for(const {n} of facts){
          assert.ok(html.includes('data-why="'+part+'" data-number="'+n+'"'));
          const reason=reasonBody(entry,p,part,n);
          assert.doesNotMatch(reason,/undefined|NaN|无法确认/);
          if(p.exclusions[part].some(x=>x.number===n)){
            assert.match(reason,/杀号排除/);
            continue;
          }
          for(const [i,stage] of entry.chain.entries()){
            const kept=stage[part].includes(n);
            const label=['大底','精选','复式','单式'][i];
            assert.ok(reason.includes(label+(kept?' · 入选':' · 落选')));
            if(!kept)break;
          }
        }
      }
    }
    assert.equal(JSON.stringify(rec),snapshot);
  }
});

test('An unchanged ball describes both the initial and the published group after a swap',()=>{
  const rec=records.find(r=>r.id==='c4bdbc53');
  const entries=recordedFlows(rec);
  const plan=verifyTrace(rec,entries,history.ssq).trend;
  const html=reasonBody(entries[2],plan,'main',15);
  assert.match(html,/初选组合 02 15 18 22 27 30/);
  assert.match(html,/移出排名最低的 18，换入 11/);
  assert.match(html,/归档单式　02 11 15 22 27 30 ＋ 14/);
  assert.doesNotMatch(html,/选中 02 15 18 22 27 30/);
  assert.match(reasonBody(entries[2],plan,'extra',14),/原组合 08 已被/);
});

test('Conflicting snapshots, tickets or stored graph paths suppress reconstructed explanations',()=>{
  const source=records.find(r=>r.id==='c4bdbc53');
  for(const mutate of [
    r=>r.revisionKey='unknown',
    r=>r.picks[0].main.pop(),
    r=>r.compoundPicks[1].extra.pop(),
    r=>r.stagesByMode.trend[0].main.pop(),
    r=>r.columnSourceByMode.analyst.extra.pop(),
    r=>r.joint.review.choices[0].gold.pop(),
    r=>r.joint.review.paths.main[11].pop(),
    r=>r.joint.geometry.extra[8]=null,
    r=>r.joint.review.panel[0][3].extra.pop()
  ]){
    const record=structuredClone(source);
    mutate(record);
    assert.equal(verifyTrace(record,recordedFlows(record),history.ssq),null,String(mutate));
  }
});

test('A later draw or its settlement cannot change the pre-draw reasons',()=>{
  const rec=records.find(r=>r.id==='d8cd2963');
  const entries=recordedFlows(rec);
  const rows=history.dlt.slice(history.dlt.findIndex(r=>r.issue===rec.baseIssue));
  const before=verifyTrace({...rec,actual:null},entries,rows);
  const after=verifyTrace(rec,entries,history.dlt);
  assert.ok(before&&after);
  for(const entry of entries)for(const part of ['main','extra']){
    const plan=before[entry.mode];
    for(const {n} of part==='main'?plan.allMain:plan.allRear){
      assert.equal(reasonBody(entry,plan,part,n),reasonBody(entry,after[entry.mode],part,n));
    }
  }
  const modified=structuredClone(rows);
  modified[100].main.reverse();
  assert.equal(verifyTrace(rec,entries,modified),null);
});

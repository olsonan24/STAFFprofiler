import test from 'node:test';
import assert from 'node:assert/strict';
import {installChartExamples,demoResults,profilePercentages,validateResults} from '../chart-data.js';

const empty=()=>({clients:[{id:'22',Client:'The Blennerhassett',parent:'root'}],staff:[],applicants:[],jobs:[]});
test('upgrade preserves user records and installs examples only once',()=>{
  const db=empty(),original={id:'user-owned',client:'22',CalledName:'User record'};
  db.staff.push(original);
  assert.equal(installChartExamples(db),true);
  assert.equal(db.staff.length,86);
  assert.equal(db.applicants.length,3);
  assert.equal(db.jobs.length,5);
  assert.equal(db.staff[0],original);
  db.jobs.pop();
  assert.equal(installChartExamples(db),false);
  assert.equal(db.jobs.length,4,'deleted examples must stay deleted');
  assert.equal(db.staff.length,86);
});
test('upgrade does not resurrect a removed client',()=>{
  const db=empty();db.clients=[];
  assert.equal(installChartExamples(db),false);
  assert.equal(db.jobs.length,0);
});
test('version two updates untouched examples without resurrecting deleted records',()=>{
 const db=empty();db.chartExamplesVersion=1;db.staff=[{id:'chart-staff-1',client:'22',FullName:'Demo Person 01',CalledName:'Demo Person 01',txtBirthdate:'',demo:true},{id:'owned',FullName:'Edited Person',txtBirthdate:'02-02-1990',demo:true}];
 installChartExamples(db);assert.equal(db.staff.length,2);assert.equal(db.jobs.length,0);assert.equal(db.staff[0].FullName,'Amelia Morgan');assert.equal(db.staff[1].FullName,'Edited Person');assert.equal(db.staff[1].txtBirthdate,'02-02-1990');
});
test('profile bar handles percentages, empty weights and invalid inputs',()=>{
  assert.deepEqual(profilePercentages([31,16,31,22]),[31,16,31,22]);
  assert.deepEqual(profilePercentages([0,0,0,0]),[0,0,0,0]);
  assert.equal(profilePercentages([1,1,1,1]).reduce((a,b)=>a+b,0),100);
  for(const weights of [[-1,1,1,1],[NaN,1,1,1],[Infinity,1,1,1],[1,2,3]])assert.throws(()=>profilePercentages(weights));
});
test('result contract rejects broken timelines, duplicate people and invalid scores',()=>{
  const db=empty();installChartExamples(db);
  const data=demoResults(db.jobs[2],db.staff.slice(0,15));
  assert.equal(data.illustrative,true);
  assert.equal(data.rows.length,15);
  assert.equal(data.rows[0].months.length,60);
  assert.equal(data.totals.red.length,60);
  for(const mutate of [d=>d.rows[0].months.pop(),d=>d.rows[0].score=101,d=>d.rows.push(d.rows[0]),d=>d.totals.green[0]=-1]) {
    const broken=structuredClone(data);mutate(broken);assert.throws(()=>validateResults(broken));
  }
});

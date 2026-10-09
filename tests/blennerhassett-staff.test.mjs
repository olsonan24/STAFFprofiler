import test from 'node:test';
import assert from 'node:assert/strict';
import {BLENNERHASSETT_STAFF,installBlennerhassettStaff} from '../blennerhassett-staff.js';
import {installChartExamples} from '../chart-data.js';
import {buildPersonChart,buildCompatibilityIdentity} from '../assets/chart-engine.js';
import {compareGroup,identityFor} from '../compatibility.js';
const workspace=()=>({clients:[{id:'22',Client:'The Blennerhassett'}],staff:[],applicants:[],jobs:[]});
test('supplied roster has 76 unique valid identities, no middle initials and no calculated nicknames',()=>{
  assert.equal(BLENNERHASSETT_STAFF.length,76);assert.equal(new Set(BLENNERHASSETT_STAFF.map(p=>p.id)).size,76);
  assert.equal(new Set(BLENNERHASSETT_STAFF.map(p=>p.FullName)).size,76);
  for(const p of BLENNERHASSETT_STAFF){
    assert.equal(p.CalledName,p.FullName);assert.equal(p.demo,false);assert.ok(p.FullName.split(' ').every(word=>word.length>1));
    if(p.NeedsReview)assert.throws(()=>buildPersonChart(p,2026,0),/Verify/);else assert.ok(buildPersonChart(p,2026,0).focus);
    const before=buildCompatibilityIdentity(p),after=buildCompatibilityIdentity({...p,Notes:'Nickname reference: Completely Different Name'});
    assert.deepEqual(after,before,'reference notes never affect either name calculation');
  }
  for(const name of ['Catherine Paige Stauffer','Lee Eric Rector','Richard Kyle Kessell','Shawn Earl Smith','Sherry Lynn Long','Wayne Douglas Waldeck'])assert.ok(BLENNERHASSETT_STAFF.some(p=>p.FullName===name));
  assert.equal(BLENNERHASSETT_STAFF.filter(p=>p.NeedsReview).length,0);
});
test('migration replaces 85 untouched samples, includes full roster, and clears fictional references',()=>{
  const db=workspace();installChartExamples(db);
  db.jobs[2].ReferencePersonID='chart-staff-9';
  assert.equal(installBlennerhassettStaff(db),true);assert.equal(db.staff.length,76);assert.equal(db.sampleStaffArchive.length,85);
  const j=db.jobs.find(j=>j.id==='chart-job-3');assert.equal(j.demoChart,false);assert.equal(j.StaffID,'');assert.equal(j.ReferencePersonID,undefined);
  assert.equal(j['job-selection-ids'].length,76);assert.equal(new Set(j['job-selection-ids']).size,76);
  assert.ok(j['job-selection-ids'].every(id=>db.staff.some(p=>p.id===id)));
  assert.ok(db.jobs.every(j=>!j.StaffID||db.staff.some(p=>p.id===j.StaffID)));
  assert.equal(installBlennerhassettStaff(db),false);
  const removed=db.staff.pop();assert.equal(installBlennerhassettStaff(db),false);assert.ok(!db.staff.includes(removed),'deleted real records are not resurrected');
});
test('migration preserves edited records, other clients, removed clients and existing real records',()=>{
  const db=workspace();installChartExamples(db);
  db.staff[0].FullName='An Edited Person';db.staff[1].Notes='User notes';db.staff[2].IsActive=false;
  const other={id:'other',client:'99',FullName:'Other Client'};db.staff.push(other);
  const real={...BLENNERHASSETT_STAFF[0],id:'existing-adam',Notes:'User notes'};db.staff.push(real);
  installBlennerhassettStaff(db);
  assert.equal(db.staff.length,80);assert.equal(db.staff.find(p=>p.id==='existing-adam'),real);assert.ok(db.staff.includes(other));
  assert.equal(db.staff.filter(p=>p.FullName==='Adam Dotson').length,1);assert.equal(db.sampleStaffArchive.length,82);
  const j=db.jobs.find(j=>j.id==='chart-job-3');assert.ok(j['job-selection-ids'].includes('existing-adam'));
  const missing=workspace();missing.clients=[];assert.equal(installBlennerhassettStaff(missing),false);assert.equal(missing.staff.length,0);
});
test('each real reference yields 75 independently recalculated comparisons with complete seven-position data',()=>{
  const people=BLENNERHASSETT_STAFF;
  for(const name of ['Sherry Lynn Long','Lee Eric Rector']){
    const r=people.find(p=>p.FullName===name),rows=compareGroup(r,people);
    assert.equal(rows.length,75);assert.ok(rows.every(row=>row.personId!==r.id));
    for(const row of rows){const p=people.find(p=>p.id===row.personId);if(p.NeedsReview){assert.equal(row.comparison.whole,null);assert.equal(row.comparison.called,null);}else{assert.ok(Number.isFinite(row.comparison.whole));assert.ok(Number.isFinite(row.comparison.called));}assert.equal(row.comparison.forward.grid.length,49);}
  }
  const first=compareGroup(people[0],people),second=compareGroup(people[1],people);
  assert.notDeepEqual(first.map(r=>[r.personId,r.comparison.whole,r.comparison.called]),second.map(r=>[r.personId,r.comparison.whole,r.comparison.called]));
});
test('verification refreshes cached identity and enables calculations without changing names',()=>{
  const p={...BLENNERHASSETT_STAFF[0],NeedsReview:true};
  assert.ok(Object.values(identityFor(p).positions).every(v=>v===null));
  p.NeedsReview=false;
  assert.ok(Object.values(identityFor(p).positions).every(Boolean));assert.ok(buildPersonChart(p,2026,0).focus);
});
test('follow-up spelling corrections update existing IDs without reviving deleted real staff',()=>{
  const db=workspace();installChartExamples(db);installBlennerhassettStaff(db);db.blennerhassettStaffVersion=1;
  const audrey=db.staff.find(p=>p.FullName==='Audrey Moodie'),richard=db.staff.find(p=>p.FullName==='Richard Kyle Kessell');
  audrey.FullName=audrey.CalledName='Audrey Moode';audrey.NeedsReview=true;
  richard.FullName=richard.CalledName='Richard Kyle Kessel';richard.NeedsReview=true;
  const removed=db.staff.pop();installBlennerhassettStaff(db);
  assert.equal(db.staff.length,75);assert.equal(audrey.FullName,'Audrey Moodie');assert.equal(richard.FullName,'Richard Kyle Kessell');
  assert.equal(richard.CalledName,'Richard Kyle Kessell');assert.equal(richard.NeedsReview,false);
  assert.ok(!db.staff.includes(removed));assert.ok(db.jobs[2]['job-selection'].includes('Audrey Moodie'));
});

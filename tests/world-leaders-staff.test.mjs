import test from 'node:test';
import assert from 'node:assert/strict';
import {WORLD_LEADERS_STAFF,installWorldLeaders} from '../world-leaders-staff.js';
import {buildPersonChart,buildCompatibilityIdentity} from '../assets/chart-engine.js';
import {compareGroup} from '../compatibility.js';
const fresh=()=>({clients:[{id:'22',Client:'The Blennerhassett'}],staff:[{id:'existing',client:'22',FullName:'Existing Staff'}],jobs:[]});

test('CSV import retains 88 separate source rows, dates and locations without fabricating missing locations',()=>{
  assert.equal(WORLD_LEADERS_STAFF.length,88);
  assert.equal(new Set(WORLD_LEADERS_STAFF.map(p=>p.id)).size,88);
  assert.deepEqual(WORLD_LEADERS_STAFF.map(p=>p.sourceRecordNumber),Array.from({length:88},(_,i)=>i+1));
  assert.equal(WORLD_LEADERS_STAFF.filter(p=>!p.CountryLocation).length,10);
  assert.equal(WORLD_LEADERS_STAFF.find(p=>p.sourceRecordNumber===59).CountryLocation,'Dubai, UAE');
  assert.equal(WORLD_LEADERS_STAFF.find(p=>p.sourceRecordNumber===67).txtBirthdate,'29-02-1972');
  assert.equal(WORLD_LEADERS_STAFF.find(p=>p.sourceRecordNumber===80).FullName,'Wesley Kanne');
  assert.match(WORLD_LEADERS_STAFF.find(p=>p.sourceRecordNumber===80).Notes,/Wesley J Kanne/);
  assert.equal(WORLD_LEADERS_STAFF.find(p=>p.sourceRecordNumber===7).txtBirthdate,'19-04-1939');
  assert.equal(WORLD_LEADERS_STAFF.find(p=>p.sourceRecordNumber===12).txtBirthdate,'19-07-1939');
  for(const p of WORLD_LEADERS_STAFF){assert.equal(p.CalledName,p.FullName);assert.ok(buildPersonChart(p,2026,0).focus);}
});

test('organization import is isolated, idempotent and never revives deleted records or organizations',()=>{
  const db=fresh(),oldPerson=db.staff[0];
  assert.equal(installWorldLeaders(db),true);assert.equal(db.clients.at(-1).Client,'WORLD LEADERS');assert.equal(db.staff[0],oldPerson);
  assert.equal(db.staff.filter(p=>p.client==='world-leaders').length,88);
  const job=db.jobs.find(j=>j.id==='world-leaders-chart');assert.equal(job['job-selection-ids'].length,88);assert.equal(job.StaffID,'');
  db.staff[1].FullName='User edit';db.staff.pop();db.jobs=[];db.clients=db.clients.filter(c=>c.id!=='world-leaders');
  assert.equal(installWorldLeaders(db),false);assert.equal(db.staff[1].FullName,'User edit');assert.equal(db.staff.length,88);assert.equal(db.clients.length,1);assert.equal(db.jobs.length,0);
});

test('reuse an existing WORLD LEADERS organization and preserve edited records and country metadata',()=>{
  const db=fresh();db.clients.push({id:'custom',Client:'World Leaders'});
  const existing={...WORLD_LEADERS_STAFF[0],id:'custom-person',client:'custom',CountryLocation:'User location',Notes:'User notes'};db.staff.push(existing);
  installWorldLeaders(db);assert.equal(db.clients.length,2);assert.equal(db.staff.filter(p=>p.client==='custom').length,88);
  assert.equal(db.staff.find(p=>p.id==='custom-person'),existing);assert.equal(existing.CountryLocation,'User location');assert.equal(existing.Notes,'User notes');
  assert.ok(db.jobs[0]['job-selection-ids'].includes('custom-person'));
});

test('country metadata never alters name calculations or independent compatibility scores',()=>{
  const person=WORLD_LEADERS_STAFF[0];
  assert.deepEqual(buildCompatibilityIdentity(person),buildCompatibilityIdentity({...person,CountryLocation:'Different place'}));
  const rows=compareGroup(person,WORLD_LEADERS_STAFF);
  assert.equal(rows.length,87);
  assert.ok(rows.every(row=>row.comparison.whole!==null&&row.comparison.called!==null&&row.comparison.forward.overall!==null));
});

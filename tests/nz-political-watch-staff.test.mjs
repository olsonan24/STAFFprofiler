import test from 'node:test';
import assert from 'node:assert/strict';
import {NZ_POLITICAL_WATCH_STAFF,NZ_POLITICAL_WATCH_SOURCE_ROWS,installNZPoliticalWatch} from '../nz-political-watch-staff.js';
import {buildPersonChart,buildCompatibilityIdentity} from '../assets/chart-engine.js';
import {compareGroup} from '../compatibility.js';
const fresh=()=>({clients:[{id:'22',Client:'The Blennerhassett'},{id:'28',Client:'NZ Political Watch'}],staff:[{id:'other',client:'22',FullName:'Existing Staff'}],jobs:[]});

test('77 screenshot rows become 75 unique source identities with both confirmed duplicate pairs retained in notes',()=>{
  assert.equal(NZ_POLITICAL_WATCH_STAFF.length,75);
  assert.equal(new Set(NZ_POLITICAL_WATCH_STAFF.map(p=>p.id)).size,75);
  assert.equal(NZ_POLITICAL_WATCH_STAFF.reduce((n,p)=>n+p.sourceRowCount,0),NZ_POLITICAL_WATCH_SOURCE_ROWS);
  const eagle=NZ_POLITICAL_WATCH_STAFF.filter(p=>p.FullName==='Tahere Paul Eagle');assert.equal(eagle.length,1);assert.equal(eagle[0].txtBirthdate,'10-01-1972');assert.match(eagle[0].Notes,/Rongotai/);
  const peters=NZ_POLITICAL_WATCH_STAFF.filter(p=>p.FullName.includes('Raymond Peters'));assert.equal(peters.length,1);assert.deepEqual(peters[0].SourceNameVariants,['Winston Raymond Peters','Wynston Raymond Peters']);assert.equal(peters[0].txtBirthdate,'11-04-1945');
  assert.equal(NZ_POLITICAL_WATCH_STAFF.find(p=>p.FullName==='Nigel Anthony Fell Haworth').txtBirthdate,'29-02-1968');
  assert.equal(NZ_POLITICAL_WATCH_STAFF.find(p=>p.FullName==='Thompson Lewis').txtBirthdate,'08-08-2016');
  for(const p of NZ_POLITICAL_WATCH_STAFF){assert.equal(p.CalledName,p.FullName);assert.equal(p.demo,false);assert.ok(!p.FullName.split(' ').some(word=>/^[A-Z]\.?$/.test(word)));assert.ok(buildPersonChart(p,2026,0).focus);}
});

test('import targets only NZ Political Watch and installs a ready-to-shuffle job without guessing a reference',()=>{
  const db=fresh(),other=db.staff[0];assert.equal(installNZPoliticalWatch(db),true);
  assert.equal(db.clients.length,2);assert.equal(db.staff[0],other);assert.equal(db.staff.filter(p=>p.client==='28').length,75);
  const job=db.jobs[0];assert.equal(job.client,'28');assert.equal(job.mode,'shuffle');assert.equal(job.StaffID,'');assert.equal(new Set(job['job-selection-ids']).size,75);assert.deepEqual(job['job-selection'],NZ_POLITICAL_WATCH_STAFF.map(p=>p.CalledName));
  db.staff[1].Notes='My edit';db.staff[1].CalledName='My called name';db.staff.pop();db.jobs=[];db.clients=db.clients.filter(p=>p.id!=='28');
  assert.equal(installNZPoliticalWatch(db),false);assert.equal(db.staff[1].Notes,'My edit');assert.equal(db.staff.length,75);assert.equal(db.jobs.length,0);assert.equal(db.clients.length,1);
});

test('existing people, custom client IDs, alternate spelling and notes survive a first import',()=>{
  const db=fresh();db.clients[1].id='custom';
  const existing={...NZ_POLITICAL_WATCH_STAFF[0],id:'my-person',client:'custom',CalledName:'My name',Notes:'My notes'};
  const variant={...NZ_POLITICAL_WATCH_STAFF.at(-1),id:'my-peters',client:'custom',FullName:'Wynston Raymond Peters',CalledName:'Wynston',Notes:'My historical notes'};
  db.staff.push(existing,variant);installNZPoliticalWatch(db);
  assert.equal(db.clients.length,2);assert.equal(db.staff.filter(p=>p.client==='custom').length,75);assert.equal(db.staff.find(p=>p.id==='my-person'),existing);assert.equal(db.staff.find(p=>p.id==='my-peters'),variant);
  assert.equal(existing.Notes,'My notes');assert.equal(variant.FullName,'Wynston Raymond Peters');assert.ok(db.jobs[0]['job-selection-ids'].includes('my-peters'));
  const empty={clients:[],staff:[],jobs:[]};installNZPoliticalWatch(empty);assert.equal(empty.clients[0].Client,'NZ Political Watch');assert.equal(empty.staff.length,75);
});

test('source notes cannot change chart numbers, and shuffled references recalculate all 74 directional comparisons',()=>{
  const people=NZ_POLITICAL_WATCH_STAFF;
  assert.deepEqual(buildCompatibilityIdentity(people[0]),buildCompatibilityIdentity({...people[0],Notes:'Different source notes',SourceNameVariants:['Other metadata']}));
  assert.deepEqual(buildPersonChart(people[0],2026,0),buildPersonChart({...people[0],Notes:'Changed notes'},2026,0));
  const first=compareGroup(people[0],people),next=compareGroup(people[1],people);
  for(const rows of [first,next]){assert.equal(rows.length,74);assert.ok(rows.every(row=>row.comparison.whole!==null&&row.comparison.called!==null&&row.comparison.forward.overall!==null));}
  assert.notDeepEqual(first.map(p=>[p.personId,p.comparison.whole]),next.map(p=>[p.personId,p.comparison.whole]));
});

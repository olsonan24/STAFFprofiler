import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregatePressure,monthlyPressure,buildPressureDataset,pressurePeople,shiftMonth,PRESSURE_WEIGHTS,createPressureCache} from '../pattern-pressure.js';
import {buildPersonChart,reduceWithTrail} from '../assets/chart-engine.js';
import {patternIndicator} from '../pattern-indicators.js';
import {renderPressureGraph,renderPressureDetails} from '../pressure-view.js';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const entry=(id,category)=>({personId:id,name:id,person:{},eligible:true,category,severity:PRESSURE_WEIGHTS[category],warnings:[],calculations:[]});
const mix=(red,yellow,green)=>[...Array(red).fill('red'),...Array(yellow).fill('yellow'),...Array(green).fill('green')].map((category,i)=>entry(String(i),category));
const person=(id='a')=>({id,FullName:'Alex Jordan Smith',CalledName:'Alex Smith',txtBirthdate:'29-01-1970'});
test('normalized averages cover all-green, all-red, half-red and mixed populations',()=>{
  for(const [r,y,g,expected] of [[0,0,10,0],[10,0,0,100],[5,0,5,50],[6,2,2,65],[75,15,10,78.75]])assert.equal(aggregatePressure(mix(r,y,g),{year:2027,month:7}).pressure,expected);
});
test('missing and empty data stay unavailable; several warnings contribute once',()=>{
  assert.equal(aggregatePressure([],{year:2026,month:0}).pressure,null);
  const missing={...entry('missing','green'),eligible:false,severity:null,reason:'Missing birthdate'};
  const red={...entry('red','red'),warnings:[{source:'PM'},{source:'PME'},{source:'PYE'}]};
  const result=aggregatePressure([red,red,missing],{year:2026,month:0});
  assert.equal(result.pressure,100);assert.equal(result.eligible,1);assert.equal(result.red,1);assert.equal(result.excluded.length,1);
  assert.equal(aggregatePressure([missing],{year:2026,month:0}).pressure,null);
});
test('canonical monthly fill and annual secondary bands are distinct and auditable',()=>{
  const p=person(),chart=buildPersonChart(p,2026,0),annual=chart.focus;
  for(const month of annual.months){const result=monthlyPressure(p,annual,month,chart.identity);assert.deepEqual(result.indicator,patternIndicator(annual,month,1,month.monthIndex-1));assert.equal(result.severity,Math.max(PRESSURE_WEIGHTS[result.indicator.tone],...result.warnings.map(w=>PRESSURE_WEIGHTS[w.category])));}
  const plain={...annual,ess:reduceWithTrail(2),py:reduceWithTrail(3),com:reduceWithTrail(13)};
  const m={...annual.months[0],pm:reduceWithTrail(5),pme:reduceWithTrail(6),mcom:reduceWithTrail(8)};
  assert.equal(monthlyPressure(p,plain,m,chart.identity).category,'green'); // yearly COM does not create an alert
  assert.equal(monthlyPressure(p,{...plain,ess:reduceWithTrail(38)},m,chart.identity).severity,100);
  assert.equal(monthlyPressure(p,{...plain,py:reduceWithTrail(9)},m,chart.identity).severity,65);
  assert.equal(monthlyPressure(p,plain,{...m,pm:null},chart.identity).eligible,false);
});
test('December/January and chart months agree; group and employee changes recalculate',()=>{
  const p=person(),cache=createPressureCache(),dataset=buildPressureDataset([p],2026,2027,{cache});
  assert.deepEqual(shiftMonth(2026,11,1),{year:2027,month:0});assert.deepEqual(shiftMonth(2027,0,-1),{year:2026,month:11});
  for(const year of [2026,2027]){const chart=buildPersonChart(p,year,0);for(let mi=0;mi<12;mi++)assert.deepEqual(dataset.byMonth.get(`${year}-${String(mi+1).padStart(2,'0')}`).included[0].indicator,patternIndicator(chart.focus,chart.focus.months[mi],chart.identity.month,mi));}
  const b={...person('b'),FullName:'Sarah Jones',txtBirthdate:'01-03-1980'};
  const changed=buildPressureDataset([p,b],2026,2027,{cache});assert.equal(changed.months[0].eligible,2);
  b.txtBirthdate='';assert.equal(buildPressureDataset([p,b],2026,2027,{cache}).months[0].eligible,1);
  assert.equal(buildPressureDataset([],2026,2027,{cache}).months[0].pressure,null);
  assert.equal(cache.size,0);
});
test('graph and filtered list share counts; daily is unsupported rather than repeated monthly data',()=>{
  const dataset=buildPressureDataset([person(),{...person('b'),txtBirthdate:''}],2026,2026),month=dataset.months[0];
  assert.equal(pressurePeople(month).length,month.red);
  assert.match(renderPressureGraph(dataset,'average',month.key,esc),/data-pressure-key="2026-01"/);
  assert.match(renderPressureDetails(month,{details:true},esc),new RegExp(`${month.total} severity points`));
  const daily=buildPressureDataset([person()],2026,2026,{mode:'daily'});assert.equal(daily.months.length,0);assert.match(daily.unsupported,/Monthly alerts are not daily results/);
  assert.equal(aggregatePressure([entry('a','red')],{year:2026,month:0,mode:'daily'}).pressure,null);
});

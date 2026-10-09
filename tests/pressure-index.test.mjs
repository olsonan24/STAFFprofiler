import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregatePressureMonth,buildPressureSeries,consecutiveRedMonths,personMonthlyPressure,calculateIndividualPressure} from '../pressure-index.js';
import {buildPersonChart} from '../assets/chart-engine.js';
import {patternIndicator} from '../pattern-indicators.js';

const fixture=(tone,i=0)=>({personId:String(i),name:'Person '+i,tone,score:{green:0,yellow:25,red:100}[tone]});
test('all green, all red, half red and mixed alerts use the same 0–100 average',()=>{
  assert.equal(aggregatePressureMonth(Array.from({length:10},(_,i)=>fixture('green',i))).pressure,0);
  assert.equal(aggregatePressureMonth(Array.from({length:10},(_,i)=>fixture('red',i))).pressure,100);
  assert.equal(aggregatePressureMonth([...Array.from({length:5},(_,i)=>fixture('red',i)),...Array.from({length:5},(_,i)=>fixture('green',i+5))]).pressure,50);
  const mixed=aggregatePressureMonth([...Array.from({length:6},(_,i)=>fixture('red',i)),fixture('yellow',6),fixture('yellow',7),fixture('green',8),fixture('green',9)]);
  assert.equal(mixed.pressure,65);assert.equal(mixed.redCount,6);assert.equal(mixed.redShare,60);
  assert.equal(mixed.points,650);assert.equal(mixed.eligible,10);
});
test('missing inputs have visible coverage and are never treated as green',()=>{
  const m=aggregatePressureMonth([fixture('red'),null,undefined,fixture('green')]);
  assert.equal(m.pressure,50);assert.equal(m.coverage,50);assert.equal(m.missing,2);
  assert.equal(aggregatePressureMonth([null,undefined]).pressure,null);
  assert.equal(aggregatePressureMonth([]).pressure,null);
});
test('multiple PM/PME/MCOM red triggers count as one red person',()=>{
  const m=aggregatePressureMonth([{...fixture('red'),monthlyAlerts:[{source:'PM'},{source:'PME'}]}]);
  assert.equal(m.redCount,1);assert.equal(m.points,100);
});
test('monthly index uses the exact canonical timeline fill across year boundaries',()=>{
  const p={id:'test',FullName:'Oliver Lewis',txtBirthdate:'12-12-1981'};
  const chart=buildPersonChart(p,2026,2);
  const months=[...chart.years.find(y=>y.calendarYear===2026).months.slice(6),...chart.years.find(y=>y.calendarYear===2027).months.slice(0,6)];
  const periods=months.map((m,i)=>{
    const year=i<6?2026:2027,annual=chart.years.find(y=>y.calendarYear===year),monthIndex=i<6?i+6:i-6;
    const computed=personMonthlyPressure({annual,month:m,birthMonth:12,monthIndex,personId:p.id});
    assert.equal(computed.tone,patternIndicator(annual,m,12,monthIndex).tone);
    return computed;
  });
  assert.equal(periods[0].tone,'red');
  assert.equal(periods[4].tone,'green');
  assert.equal(periods[6].year,2027);
  assert.equal(periods[8].monthlyValues.PM,'11/2');
  assert.equal(periods[8].tone,'red');
  const series=buildPressureSeries([periods],12);
  assert.equal(series[0].pressure,100/3);assert.equal(series[4].pressure,0);
});
test('consecutive red periods stop at first non-red and include December to January',()=>{
  const months=[fixture('green'),fixture('red'),fixture('red'),fixture('red'),fixture('yellow'),fixture('red')];
  assert.equal(consecutiveRedMonths(months,3),3);
  assert.equal(consecutiveRedMonths(months,5),1);
});

test('one, two and three distinct monthly warning sources produce proportional 33.3%, 66.7% and 100%',()=>{
  const a={source:'PM',active:true},b={source:'PME',active:true},c={source:'MCOM',active:true};
  const once=calculateIndividualPressure('red',[a,a,{source:'PY',active:true}]);
  assert.equal(once.activeCount,1);
  assert.equal(once.score,100/3);
  assert.deepEqual(once.activeSources,['PM']);
  const twice=calculateIndividualPressure('red',[a,b]);
  assert.equal(twice.activeCount,2);assert.equal(twice.score,200/3);
  const three=calculateIndividualPressure('red',[a,b,c]);
  assert.equal(three.activeCount,3);assert.equal(three.score,100);
  assert.equal(calculateIndividualPressure('yellow',[]).score,25);
  assert.equal(calculateIndividualPressure('green',[]).score,0);
  assert.throws(()=>calculateIndividualPressure('red',[]),/missing canonical/);
});
test('company pressure is the arithmetic average of individual monthly percentages, not red headcount × 100',()=>{
  const people=[
    {personId:'1',tone:'red',score:calculateIndividualPressure('red',[{source:'PM',active:true}]).score},
    {personId:'2',tone:'red',score:calculateIndividualPressure('red',[{source:'PM',active:true},{source:'PME',active:true}]).score},
    {personId:'3',tone:'red',score:calculateIndividualPressure('red',[{source:'PM',active:true},{source:'PME',active:true},{source:'MCOM',active:true}]).score},
    {personId:'4',tone:'yellow',score:25},
    {personId:'5',tone:'green',score:0}
  ];
  const sum=people.reduce((n,p)=>n+p.score,0);
  const avg=aggregatePressureMonth(people);
  assert.equal(avg.points,sum);
  assert.equal(avg.pressure,sum/5);
  assert.equal(avg.redCount,3);
  assert.equal(avg.redShare,60);
  assert.notEqual(avg.pressure,65,'individual percentages must not collapse all reds to 100');
});

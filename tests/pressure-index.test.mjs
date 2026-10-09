import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregatePressureMonth,buildPressureSeries,consecutiveRedMonths,personMonthlyPressure} from '../pressure-index.js';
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
  assert.equal(series[0].pressure,100);assert.equal(series[4].pressure,0);
});
test('consecutive red periods stop at first non-red and include December to January',()=>{
  const months=[fixture('green'),fixture('red'),fixture('red'),fixture('red'),fixture('yellow'),fixture('red')];
  assert.equal(consecutiveRedMonths(months,3),3);
  assert.equal(consecutiveRedMonths(months,5),1);
});

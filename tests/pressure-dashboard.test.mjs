import test from 'node:test';
import assert from 'node:assert/strict';
import {createChartWorkspace} from '../charts.js';

function setup(){
  const people=[
    {id:'staff-a',client:'test',FullName:'Oliver Lewis',CalledName:'Oliver Lewis',CountryLocation:'Australia',txtBirthdate:'12-12-1981'},
    {id:'staff-b',client:'test',FullName:'Amelia Morgan',CalledName:'Amelia Morgan',CountryLocation:'New Zealand',txtBirthdate:'01-01-1970'}
  ];
  const db={activeClient:'test',staff:people,applicants:[],account:{ShowTimelineCalculations:true}};
  const host={innerHTML:'',className:''},listeners={};
  const root={
    querySelector:selector=>selector==='[data-results-host]'?host:null,
    querySelectorAll:()=>[],
    addEventListener:(type,listener)=>{listeners[type]=listener}
  };
  globalThis.addEventListener=()=>{};
  const chart=createChartWorkspace({
    db,root,modal:()=>{},closeDialog:()=>{},go:()=>{},notify:()=>{},visible:()=>people,
    esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    canVerifyTimeline:()=>true,persist:()=>true
  });
  const job={id:'test-job',Job:'Staff Analysis',mode:'shuffle',StaffID:'staff-a','job-selection-ids':people.map(p=>p.id)};
  chart.render(job);
  const action=(chartAction,other={})=>chart.handleClick({preventDefault(){},target:{closest:()=>({dataset:{chartAction,...other}})}});
  const change=(attr,value)=>chart.handleChange({target:{value,matches:s=>s==='['+attr+']'}});
  return {host,chart,action,change};
}

test('overview includes computed pressure chart aligned inside the existing 60-month timeline',()=>{
  const {host}=setup();
  const html=host.innerHTML;
  assert.match(html,/class="company-pressure-row"/);
  assert.match(html,/Company<br>Pattern Pressure/);
  assert.match(html,/Monthly concentration of existing Lettrology alerts/);
  assert.equal((html.match(/data-chart-action="select-pressure-month"/g)||[]).length,60);
  assert.equal((html.match(/data-pressure-index="/g)||[]).length,60);
  assert.doesNotMatch(html,/class="histogram-row"|overall-compatibility-graph|Overall compatibility ·/,'the original green compatibility histogram must not be rendered');
  assert.match(html,/class="score-cell"/,'existing per-person compatibility bars remain intact');
  assert.match(html,/<thead><tr class="company-pressure-row"/,'new pressure chart remains the first graph above the timeline');
  assert.match(html,/People Under Pressure/);
});

test('month selection, graph metrics, and year navigation remain connected to the overview',()=>{
  const {host,action,change}=setup();
  action('select-pressure-month',{pressureIndex:'10'});
  assert.match(host.innerHTML,/class="pressure-focus"/,'clicking a graph bar opens the month investigation');
  assert.match(host.innerHTML,/data-chart-pressure-period/);
  action('pressure-overview');
  assert.match(host.innerHTML,/data-pressure-index="10"[^>]*aria-label=/);
  assert.match(host.innerHTML,/data-pressure-index="10"[^>]*aria-pressed="true"/);
  change('data-chart-pressure-metric','redCount');
  assert.match(host.innerHTML,/Red-alert people/);
  action('pressure-later');
  assert.match(host.innerHTML,/data-chart-action="pressure-earlier"/);
  assert.match(host.innerHTML,/data-chart-action="select-pressure-month"/);
});

test('People Under Pressure filters and month picker display individual model results',()=>{
  const {host,action,change}=setup();
  action('pressure-people');
  assert.match(host.innerHTML,/class="pressure-focus"/);
  assert.match(host.innerHTML,/data-chart-pressure-period/);
  assert.match(host.innerHTML,/data-chart-pressure-filter/);
  assert.match(host.innerHTML,/Calculation coverage/);
  change('data-chart-pressure-filter','all');
  assert.match(host.innerHTML,/Oliver Lewis/);
  assert.match(host.innerHTML,/Amelia Morgan/);
  assert.match(host.innerHTML,/data-chart-action="open-pressure-person"/);
  action('pressure-overview');
  assert.match(host.innerHTML,/class="company-pressure-row"/);
});

test('pressure columns share each year-month key with the timeline month letters',()=>{
  const {host,action}=setup();
  function keys(){
    const tags=host.innerHTML.match(/<(?:button|span)[^>]*data-month-key="[^"]+"[^>]*>/g)||[];
    const bars=tags.filter(x=>x.includes('pressure-column')).map(x=>x.match(/data-month-key="([^"]+)"/)[1]);
    const labels=tags.filter(x=>x.includes('<span')).map(x=>x.match(/data-month-key="([^"]+)"/)[1]);
    assert.equal(bars.length,60);
    assert.deepEqual(bars,labels);
  }
  keys();
  action('pressure-later');
  keys();
});

test('individual monthly pressure display shows a percentage and exact formula basis',()=>{
  const {host,action,change}=setup();
  action('select-pressure-month',{pressureIndex:'30'});
  change('data-chart-pressure-filter','all');
  assert.ok(host.innerHTML.includes('Pressure %'));
  assert.ok(host.innerHTML.includes('pressure-person-score'));
  assert.ok(host.innerHTML.includes('pressure-person-track'));
  assert.ok(host.innerHTML.includes('Red = active PM/PME/MCOM warning sources'));
  assert.ok(!host.innerHTML.includes('100/100'));
  assert.ok(host.innerHTML.includes('pressure-person-track'), 'at least one modeled percent must be rendered');
});

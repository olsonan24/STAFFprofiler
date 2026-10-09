import test from 'node:test';
import assert from 'node:assert/strict';
import {createChartWorkspace} from '../charts.js';

function setup(admin=false,stored=false){
  const people=[{id:'a',client:'test',FullName:'Alex Smith',CalledName:'Alex Smith',txtBirthdate:'29-01-1970'},{id:'b',client:'test',FullName:'Sarah Jones',CalledName:'Sarah Jones',txtBirthdate:'01-03-1980'}];
  const db={activeClient:'test',staff:people,applicants:[],account:{ShowTimelineCalculations:stored}};
  const host={innerHTML:''},tooltip={hidden:true,style:{},classList:{toggle(){}},offsetHeight:100},listeners={};
  const root={querySelector:s=>s==='#chart-tooltip'?tooltip:host,querySelectorAll:()=>[],addEventListener:(name,fn)=>listeners[name]=fn};
  globalThis.addEventListener=()=>{};globalThis.innerWidth=1200;globalThis.innerHeight=900;
  let permitted=admin,save=true,dialogs=0,saves=0;
  const charts=createChartWorkspace({db,root,modal:()=>dialogs++,closeDialog:()=>{},go:()=>{},notify:()=>{},visible:()=>people,esc:v=>String(v??'').replaceAll('"','&quot;'),canVerifyTimeline:()=>permitted,persist:()=>{saves++;return save;}});
  const job={id:'test',Job:'Test',mode:'shuffle',StaffID:'a','job-selection-ids':['a','b']};
  const target={dataset:{chartAction:'period',person:'b',year:2026,month:5,period:'June 2026',tooltip:'PYE: 15/6'},classList:{contains:()=>false},getBoundingClientRect:()=>({left:400,bottom:300})};
  const click=()=>charts.handleClick({preventDefault(){},target:{closest:()=>target}});
  const hover=()=>listeners.pointerover({target:{closest:()=>target}});
  const focus=()=>listeners.focusin({target:{closest:()=>target}});
  const toggle=checked=>charts.handleChange({target:{checked,matches:s=>s==='[data-timeline-details]'}});
  charts.render(job);
  return {db,host,tooltip,charts,job,click,hover,focus,toggle,get dialogs(){return dialogs;},get saves(){return saves;},revoke(){permitted=false;},failSave(){save=false;}};
}

test('clients cannot display timeline calculations even with a saved admin preference or synthetic events',()=>{
  const s=setup(false,true);
  assert.doesNotMatch(s.host.innerHTML,/data-timeline-details|data-chart-action="period"|data-calculations=/);
  assert.match(s.host.innerHTML,/aria-label="June \d{4}"/);
  s.hover();s.focus();s.click();s.toggle(true);
  assert.equal(s.tooltip.hidden,true);assert.equal(s.dialogs,0);assert.equal(s.saves,0);
});

test('administrator starts off; toggle restores hover, focus and click and survives shuffle and reload',()=>{
  const s=setup(true);
  assert.match(s.host.innerHTML,/data-timeline-details /);assert.doesNotMatch(s.host.innerHTML,/data-chart-action="period"/);
  s.hover();s.focus();s.click();assert.equal(s.tooltip.hidden,true);assert.equal(s.dialogs,0);
  s.toggle(true);assert.match(s.host.innerHTML,/data-timeline-details checked/);assert.match(s.host.innerHTML,/data-calculations=/);
  s.hover();assert.equal(s.tooltip.hidden,false);s.focus();assert.equal(s.tooltip.textContent,'PYE: 15/6');s.click();assert.equal(s.dialogs,1);
  s.charts.handleClick({preventDefault(){},target:{closest:()=>({dataset:{chartAction:'reshuffle',person:'b'}})}});
  assert.match(s.host.innerHTML,/data-timeline-details checked/);assert.equal(s.job.ReferencePersonID,'b');
  assert.match(setup(true,s.db.account.ShowTimelineCalculations).host.innerHTML,/data-timeline-details checked/);
  s.toggle(false);assert.equal(s.tooltip.hidden,true);assert.doesNotMatch(s.host.innerHTML,/data-chart-action="period"|data-calculations=/);
  s.click();assert.equal(s.dialogs,1);
});

test('failed preference saves roll back, and permission revocation blocks existing targets',()=>{
  const s=setup(true);s.failSave();s.toggle(true);
  assert.equal(s.db.account.ShowTimelineCalculations,false);assert.doesNotMatch(s.host.innerHTML,/data-chart-action="period"/);
  const enabled=setup(true,true);enabled.hover();enabled.revoke();enabled.hover();enabled.focus();enabled.click();
  assert.equal(enabled.tooltip.hidden,true);assert.equal(enabled.dialogs,0);
  enabled.charts.render(enabled.job);assert.doesNotMatch(enabled.host.innerHTML,/data-timeline-details|data-chart-action="period"/);
});

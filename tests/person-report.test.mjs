import test from 'node:test';
import assert from 'node:assert/strict';
import {REPORT_SECTIONS,descriptionFor,buildPersonReport,renderPersonReport,renderDescriptionLibrary} from '../person-report.js';
import {DESCRIPTION_INDEX,DESCRIPTION_TEXTS,FULL_DESCRIPTION_INDEX,FULL_DESCRIPTION_TEXTS} from '../report-descriptions.js';
import {buildCompatibilityIdentity,buildPersonChart} from '../assets/chart-engine.js';
const person={id:'p',FullName:'Alex Jordan Smith',CalledName:'Alex Smith',txtBirthdate:'29-01-1970',CountryLocation:'New Zealand'};
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

test('all 941 defined source entries remain available in the complete reference catalogue',()=>{
  const counts={'First Name Number':115,'Called Name':125,Destiny:137,'Hearts desire':114,Day:31,'Birth Force':114,Essence:114,'Personal Year':80,Combiner:111};
  assert.equal(Object.keys(FULL_DESCRIPTION_INDEX).length,9);
  for(const [category,count] of Object.entries(counts)){
    assert.equal(Object.keys(FULL_DESCRIPTION_INDEX[category]).length,count);
    assert.deepEqual(Object.keys(DESCRIPTION_INDEX[category]),Object.keys(FULL_DESCRIPTION_INDEX[category]));
    for(const index of Object.values(FULL_DESCRIPTION_INDEX[category]))assert.ok(FULL_DESCRIPTION_TEXTS[index].trim());
  }
  assert.equal(Object.values(FULL_DESCRIPTION_INDEX).reduce((sum,index)=>sum+Object.keys(index).length,0),941);
  assert.match(FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX.Destiny[1]],/Resonant Personality/);
  assert.match(FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX.Destiny[1]],/Performance Expectations/);
  assert.match(FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX.Destiny[1]],/Potential Undesirable Qualities for Reference Checks/);
  assert.ok(FULL_DESCRIPTION_TEXTS.some(text=>/prescription drugs/.test(text)),'complete reference text is retained');
});

test('exact number wins, only the real reduction trail supplies fallback, and absent text is unavailable',()=>{
  const index={Test:{2:0,11:1,38:2}},texts=['root','compound','exact'];
  assert.deepEqual(descriptionFor('Test',{raw:38,trail:[38,11,2],root:2},index,texts),{text:'exact',number:38,exact:true});
  assert.deepEqual(descriptionFor('Test',{raw:29,trail:[29,11,2],root:2},index,texts),{text:'compound',number:11,exact:false});
  assert.equal(descriptionFor('Test',{raw:100,trail:[100,1],root:1},index,texts).text,null);
  assert.equal(descriptionFor('Test',null,index,texts).text,null);
});

test('nine sections use their own canonical calculations and year changes only annual values',()=>{
  const current=buildPersonReport(person,2026),next=buildPersonReport(person,2027);
  assert.equal(current.sections.length,9);assert.equal(REPORT_SECTIONS.filter(section=>section.annual).length,3);
  const identity=buildCompatibilityIdentity(person),annual=buildPersonChart(person,2026,0).focus;
  for(const section of current.sections){
    assert.deepEqual(section.value,section.annual?annual[section.key]:identity.positions[section.key]);
    assert.ok(section.description.text);
  }
  assert.deepEqual(current.sections.slice(0,6),next.sections.slice(0,6));
  assert.notDeepEqual(current.sections.slice(6).map(section=>section.value),next.sections.slice(6).map(section=>section.value));
  assert.match(current.sections.find(section=>section.key==='whole').description.text,/Performance Expectations/);
  assert.deepEqual(REPORT_SECTIONS.map(section=>section.key),['first','called','whole','heart','day','birth','ess','py','com']);
});

test('missing and unverified fields cannot fabricate values or interpretations',()=>{
  const missing=buildPersonReport({...person,txtBirthdate:''},2026);
  assert.ok(missing.sections.find(section=>section.key==='called').description.text);
  for(const key of ['day','birth','ess','py','com'])assert.equal(missing.sections.find(section=>section.key===key).description.text,null);
  assert.ok(buildPersonReport({...person,NeedsReview:true},2026).sections.every(section=>section.description.text===null));
  assert.throws(()=>buildPersonReport(person,2026.5));
});

test('report rendering escapes identities and narrative, preserves full library text and provides year navigation',()=>{
  const report=buildPersonReport({...person,CountryLocation:'<script>bad()</script>'},2026);
  report.sections[0].description.text='<img src=x onerror=bad()>\n\nA second paragraph.';
  const html=renderPersonReport(report,esc);
  assert.doesNotMatch(html,/<script>|<img src=x/);assert.match(html,/&lt;img/);assert.match(html,/data-report-year/);
  assert.equal((html.match(/id="report-section-\d"/g)||[]).length,9);
  assert.match(html,/data-chart-action="print-report"/);
  assert.doesNotMatch(html,/data-chart-action="description-library"/,'full library is administrator-only');
  assert.match(renderPersonReport(report,esc,{canBrowseDescriptions:true}),/data-chart-action="description-library">Other insights/);
  assert.match(html,/data-chart-action="update-report-year"/);
  const library=renderDescriptionLibrary('Hearts desire',1,esc);
  assert.match(library,/Emotional Drivers/);assert.match(library,/data-description-category/);
  assert.match(renderDescriptionLibrary('unknown',999,esc),/First Name Number · 1/);
  assert.match(library,/Source reference — not a personal assessment/);
});

test('personal descriptions exclude sensitive health inferences while complete references retain source passages',()=>{
  const clinical=/\b(prescription|drugs?|alcohol(?:ism|ic)?|diagnos\w*|depress\w*|anxiety|sexual\w*|suicid\w*)\b/i;
  assert.ok(DESCRIPTION_TEXTS.every(text=>!clinical.test(text)));
  assert.ok(FULL_DESCRIPTION_TEXTS.some(text=>clinical.test(text)));
  assert.ok(DESCRIPTION_TEXTS.some(text=>/reflect their personality/.test(text)));
  assert.ok(FULL_DESCRIPTION_TEXTS.every(text=>!/reflect of their personality|\bthem self\b|\bthem selves\b/.test(text)));
});

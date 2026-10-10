import {renderAnnualMarkers,personAnnualMarkers} from './chart-markers.js';
import {buildPersonReport} from './person-report.js';
import {formatCompound} from './assets/chart-engine.js';

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const CHANNELS=[
  {source:'PM',title:'Personal Month',focus:'Monthly environment and day-to-day conditions'},
  {source:'PME',title:'Personal Month Essence',focus:'Personal response and inner experience for the month'},
  {source:'MCOM',title:'Monthly Combiner',focus:'How the monthly influences combine'}
];
// Questions are prompts for conversation, NOT claimed canonical interpretations or predictions.
const REVIEW_QUESTIONS={
  11:'Would additional demands or heightened sensitivity be useful to discuss?',
  13:'Are changes, interruptions or practical adjustments worth checking?',
  16:'Are any decisions, expectations or priorities due for reassessment?'
};
const TONES=new Set(['red','yellow','green']);
const formatPercent=value=>Number.isFinite(value)?value.toFixed(1)+'%':'Unavailable';
const paragraphs=(value,esc)=>String(value||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('');

export function buildFlaggedMonthReport(person,period,signal){
  if(!person||!period||!Number.isInteger(period.year)||!Number.isInteger(period.monthIndex)||period.monthIndex<0||period.monthIndex>11)throw new Error('Choose a valid person and calendar month.');
  if(!signal||!TONES.has(signal.tone)||signal.personId!==person.id||signal.year!==period.year||signal.month!==period.monthIndex+1)throw new Error('The selected month does not match this person’s calculated alert.');
  const channels=CHANNELS.map(({source,title,focus})=>{
    const alerts=(signal.monthlyAlerts||[]).filter(x=>x.source===source&&x.active);
    const values=signal.monthlyValues?.[source];
    return {source,title,focus,value:values||null,alerts,active:alerts.length>0,markers:[...new Set(alerts.flatMap(x=>x.markers||[]))]};
  });
  const annual=buildPersonReport(person,period.year);
  const markers=[...new Set(channels.flatMap(c=>c.markers))].sort((a,b)=>a-b);
  return {
    person,year:period.year,monthIndex:period.monthIndex,
    monthName:MONTHS[period.monthIndex],signal,channels,markers,
    questions:markers.map(n=>({marker:n,text:REVIEW_QUESTIONS[n]})).filter(x=>x.text),
    annualSections:annual.sections.filter(section=>section.annual),
    annualError:annual.annualError
  };
}

export function renderFlaggedMonthReport(report,esc){
  const {person,year,monthName,signal,channels,markers,questions,annualSections}=report;
  const name=person.CalledName||person.FullName||signal.name||'Person';
  const type=signal.tone==='red'?'Red warning':signal.tone==='yellow'?'Yellow indicator':'No monthly warning';
  const sourceCount=signal.pressure?.activeCount??channels.filter(c=>c.active).length;
  const explain=signal.tone==='red'
    ?sourceCount+' of 3 PM / PME / MCOM calculations contain 11, 13 or 16 in their compound trail.'
    :signal.tone==='yellow'?'No monthly compound red rule is active; a mirrored-digit rule produced the yellow indicator.'
    :'Neither a red compound rule nor a yellow mirrored-digit rule is active.';
  const identity=[person.FullName!==name?person.FullName:null,person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:null].filter(Boolean).map(esc).join(' · ');
  const triggerRows=channels.map(channel=>{
    const markersText=channel.markers.length?channel.markers.join(', '):'No 11 / 13 / 16 compound warning';
    return '<section class="flagged-month-channel '+(channel.active?'is-flagged':'')+'"><div class="flagged-month-channel-heading"><div><span class="flagged-month-source">'+esc(channel.source)+'</span><h4>'+esc(channel.title)+'</h4><p>'+esc(channel.focus)+'</p></div><span class="flagged-month-code">'+esc(channel.value||'Unavailable')+'</span></div><p class="flagged-month-trigger">'+esc(channel.active?'Flagged marker(s): '+markersText:markersText)+'</p></section>';
  }).join('');
  const exactReasons=(signal.reasons||[]).map(reason=>'<li>'+esc(reason)+'</li>').join('');
  const annualBlocks=annualSections.map(section=>{
    const value=section.value?formatCompound(section.value):'Unavailable';
    return '<details class="flagged-month-annual"><summary><strong>'+esc(section.intro)+'</strong> <span>'+esc(value)+'</span></summary><p class="flagged-month-annual-label">'+esc(section.title)+'</p>'+(section.description.text?paragraphs(section.description.text,esc):'<p>The source report has no verified interpretation available for this value.</p>')+'</details>';
  }).join('');
  const checkIn=questions.length?'<h3>Questions for reflection</h3><p>Optional discussion prompts inspired by the flagged numbers; these are not predictions or direct quotes from Peter’s reference descriptions.</p><ul>'+questions.map(item=>'<li><strong>'+item.marker+':</strong> '+esc(item.text)+'</li>').join('')+'</ul>':'';
  return '<article class="flagged-month-report" aria-label="'+esc(monthName+' '+year+' pattern report for '+name)+'">'
    +'<header class="flagged-month-cover"><span class="eyebrow">MONTHLY LETTROLOGY PATTERN REPORT</span><h3>'+esc(name)+'</h3><p>'+identity+'</p><div class="flagged-month-headline"><span class="pressure-pill pressure-pill-'+signal.tone+'">'+esc(type)+'</span><strong>'+formatPercent(signal.score)+'</strong><span>Monthly pattern-pressure index</span></div><p><strong>'+esc(monthName+' '+year)+'</strong> · '+esc(explain)+'</p></header>'
    +'<section class="flagged-month-section"><h3>Why this month was flagged</h3><p>The existing Lettrology engine generated the alert from these calculations. A red month means at least one PM, PME or MCOM trail contains 11, 13 or 16; this does not identify an event that will happen.</p><ul class="flagged-month-reasons">'+exactReasons+'</ul><div class="flagged-month-channels">'+triggerRows+'</div></section>'
    +'<section class="flagged-month-section"><h3>What the percentage means</h3><p>'+esc(signal.tone==='red'?sourceCount+' distinct red monthly sources ÷ 3 total monthly sources × 100 = '+formatPercent(signal.score):signal.tone==='yellow'?'The system assigns 25% to a yellow mirrored-digit indicator; this is a configurable model weight.':'No monthly warnings were triggered, resulting in 0%.')+'</p><p>This is the share or weight of flagged Lettrology indicators, not a measured level of stress, a health assessment, or a prediction of work performance.</p></section>'
    +(checkIn?'<section class="flagged-month-section">'+checkIn+'</section>':'')
    +renderAnnualMarkers(signal.annualMarkers||personAnnualMarkers(person,year),esc)
    +'<section class="flagged-month-section"><h3>Annual background from the existing report</h3><p>The yearly environment (PY) and yearly internal experience (PYE) provide context. Their descriptions come from the existing report catalogue; these are not additional monthly triggers.</p>'+annualBlocks+'</section>'
    +'<footer class="flagged-month-actions"><button type="button" class="btn btn-primary" data-chart-action="report" data-person="'+esc(person.id)+'">Open full personal report</button><button type="button" class="btn btn-outline-secondary" data-chart-action="chart" data-person="'+esc(person.id)+'">View calculated chart</button></footer>'
    +'<p class="flagged-month-disclaimer">Interpretations are symbolic discussion aids. Do not infer illness, personal distress or employment suitability from an alert alone.</p></article>';
}

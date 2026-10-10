import {buildCompatibilityIdentity,buildPersonChart,formatCompound} from './assets/chart-engine.js';
import {DESCRIPTION_INDEX,DESCRIPTION_TEXTS,FULL_DESCRIPTION_INDEX,FULL_DESCRIPTION_TEXTS} from './report-descriptions.js';
import {annualBars,patternIndicator} from './pattern-indicators.js';
import {COMPACT_DESCRIPTION_INDEX,FULL_COMPACT_DESCRIPTION_TEXTS} from './compact-report-descriptions.js';

export function renderDescriptionLibrary(category='First Name Number',number=1,esc){
  const catalogue={...FULL_DESCRIPTION_INDEX,...COMPACT_DESCRIPTION_INDEX};
  if(!Object.hasOwn(catalogue,category))category='First Name Number';
  const numbers=Object.keys(catalogue[category]).map(Number).sort((a,b)=>a-b);
  if(!numbers.includes(number))number=numbers[0];
  const text=(COMPACT_DESCRIPTION_INDEX[category]?FULL_COMPACT_DESCRIPTION_TEXTS:FULL_DESCRIPTION_TEXTS)[catalogue[category][number]];
  return `<article class="description-library"><button class="text-button report-back" data-chart-action="back-to-report">← Back to report</button><aside class="report-reference-warning"><strong>Source reference — not a personal assessment</strong><p>Complete original interpretations for general reference.</p></aside><div class="report-controls"><label>Category <select data-description-category>${Object.keys(catalogue).map(key=>`<option ${key===category?'selected':''}>${esc(key)}</option>`).join('')}</select></label><label>Number <select data-description-number data-category="${esc(category)}">${numbers.map(value=>`<option value="${value}" ${value===number?'selected':''}>${value}</option>`).join('')}</select></label></div><h3>${esc(category)} · ${number}</h3><div class="report-section">${narrative(text,esc,true)}</div></article>`;
}

export function buildReportYearExplorer(person,center){
  try{
    const calc=buildPersonChart(person,center,6);
    return {center,min:calc.identity.year,max:calc.identity.year+254,years:calc.years.map(annual=>{
      const months=annual.months.map((month,i)=>patternIndicator(annual,month,calc.identity.month,i));
      const bars=annualBars(annual);
      return {year:annual.calendarYear,months,...bars,attention:bars.topBar==='red'||bars.bottomBar==='red'||months.some(month=>month.tone==='red')};
    })};
  }catch(error){return {center,years:[],error:error.message};}
}

export function renderReportYearInsights(report,esc){
  return `<div class="report-year-panel-heading"><div><span class="eyebrow">YEAR IN PERSPECTIVE</span><h3>${report.year}</h3><p>Selected year · stays open until dismissed</p></div><button class="icon-button" data-chart-action="close-report-year" aria-label="Close year insights">×</button></div><div class="report-year-panel-reading">${report.sections.filter(section=>section.annual).map(section=>`<section class="report-year-insight"><span class="eyebrow">${esc(section.intro)}${section.value?' · '+esc(formatCompound(section.value)):''}</span><h4>${esc(section.title)}</h4>${section.description.text?narrative(section.description.text,esc):`<p class="report-unavailable">${esc(report.annualError||'No description is available for this number.')}</p>`}</section>`).join('')}</div>`;
}

export function renderReportYearExplorer(explorer,esc){
  if(!explorer.years.length)return `<p class="report-unavailable">${esc(explorer.error)}</p>`;
  const names=['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `<div class="report-year-range"><button class="text-button" data-chart-action="report-year-range" data-year="${Math.max(explorer.min,explorer.center-13)}" ${explorer.years[0].year===explorer.min?'disabled':''}>← Earlier years</button><strong>${explorer.years[0].year}–${explorer.years.at(-1).year}</strong><button class="text-button" data-chart-action="report-year-range" data-year="${Math.min(explorer.max,explorer.center+13)}" ${explorer.years.at(-1).year===explorer.max?'disabled':''}>Later years →</button></div><div class="report-year-cards">${explorer.years.map(item=>`<article class="report-period-column ${item.attention?'has-year-alert':''}"><button class="report-year-card" data-chart-action="report-explore-year" data-report-period data-year="${item.year}" aria-expanded="false" aria-controls="report-year-panel" aria-label="Explore ${item.year}${item.attention?', chart indicators to review':''}"><strong>${item.year}</strong><i class="report-year-band band-${item.topBar||'none'}"></i><i class="report-year-band band-${item.bottomBar||'none'}"></i><small>${item.attention?'Check how the year looks':'Explore the year'}</small></button><div class="report-year-months">${item.months.map((month,i)=>`<button class="report-month-button" data-report-period data-chart-action="report-explore-month" data-year="${item.year}" data-month="${i+1}" aria-label="Explore ${names[i]} ${item.year}" aria-expanded="false" aria-controls="report-year-panel"><i class="year-month tone-${month.tone} ${month.leaf?'is-leaf':''}" aria-hidden="true"></i><span aria-hidden="true">${names[i][0]}</span></button>`).join('')}</div></article>`).join('')}</div><p class="report-year-legend"><span><i class="tone-green"></i>Green</span><span><i class="tone-yellow"></i>Yellow</span><span><i class="tone-red"></i>Red</span><span>Monthly chart colors · upper band: PYE · lower band: PY (orange for 9)</span></p>`;
}

export const REPORT_SECTIONS=[
  {key:'first',category:'First Name Number',title:'Initial impression',intro:'First Name'},
  {key:'called',category:'Called Name',title:'How others see them',intro:'Called Name'},
  {key:'whole',category:'Destiny',title:'Personality & work style',intro:'Whole Name'},
  {key:'heart',category:'Hearts desire',title:'Emotional drivers',intro:'Heart’s Desire'},
  {key:'day',category:'Day',title:'Personal traits',intro:'Day of Birth'},
  {key:'birth',category:'Birth Force',title:'Skills & characteristics',intro:'Birth Force'},
  {key:'ess',category:'Essence',title:'Present attitude toward life',intro:'Personal Year Essence',annual:true},
  {key:'py',category:'Personal Year',title:'Annual trends',intro:'Personal Year',annual:true},
  {key:'com',category:'Combiner',title:'Approaching the year',intro:'Yearly Combiner',annual:true}
];

export function descriptionFor(category,value,index=DESCRIPTION_INDEX,texts=DESCRIPTION_TEXTS){
  if(!value||!Number.isInteger(value.raw))return {text:null,number:null,exact:false};
  const candidates=[...new Set([value.raw,...(value.trail||[]),value.root])];
  for(const number of candidates){
    if(!Object.hasOwn(index[category]||{},number))continue;
    const text=texts[index[category][number]];
    if(typeof text==='string'&&text.trim())return {text,number,exact:number===value.raw};
  }
  return {text:null,number:null,exact:false};
}

export function buildPersonReport(person,year=new Date().getFullYear()){
  if(!Number.isInteger(year))throw new Error('Choose a whole-number year.');
  const identity=buildCompatibilityIdentity(person);
  let annual=null,annualError='';
  try{annual=buildPersonChart(person,year,0).focus;}catch(error){annualError=error.message;}
  return {person,year,annualError,sections:REPORT_SECTIONS.map(section=>{
    const value=section.annual?annual?.[section.key]:identity.positions[section.key];
    return {...section,value,description:descriptionFor(section.category,value)};
  })};
}

const headings=new Set(['Resonant Personality','Performance Expectations','Potential Undesirable Qualities for Reference Checks','Negative indicator check','Negatives','Positives']);
function narrative(text,esc,retainTitles=false){
  return text.split(/\n\s*\n/).map(part=>{
    const trimmed=part.trim();
    if(headings.has(trimmed))return `<h4>${esc(trimmed)}</h4>`;
    // Remove only redundant section titles; retain their descriptive paragraphs.
    if(!retainTitles&&/^(How others see them|Emotional Drivers|Their Traits|Skills & Characteristics|Present attitude toward life|Annual trends,\s*index|\(Predictive indexing for the year\)|How they should approach matters this year)$/i.test(trimmed))return '';
    return `<p>${esc(trimmed)}</p>`;
  }).join('');
}

export function renderPersonReport(report,esc,{canBrowseDescriptions=false}={}){
  const {person,year,sections}=report;
  return `<article class="person-report" aria-label="Numerology report for ${esc(person.CalledName||person.FullName)}">
    <button class="text-button report-back" data-chart-action="person" data-person="${esc(person.id)}">← Back to person</button>
    <header class="report-cover"><span class="eyebrow">PEOPLE, IN PERSPECTIVE</span><h3>${esc(person.CalledName||person.FullName)}</h3><p class="report-identity">${[person.FullName!==person.CalledName?person.FullName:'',person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:''].filter(Boolean).map(esc).join(' · ')}</p><div class="report-controls"><label for="person-report-year">Report year <input id="person-report-year" data-report-year data-person="${esc(person.id)}" type="number" step="1" min="${esc(Number(person.txtBirthdate?.slice(-4))||1000)}" max="${esc((Number(person.txtBirthdate?.slice(-4))||new Date().getFullYear())+254)}" value="${year}" required></label><button class="btn btn-outline-secondary" data-chart-action="update-report-year" data-person="${esc(person.id)}">Update report</button><div class="report-cover-actions"><button class="btn btn-outline-secondary" data-chart-action="print-report">Print report</button>${canBrowseDescriptions?'<button class="btn btn-outline-secondary" data-chart-action="description-library">Other insights</button>':''}</div></div><p class="report-context">A numerology interpretation for reflection and conversation. It does not establish facts about this person’s health, abilities or circumstances.</p></header>
    <nav class="report-contents" aria-label="Report sections">${sections.map((section,i)=>`<a href="#report-section-${i}" data-chart-action="report-section" data-section="report-section-${i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(section.title)}</a>`).join('')}<a href="#report-years" data-chart-action="report-section" data-section="report-years"><span>10</span>Explore other years</a></nav>
    <div class="report-reading">${sections.map((section,i)=>`<section id="report-section-${i}" class="report-section" aria-labelledby="report-heading-${i}"><div class="report-section-heading"><span class="report-section-number">${String(i+1).padStart(2,'0')}</span><div><span class="eyebrow">${section.annual?'THIS YEAR · '+year:'PERSONAL PROFILE'}</span><h3 id="report-heading-${i}">${esc(section.title)}</h3></div></div>${section.description.text?narrative(section.description.text,esc):`<p class="report-unavailable">${section.value?'No description is available for this number.':section.annual&&report.annualError?esc(report.annualError):'Add the required name and birthdate details to read this section.'}</p>`}</section>`).join('')}</div>
    <section id="report-years" class="report-year-explorer" aria-labelledby="report-years-heading"><span class="eyebrow">THE YEARS AHEAD, AND BEHIND</span><h3 id="report-years-heading">Explore years & months</h3><p>Hover over a year or month to preview its interpretation. Click to pin it for reading, then use × to close it.</p><div data-report-year-range>${renderReportYearExplorer(buildReportYearExplorer(person,year),esc)}</div><div id="report-year-panel" class="report-year-panel" role="region" aria-label="Year or month insights" tabindex="-1" hidden></div></section>
    <footer class="report-print-footer">STAFF PROFILER · ${esc(person.CalledName||person.FullName)} · Report year ${year}</footer>
  </article>`;
}

export function renderPrintablePersonReport(report,esc){
  const {person,year,sections}=report;
  return `<div class="report-print-toolbar"><button class="text-button" data-chart-action="back-to-report">← Back to report</button><button class="btn btn-primary" data-chart-action="print-report-now">Print / Save as PDF</button></div><article class="person-report report-print-view"><header class="report-print-cover"><div class="report-print-brand">STAFF PROFILER<span>YOUR PEOPLE, IN PERSPECTIVE</span></div><p class="eyebrow">PERSON REPORT · ${year}</p><h1>${esc(person.CalledName||person.FullName)}</h1><p>${[person.FullName!==person.CalledName?person.FullName:'',person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:''].filter(Boolean).map(esc).join(' · ')}</p></header><div class="report-print-reading">${sections.map((section,i)=>`<section class="report-section"><div class="report-section-heading"><span class="report-section-number">${String(i+1).padStart(2,'0')}</span><div><span class="eyebrow">${section.annual?'YEAR '+year:'PERSONAL PROFILE'}</span><h3>${esc(section.title)}</h3></div></div>${section.description.text?narrative(section.description.text,esc):`<p class="report-unavailable">${esc(section.annual&&report.annualError?report.annualError:'This section is unavailable.')}</p>`}</section>`).join('')}</div><footer class="report-print-footer">STAFF PROFILER · ${esc(person.CalledName||person.FullName)} · ${year}<span>Numerology interpretations for reflection and conversation.</span></footer></article>`;
}

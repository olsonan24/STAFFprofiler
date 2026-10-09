import {buildCompatibilityIdentity,buildPersonChart,formatCompound} from './assets/chart-engine.js';
import {DESCRIPTION_INDEX,DESCRIPTION_TEXTS,FULL_DESCRIPTION_INDEX,FULL_DESCRIPTION_TEXTS} from './report-descriptions.js';

export function renderDescriptionLibrary(category='First Name Number',number=1,esc){
  if(!Object.hasOwn(FULL_DESCRIPTION_INDEX,category))category='First Name Number';
  const numbers=Object.keys(FULL_DESCRIPTION_INDEX[category]).map(Number).sort((a,b)=>a-b);
  if(!numbers.includes(number))number=numbers[0];
  const text=FULL_DESCRIPTION_TEXTS[FULL_DESCRIPTION_INDEX[category][number]];
  return `<article class="description-library"><aside class="report-reference-warning"><strong>Source reference — not a personal assessment</strong><p>These are the complete source interpretations, including passages about health and other sensitive topics. They are provided for reference, independently of any selected person. Numerology cannot establish someone’s health, sexuality or real-life circumstances; a warning does not make those inferences reliable.</p></aside><div class="report-controls"><label>Category <select data-description-category>${Object.keys(FULL_DESCRIPTION_INDEX).map(key=>`<option ${key===category?'selected':''}>${esc(key)}</option>`).join('')}</select></label><label>Number <select data-description-number data-category="${esc(category)}">${numbers.map(value=>`<option value="${value}" ${value===number?'selected':''}>${value}</option>`).join('')}</select></label></div><h3>${esc(category)} · ${number}</h3><div class="report-section">${narrative(text,esc,true)}</div></article>`;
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
    <header class="report-cover"><span class="eyebrow">PEOPLE, IN PERSPECTIVE</span><h3>${esc(person.CalledName||person.FullName)}</h3><p class="report-identity">${[person.FullName!==person.CalledName?person.FullName:'',person.CountryLocation,person.txtBirthdate?'Born '+person.txtBirthdate:''].filter(Boolean).map(esc).join(' · ')}</p><div class="report-controls"><label for="person-report-year">Report year <input id="person-report-year" data-report-year data-person="${esc(person.id)}" type="number" step="1" min="${esc(Number(person.txtBirthdate?.slice(-4))||1000)}" max="${esc((Number(person.txtBirthdate?.slice(-4))||new Date().getFullYear())+254)}" value="${year}" required></label><button class="btn btn-outline-secondary" data-chart-action="update-report-year" data-person="${esc(person.id)}">Update report</button><div class="report-cover-actions"><button class="btn btn-outline-secondary" data-chart-action="print-report">Print report</button>${canBrowseDescriptions?'<button class="btn btn-outline-secondary" data-chart-action="description-library">Other insights</button>':''}</div></div><p class="report-context">A numerology interpretation for reflection and conversation. It does not establish facts about this person’s health, abilities or circumstances.</p></header>
    <nav class="report-contents" aria-label="Report sections">${sections.map((section,i)=>`<a href="#report-section-${i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(section.title)}</a>`).join('')}</nav>
    <div class="report-reading">${sections.map((section,i)=>`<section id="report-section-${i}" class="report-section" aria-labelledby="report-heading-${i}"><div class="report-section-heading"><span class="report-section-number">${String(i+1).padStart(2,'0')}</span><div><span class="eyebrow">${section.annual?'THIS YEAR · '+year:'PERSONAL PROFILE'}</span><h3 id="report-heading-${i}">${esc(section.title)}</h3></div></div>${section.description.text?narrative(section.description.text,esc):`<p class="report-unavailable">${section.value?'No description is available for this number.':section.annual&&report.annualError?esc(report.annualError):'Add the required name and birthdate details to read this section.'}</p>`}</section>`).join('')}</div>
    <details class="report-source-details"><summary>Description sources</summary><p>Descriptions from Peter Vaughan’s Staff Profiler catalogue. Spelling and grammar have been corrected. Unsupported health and sexuality inferences are excluded from personal reports.</p><dl>${sections.map(section=>`<dt>${esc(section.title)}</dt><dd>${esc(section.intro)} · ${section.value?esc(formatCompound(section.value)):'Unavailable'}${section.description.text?` · description ${section.description.number}${section.description.exact?'':' (reduced number)'}`:''}</dd>`).join('')}</dl></details>
  </article>`;
}

import {buildPersonChart} from './assets/chart-engine.js';
import {descriptionFor} from './person-report.js';
import {COMPACT_DESCRIPTION_INDEX,COMPACT_DESCRIPTION_TEXTS} from './compact-report-descriptions.js';

export const PERIOD_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const annualSections=[
  ['ess','Stack - Mini Ess','How they are feeling this year'],
  ['com','Stack - Mini Com','How they should approach their work for best results'],
  ['py','Stack - Mini PY','Circumstances they have to deal with']
];
const monthlySections=[
  ['pme','Scanner - Personal Month Essence','Predictive Drivers'],
  ['mcom','Personal Month Combiner','How they should approach their work for best results'],
  ['pm','Scanner - Personal Month','Monthly Projections']
];

export function buildReportPeriod(person,year,month=null){
  if(month!==null&&(!Number.isInteger(month)||month<1||month>12))throw new Error('Choose a month from January to December.');
  const title=month===null?`For the Year ${year}`:`For ${PERIOD_MONTHS[month-1]} ${year}`;
  let values,error='';
  try{const annual=buildPersonChart(person,year,0).focus;values=month===null?annual:annual.months[month-1];}catch(e){error=e.message;}
  return {year,month,title,error,sections:(month===null?annualSections:monthlySections).map(([key,category,title])=>({
    key,category,title,value:values?.[key],description:descriptionFor(category,values?.[key],COMPACT_DESCRIPTION_INDEX,COMPACT_DESCRIPTION_TEXTS)
  }))};
}

// Retain every body paragraph. Catalogue headings are displayed once as section titles.
function bodyText(text){
  const parts=text.trim().split(/\n\s*\n/);
  if(/^(How they are feeling this year|Present Disposition|Performance Indicator|Approach for best Results|Annual Overview|Workplace conditions|Circumstances they have to deal with|Predictive Drivers|How they should approach their work for best results|Monthly Projections|Monthly conditions|What to expect this month)$/i.test(parts[0].trim()))parts.shift();
  return parts;
}
export function renderReportPeriod(period,esc,pinned=false){
  return `<div class="report-year-panel-heading"><div><span class="eyebrow">${period.month===null?'YEAR':'MONTH'} IN PERSPECTIVE</span><h3>${esc(period.title)}</h3><p>${pinned?'Pinned · close with ×':'Preview · click the tile to read the full descriptions'}</p></div><button class="icon-button" data-chart-action="close-report-year" aria-label="Close period insights">×</button></div><div class="report-year-panel-reading">${period.sections.map(section=>`<section class="report-year-insight"><h4>${esc(section.title)}</h4>${section.description.text?bodyText(section.description.text).map(part=>`<p>${esc(part.trim())}</p>`).join(''):`<p class="report-unavailable">${esc(period.error||'No description is available for this number.')}</p>`}</section>`).join('')}</div>`;
}

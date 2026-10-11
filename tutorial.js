import {icon} from './icons.js';
import {DASHBOARD_LESSONS,REPORT_LESSONS,WORKSPACE_LESSONS} from './tutorial-content.js';

// Help and the guided tour share these explanations.
export const RESULTS_GUIDE=[
 ['.pressure-views','Overview and People Under Pressure','Overview shows the company graph and everyone’s timeline. People Under Pressure investigates the selected month: individual percentages, colour runs, annual bars, letters, and reports. Green people can be reviewed there too.'],
 ['.results-summary','Reference person and comparison population','The reference is the supervisor or person whose perspective is used for compatibility. A staff shuffle compares the selected employees with that person and excludes the reference from the comparison list. Without a reference, compatibility is unavailable. The summary shows the included population.'],
 ['[data-chart-sort]','Full Name ranking and the two green bars','Full Name · Best to Least ranks a staff shuffle by Full Name compatibility, highest first. Name gives an alphabetical view. Full Name and Called Name retain separate bars; Called Name does not break Full Name ties. Applicant placements retain their additional sorting options.'],
 ['[data-list-search]','Find a person','Search the displayed job results without editing records or changing scores. The company average still uses the complete comparison population, rather than just the names visible after searching.'],
 ['.company-pressure-row','Understand the company pressure average','The graph averages eligible monthly indices. Red contributes the share of PM, PME, and MCOM channels flagged: one of three is 33.3%, two is 66.7%, and three is 100%. Amber contributes 25%; Green contributes 0%. Missing calculations are excluded. This chart index does not measure stress or productivity.'],
 ['[data-chart-pressure-metric]','Choose the graph measure','Average pressure % retains the original company index. Monthly colour shares displays the checkbox colours. Red share % measures the percentage of eligible people with a red month; Red count shows their headcount. Colour shares differ from the weighted pressure average.'],
 ['.pressure-color-controls','Red, Amber, and Green checkboxes','Tick one colour or several for their monthly graph shares. The selected month shows counts and percentages; bar tooltips give each month’s breakdown. All monthly cells count, including those before a birthday. Hidden colours stay in the denominator. These checkboxes control the graph, while Monthly colour filters people.'],
 ['[data-chart-review-period]','Choose the review month','Review month sets the month used by people filters and highlights its timeline cells. Annual bars and letters use that month’s year. Clicking a graph bar selects its month and opens People Under Pressure. Charts and reports opened from results follow the review year.'],
 ['[data-chart-review-color]','Filter people by monthly colour','Monthly colour finds Red-only, Amber-only, Green-only, or combined Red + Amber people for the selected month. All colours removes this restriction. It filters people without recolouring charts or recalculating the company average.'],
 ['[data-chart-review-annual]','Filter annual PYE and PY bars','Annual bars checks exact 11, 13, or 16 stages in the PYE top bar and PY bottom bar. Choose either, both, any, or no such bars. Annual bars are separate from monthly colours. The orange PY 9 bar is context and does not qualify as an annual 11/13/16 bar.'],
 ['[data-chart-review-letters]','Find A/J/S by name position','A/J/S letters checks the displayed active letter rows for the review year. Filter first name, surname, both ends, A+S, repeated ends, middle-only, any markers, or none. Each middle name stays separate. Letter markers are symbolic; they do not establish performance or plans to leave.'],
 ['[data-chart-review-display]','Highlight matches or show only matches','Highlight matches keeps all timelines and fades non-matches. Only matching people hides the others. Monthly colour, Annual bars, and A/J/S letters work together: each active restriction must match. Hidden people stay in the company average.'],
 ['[data-chart-review-emphasis]','Emphasize paired name-end markers','Marker emphasis gives paired first-name and surname A/J/S a stronger visual accent, including A+A, J+J, S+S, A+S, and other pairs. This visual emphasis does not add pressure or compatibility weights or measure personal intensity.'],
 ['[data-chart-review-group]','Group people','Group by Monthly colour, Annual bars, or A/J/S position. Compatibility order stays intact within each group. Keep compatibility order restores the original ranking. Grouping changes the view, not calculations or records.'],
 ['.pressure-period-picker','Explore earlier and later years','The five-year arrows move the timeline backward or forward. Select a Review month in the new range. Annual bars and letters can differ from the current year. Colour runs reaching the range edge are labelled as limited to that visible range.'],
 ['[aria-label="Timeline mode"]','Monthly versus Daily','Use Monthly for company pressure, colour shares, and people filters. Daily currently repeats parent-month indicators without independent daily calculations. The company investigation is therefore disabled in Daily rather than presenting those copies as daily results.'],
 ['.chart-legend','Read colours, annual bars, leaves, and profiles','Red monthly cells have an 11, 13, or 16 stage in PM, PME, or MCOM. Amber shows mirrored digits; Green shows other months. Annual bars have separate rules. Leaf shapes run from the birthday month through December, but every monthly fill counts. The four-part profile shows full-birth-name letter composition separately from compatibility.'],
 ['.timeline-verification','Show calculation details when permitted','Administrators can enable Show calculation details for month values on hover, keyboard focus, or click. Popups start off. The control changes detail visibility, not scores or colours. If it is absent, detailed verification is unavailable for the current access.'],
 ['.pressure-focus','Investigate the selected month','People Under Pressure has a month picker, Severity colour filter, and Find person search. Pressure % is the existing individual model index. Annual bars and A/J/S columns provide separate context. The summary retains the complete population even when the list is filtered.','people'],
 ['.pressure-people-table','Read a colour run’s duration','Colour run includes consecutive same-colour months on both sides of the selected month, their dates, total months, and months through the selection. A colour change or unavailable calculation ends it. Future chart months may be included. It describes chart colours, not a confirmed period of personal difficulty or productivity decline.','people'],
 ['.pressure-table-wrap','Open a monthly report','Select a person’s name or Read report for their selected-month channels, percentage, annual markers, and available descriptions. Open full personal report continues to their main report; View calculated chart opens the chart. Navigation follows the review year.','people'],
 ['.timeline-person','Personal charts, reports, and shuffling','Select a name for View their chart, View their report, Edit their details, and—in a staff shuffle—Shuffle to this person. Charts explore years, months, and ages. Report tiles offer brief hover previews; click to pin the full year or month reading. Back returns to the person menu. Print report opens a printable view; permitted users can open Other Insights for complete reference descriptions.'],
 ['.company-report-launch','Company Report and printing','Company Report opens the existing job and selected-month summary, with trends, coverage, and reporting breakdown. Print / Save as PDF prints that company report. Person-report printing is separate. Missing records remain identified rather than treated as Green.']
].map(([target,title,text,view],index)=>({target,title,text,view,sections:DASHBOARD_LESSONS[index]})).concat(REPORT_LESSONS);
const INTRO=[
 ['/', '.page-heading','Welcome to your workspace','Use Next and Back to learn in order, or Jump to topic for a specific control. Replay the tour from Help or the sidebar. People & patterns has its own Explain this section button.'],
 ['/', '.client-switcher','Start with the right client','Staff, applicants, and jobs belong to the selected organisation. The tour returns to the client and page where it started.'],
 ['/clients','.current-client','Clients and connected records','Client totals link to Staff, Applicants, and Jobs. Open an organisation to review its own records. Return to primary opens the primary workspace.'],
 ['/staff','.people-surface','Staff records and current-year badges','Search people, select a name for chart and report options, or use the pencil to edit. Personal calculations need full birth name and birthdate. A/J/S badges identify current-year name-row markers. Called Name controls the displayed name.'],
 ['/applicants','.page-heading','Applicants','Applicants use the same details, charts, reports, and current-year marker badges as staff, in a separate list. Add them before creating an applicant placement.'],
 ['/jobs','.job-guidance','Create a job and select people','Applicant placement compares applicants with a supervisor; Staff shuffle compares existing staff. Create a job, choose its reference, select people in the selection tab, and save. Open the job for People & patterns.']
].map(([path,target,title,text])=>({path,target,title,text}));
const OUTRO=[
 {path:'/users',target:'.page-heading',title:'Users and My account',text:'Users manages access and permissions. My account contains personal account details. Access determines whether detailed calculations and the reference description library are available.'},
 {path:'/',target:'.tour-card',title:'Continue learning from Help',text:'Help contains the same dashboard explanations as this guide. Replay the workspace tour from the sidebar or Explain this section on job results. This demo stores records in the current browser without cloud sync.'}
];
export const WORKSPACE_GUIDE=[...INTRO,...OUTRO].map((step,index)=>({...step,sections:WORKSPACE_LESSONS[index]}));
export function tutorialSteps(resultsPath,resultsOnly=false){
 const results=resultsPath?RESULTS_GUIDE.map(step=>({...step,path:resultsPath})):[];
 return resultsOnly?results:[...WORKSPACE_GUIDE.slice(0,INTRO.length),...results,...WORKSPACE_GUIDE.slice(INTRO.length)];
}
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderGuideLesson(step){
 return `<p class="guide-introduction">${esc(step.text)}</p>${(step.sections||[]).map(section=>`<section class="guide-lesson-section"><h3>${esc(section.heading)}</h3>${(section.paragraphs||[]).map(text=>`<p>${esc(text)}</p>`).join('')}${section.items?`<ul>${section.items.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>`:''}</section>`).join('')}`;
}
export function createTutorial({db,go,persist,closeDialog}){
 const host=document.querySelector('#tutorial');
 let index=-1,steps=[],returnPath='/',returnClient='root',focusReturn=null,resultsPath=null,resultsClient=null,resultsOnly=false,returnView=null;
 function position(){
  if(index<0)return;
  const target=document.querySelector(steps[index].target),ring=host.querySelector('.tour-spotlight');
  if(!ring)return;ring.hidden=!target;if(!target)return;
  const r=target.getBoundingClientRect(),left=Math.max(4,r.left-5),top=Math.max(4,r.top-5);
  const width=Math.max(0,Math.min(innerWidth-4,r.right+5)-left),height=Math.max(0,Math.min(innerHeight-4,r.bottom+5)-top);
  ring.hidden=!width||!height;ring.style.cssText=`top:${top}px;left:${left}px;width:${width}px;height:${height}px;`;
 }
 function show(){
  if(index<0)return;const step=steps[index],desiredClient=step.path===resultsPath?resultsClient:returnClient;
  if(location.pathname!==step.path||db.activeClient!==desiredClient){db.activeClient=desiredClient;go(step.path);}
  if(step.path===resultsPath){
   const monthly=document.querySelector('[data-chart-action="monthly"]');if(monthly?.getAttribute('aria-pressed')==='false')monthly.click();
   const view=step.view==='people'?'pressure-people':'pressure-overview',button=document.querySelector(`[data-chart-action="${view}"]`);
   if(button?.getAttribute('aria-pressed')==='false')button.click();
  }
  host.innerHTML=`<div class="tour-spotlight" aria-hidden="true"></div><section class="tour-popover" role="dialog" aria-modal="false" aria-labelledby="tour-title"><div class="tour-top"><span class="eyebrow">${resultsOnly?'PEOPLE &amp; PATTERNS GUIDE':'WORKSPACE TOUR'} / ${String(index+1).padStart(2,'0')}</span><button class="icon-button" data-tour-action="exit" aria-label="Exit tutorial">${icon('close')}</button></div><label class="tour-topic-label">Jump to topic<select data-tour-topic aria-label="Jump to tutorial topic">${steps.map((value,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1}. ${esc(value.title)}</option>`).join('')}</select></label><div class="tour-progress" aria-label="Step ${index+1} of ${steps.length}">${steps.map((_,i)=>`<i class="${i<=index?'filled':''}"></i>`).join('')}</div><h2 id="tour-title">${esc(step.title)}</h2><div class="tour-reading" role="region" tabindex="0" aria-label="Detailed explanation for ${esc(step.title)}">${renderGuideLesson(step)}</div><div class="tour-controls"><button class="text-button" data-tour-action="previous" ${index===0?'disabled':''}>Back</button><span>${index+1} / ${steps.length}</span><button class="btn btn-primary" data-tour-action="next">${index===steps.length-1?'Finish tour':'Next'}${icon(index===steps.length-1?'check':'arrow')}</button></div>${resultsOnly?'<button class="text-button tour-workspace-link" data-tour-action="workspace">Open the full workspace tour</button>':''}</section>`;
  document.querySelector(step.target)?.scrollIntoView?.({block:'center',inline:'nearest',behavior:'instant'});position();host.querySelector('[data-tour-action="next"]').focus();
 }
 function exit(completed=false){
  if(index<0)return;index=-1;host.innerHTML='';db.activeClient=returnClient;persist();go(returnPath);
  if(returnView){for(const action of [returnView.people?'pressure-people':'pressure-overview',returnView.daily?'daily':'monthly']){const button=document.querySelector(`[data-chart-action="${action}"]`);if(button?.getAttribute('aria-pressed')==='false')button.click();}}
  if(completed){try{localStorage.setItem('staffprofiler.tourComplete','true');}catch{}}
  if(focusReturn?.isConnected)focusReturn.focus();else document.querySelector(returnPath.endsWith('/results')?'[data-chart-action="results-tutorial"]':'.tour-card')?.focus();
 }
 function start(scope='auto'){
  if(index>=0)return;focusReturn=document.activeElement;returnClient=db.activeClient;returnPath=location.pathname;returnView=returnPath.endsWith('/results')?{people:document.querySelector('[data-chart-action="pressure-people"]')?.getAttribute('aria-pressed')==='true',daily:document.querySelector('[data-chart-action="daily"]')?.getAttribute('aria-pressed')==='true'}:null;closeDialog();
  const currentJob=db.jobs?.find(job=>`/jobs/${job.id}/results`===returnPath&&job.client===returnClient);
  const job=currentJob||db.jobs?.find(job=>job.client===returnClient)||db.jobs?.find(job=>db.clients?.some(client=>client.id===job.client)||job.client==='root');
  resultsPath=job?`/jobs/${job.id}/results`:null;resultsClient=job?.client??returnClient;
  resultsOnly=Boolean(resultsPath&&(scope==='results'||scope==='auto'&&currentJob));steps=tutorialSteps(resultsPath,resultsOnly);index=0;show();
 }
 host.addEventListener('click',event=>{
  const action=event.target.closest('[data-tour-action]')?.dataset.tourAction;
  if(action==='exit')exit();if(action==='previous'&&index>0){index--;show();}
  if(action==='next'&&index>=0){if(index===steps.length-1)exit(true);else{index++;show();}}
  if(action==='workspace'&&index>=0){resultsOnly=false;steps=tutorialSteps(resultsPath);index=0;show();}
 });
 host.addEventListener('change',event=>{if(index>=0&&event.target.matches('[data-tour-topic]')){const next=Number(event.target.value);if(Number.isInteger(next)&&steps[next]){index=next;show();}}});
 document.addEventListener('keydown',event=>{if(index>=0&&event.key==='Escape'){event.preventDefault();exit();}});
 addEventListener('resize',position);addEventListener('scroll',position,true);
 return {start,exit,active:()=>index>=0};
}

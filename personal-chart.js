import {buildPersonReport,renderPersonReport,renderDescriptionLibrary,buildReportYearExplorer,renderReportYearExplorer,renderReportYearInsights,renderPrintablePersonReport} from './person-report.js';
import {renderTimelineSheet} from './timeline-sheet.js';
import {PMEI_PLANES} from './pmei.js';
import {buildPersonChart,buildTimelineChart,formatCompound} from './assets/chart-engine.js';
import {icon} from './icons.js';
export const categories=['Physical','Mental','Emotional','Intuitive'];
export function composition(pmei){
  const details=PMEI_PLANES.map((plane,i)=>`${categories[i]}: ${pmei[plane].count} ${pmei[plane].count===1?'letter':'letters'} · ${pmei[plane].percentage.toFixed(1)}%`);
  const summary=pmei.totalLetters?details.join(', '):'PMEI unavailable: add a full birth name with A–Z letters.';
  return `<div class="profile-bar" role="img" aria-label="${summary}" title="${summary}">${PMEI_PLANES.map((plane,i)=>`<span class="profile-segment segment-${i}" style="width:${pmei[plane].percentage}%" title="${details[i]}" data-tooltip="${details[i]}"></span>`).join('')}</div>`;
}
export function createPersonalCharts({personFor,dialog,esc,canBrowseDescriptions=()=>false}) {
  let selectedPerson=null,focusYear=new Date().getFullYear(),selectedMonth=new Date().getMonth()+1,fitSheet=true,chartZoom=100,resizeObserver;
  let reportPerson=null,reportYear=null,explorerCenter=null,openYear=null,reportReturn=null;
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const sheet=calc=>renderTimelineSheet(calc,{personId:selectedPerson,selectedMonth});
  function details(calc){
    const annual=calc.focus,month=calc.monthly[1].months[selectedMonth-1];
    const values=rows=>rows.map(([label,value])=>`<dt>${label}</dt><dd>${esc(formatCompound(value))}</dd>`).join('');
    return `<details><summary>Chart values · ${focusYear} / ${months[selectedMonth-1]}</summary><dl>${values([['PYE',annual.ess],['COM',annual.com],['PY',annual.py],['CY',annual.cy],['PME',month.pme],['MCOM',month.mcom],['PM',month.pm]])}</dl><p>Chart rows show the source’s reduced digits. Hover a digit to see its value. PYE is the annual essence. CM means calendar month; MCOM is the monthly combiner. Letter rows retain the LFS student chart’s name cycles; annual and monthly values retain the LFS engine’s calendar convention.</p></details>`;
  }
  function fit(){
    const viewport=document.querySelector('#personal-chart-viewport'),paper=viewport?.querySelector('.timeline-report-sheet');if(!paper)return;
    const scale=fitSheet?Math.min(1,Math.max(100,viewport.clientWidth-24)/794,Math.max(240,innerHeight-260)/1048):1;
    paper.style.zoom=scale*chartZoom/100;
    const button=document.querySelector('[data-chart-action="fit-sheet"]');if(button){button.textContent=fitSheet?'Enlarge for reading':'Fit complete sheet';button.setAttribute('aria-pressed',String(fitSheet));}
  }
  function refresh(calc){
    focusYear=calc.focus.calendarYear;
    document.querySelector('#chart-year').value=focusYear;
    document.querySelector('#chart-age').value=calc.focusAge;
    document.querySelector('#chart-month').value=selectedMonth;
    document.querySelector('#chart-position').textContent=`${focusYear} · Age ${calc.focusAge}`;
    document.querySelector('#personal-chart-viewport').innerHTML=sheet(calc);
    document.querySelector('#personal-chart-details').innerHTML=details(calc);
    document.querySelector('[data-chart-action="previous-year"]').disabled=focusYear<=calc.identity.year;
    document.querySelector('[data-chart-action="next-year"]').disabled=focusYear>=calc.identity.year+254;
    fit();
  }
  function show(id,year=new Date().getFullYear()) {
    selectedPerson=id;const p=personFor(id);if(!p)return;let calc;
    try{calc=buildTimelineChart(p,year)}catch(e){dialog('Complete this person’s details',`<p>${esc(e.message)}</p><button class="btn btn-primary" data-chart-action="edit" data-person="${esc(id)}">${icon('edit')}Edit details</button>`);return;}
    focusYear=year;const {identity,pmei}=calc;
    dialog('Personal chart',`<div class="personal-chart"><div class="chart-time-controls"><div class="chart-time-heading"><strong>${esc(p.CalledName||p.FullName)}</strong><small id="chart-position">${year} · Age ${calc.focusAge}</small></div><div class="year-controls"><button class="icon-button" data-chart-action="previous-year" data-person="${esc(id)}" aria-label="Previous chart year" ${year<=identity.year?'disabled':''}>${icon('arrow','back-arrow')}</button><label for="chart-year" class="sr-only">Focus year</label><input id="chart-year" type="number" min="${identity.year}" max="${identity.year+254}" value="${year}" data-person="${esc(id)}"><button class="icon-button" data-chart-action="next-year" data-person="${esc(id)}" aria-label="Next chart year" ${year>=identity.year+254?'disabled':''}>${icon('arrow')}</button><button class="text-button" data-chart-action="today" data-person="${esc(id)}">Today</button></div><label class="month-control">Month<select id="chart-month" data-person="${esc(id)}">${months.map((month,i)=>`<option value="${i+1}" ${selectedMonth===i+1?'selected':''}>${month}</option>`).join('')}</select></label></div><div class="sheet-view-controls"><button class="btn btn-outline-secondary" data-chart-action="fit-sheet" aria-pressed="${fitSheet}">${fitSheet?'Enlarge for reading':'Fit complete sheet'}</button><label>Chart size <input id="chart-size" type="range" min="75" max="135" step="5" value="${chartZoom}" aria-label="Chart size"><output id="chart-size-label">${chartZoom}%</output></label><label class="sheet-age-control">Explore by age<input id="chart-age" type="range" min="0" max="254" value="${calc.focusAge}" data-person="${esc(id)}" aria-label="Explore chart by age"></label></div><div id="personal-chart-viewport" class="timeline-sheet-viewport" tabindex="0" role="region" aria-label="Complete chart sheet. Enlarge for reading or scroll to explore.">${sheet(calc)}</div><div class="personal-profile"><div>${composition(pmei)}</div>${PMEI_PLANES.map((plane,i)=>`<span><i class="segment-${i}"></i>${categories[i]} <strong>${pmei[plane].percentage.toFixed(1)}%</strong></span>`).join('')}</div><div id="personal-chart-details" class="personal-details">${details(calc)}</div><p class="personal-provenance">LFS chart calculations and original chart colours. ${p.demo?'This person and birthdate are fictional sample data.':''}</p></div>`,true);
    resizeObserver?.disconnect();
    requestAnimationFrame(()=>{fit();const viewport=document.querySelector('#personal-chart-viewport');if(viewport){resizeObserver=new ResizeObserver(fit);resizeObserver.observe(viewport);}});
  }
  function scrollToReportPart(element){if(!element)return;element.focus({preventScroll:true});element.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  function dismissYearInsights(target){
    if(openYear===null)return false;
    const panel=document.querySelector('#report-year-panel');
    if(!panel||panel.hidden||target?.closest('#report-year-panel,.report-year-cards,.report-year-range'))return false;
    const closingYear=openYear,restoreFocus=panel.contains(document.activeElement);
    panel.hidden=true;openYear=null;
    document.querySelectorAll('[data-chart-action="report-explore-year"]').forEach(button=>button.setAttribute('aria-expanded','false'));
    if(restoreFocus)document.querySelector(`[data-chart-action="report-explore-year"][data-year="${closingYear}"]`)?.focus({preventScroll:true});
    return true;
  }
  function chooseReportYear(year,scroll=true){
    const p=personFor(reportPerson),panel=document.querySelector('#report-year-panel');if(!p||!panel)return;
    panel.innerHTML=renderReportYearInsights(buildPersonReport(p,year),esc);panel.hidden=false;openYear=year;
    document.querySelectorAll('[data-chart-action="report-explore-year"]').forEach(button=>button.setAttribute('aria-expanded',String(Number(button.dataset.year)===year)));
    if(scroll)scrollToReportPart(panel);
  }
  function report(id,year=new Date().getFullYear(),restore=null){
    const p=personFor(id);if(!p)return;reportPerson=id;reportYear=year;explorerCenter=restore?.center??year;openYear=null;
    dialog('Report for '+(p.CalledName||p.FullName),renderPersonReport(buildPersonReport(p,year),esc,{canBrowseDescriptions:canBrowseDescriptions()}),true);
    if(restore){
      document.querySelector('[data-report-year-range]').innerHTML=renderReportYearExplorer(buildReportYearExplorer(p,explorerCenter),esc);
      if(restore.openYear!==null)chooseReportYear(restore.openYear,false);
      document.querySelector('.dialog-content:has(.person-report) .dialog-body').scrollTop=restore.scroll;
    }
  }
  function handleClick(t){
    const a=t.dataset.chartAction;
    if(a==='report-section'){const section=document.getElementById(t.dataset.section);if(section){section.tabIndex=-1;scrollToReportPart(section);}return;}
    if(a==='report-explore-year'){chooseReportYear(Number(t.dataset.year));return;}
    if(a==='close-report-year'){const year=openYear;dismissYearInsights();document.querySelector(`[data-chart-action="report-explore-year"][data-year="${year}"]`)?.focus({preventScroll:true});return;}
    if(a==='report-year-range'){const p=personFor(reportPerson);if(!p)return;explorerCenter=Number(t.dataset.year);document.querySelector('[data-report-year-range]').innerHTML=renderReportYearExplorer(buildReportYearExplorer(p,explorerCenter),esc);if(openYear!==null)chooseReportYear(openYear,false);return;}
    if(a==='back-to-report'&&reportPerson){report(reportPerson,reportYear,reportReturn);return;}
    if(a==='update-report-year'){const field=document.querySelector('[data-report-year]');if(field?.reportValidity())report(t.dataset.person,Number(field.value));return;}
    if(a==='description-library'&&canBrowseDescriptions()){reportReturn={center:explorerCenter,openYear,scroll:document.querySelector('.dialog-content:has(.person-report) .dialog-body')?.scrollTop||0};dialog('Other insights',renderDescriptionLibrary('First Name Number',1,esc),true);return;}
    if(a==='print-report'){reportReturn={center:explorerCenter,openYear,scroll:document.querySelector('.dialog-content:has(.person-report) .dialog-body')?.scrollTop||0};const p=personFor(reportPerson);if(p)dialog('Print preview',renderPrintablePersonReport(buildPersonReport(p,reportYear),esc),true);return;}
    if(a==='print-report-now'){window.print();return;}
    if(a==='fit-sheet'){fitSheet=!fitSheet;fit();return;}
    if(a==='sheet-month'){selectedMonth=Number(t.dataset.month);show(selectedPerson,Number(t.dataset.year));return;}
    if(a==='today')selectedMonth=new Date().getMonth()+1;
    if(['previous-year','next-year','today','focus-year'].includes(a))show(t.dataset.person,a==='today'?new Date().getFullYear():a==='focus-year'?Number(t.dataset.year):focusYear+(a==='previous-year'?-1:1));
  }
  function handleInput(e){
    const target=e.target;
    if(target.id==='chart-size'){chartZoom=Number(target.value);document.querySelector('#chart-size-label').textContent=chartZoom+'%';fit();return;}
    if(!['chart-age','chart-year','chart-month'].includes(target.id))return;
    const p=personFor(target.dataset.person);if(!p)return;
    const year=target.id==='chart-age'?Number(p.txtBirthdate.slice(-4))+Number(target.value):target.id==='chart-year'?Number(target.value):focusYear;
    try{const calc=buildTimelineChart(p,year);if(target.id==='chart-month')selectedMonth=Number(target.value);refresh(calc);target.setCustomValidity('');}
    catch{if(target.id==='chart-year')target.setCustomValidity('Choose a valid year between birth and 254 years after birth.');}
  }
  function handleChange(e){if(e.target.matches?.('[data-description-category],[data-description-number]')){if(!canBrowseDescriptions())return;const category=e.target.matches('[data-description-category]')?e.target.value:e.target.dataset.category;const number=e.target.matches('[data-description-number]')?Number(e.target.value):1;dialog('Other insights',renderDescriptionLibrary(category,number,esc),true);return;}if(e.target.matches?.('[data-report-year]')){if(!e.target.reportValidity())return;report(e.target.dataset.person,Number(e.target.value));return;}if(e.target.id==='chart-year'){handleInput(e);e.target.reportValidity();}}
  addEventListener('resize',fit);
  addEventListener('keydown',event=>{if(event.key==='Escape'&&dismissYearInsights()){event.preventDefault();event.stopImmediatePropagation();}},true);
  return {show,report,handleClick,handleInput,handleChange,dismissYearInsights};
}

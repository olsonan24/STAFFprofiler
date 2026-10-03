import {demoResults,profilePercentages,validateResults} from './chart-data.js';

const months=['J','F','M','A','M','J','J','A','S','O','N','D'];
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const colours=['P','M','E','I'];
export function createChartWorkspace({db,root,modal,closeDialog,go,notify,visible,esc}) {
  let job=null,rows=[],dayMode=false,blueprint=null,pending=false;
  const personFor=id=>db[job?.mode==='shuffle'?'staff':'applicants'].find(p=>p.id===id&&p.client===db.activeClient);
  function payload(record) {
    if(record.ResultData)return validateResults(record.ResultData);
    if(!record.demoChart)return {rows:[],illustrative:false};
    const pool=visible(record.mode==='shuffle'?'staff':'applicants');
    const selected=pool.filter(p=>record['job-selection-ids']?record['job-selection-ids'].includes(p.id):(record['job-selection']||[]).includes(p.CalledName||p.FullName));
    return demoResults(record,selected);
  }
  function composition(row) {
    return `<div class="progress p4-pmei" title="Illustrative P / M / E / I composition">${profilePercentages(row.weights).map((width,i)=>`<div class="progress-bar p4-pmei-${colours[i].toLowerCase()}" role="progressbar" aria-label="${colours[i]}" aria-valuenow="${width.toFixed(1)}" aria-valuemin="0" aria-valuemax="100" style="width:${width}%"></div>`).join('')}</div>`;
  }
  function render(record) {
    if(job?.id!==record.id){dayMode=false;blueprint=null;pending=false;}
    job=record;
    let data;try{data=payload(record)}catch{data={rows:[]};notify('Result data could not be displayed.');}
    rows=[...data.rows].sort((a,b)=>b.score-a.score);
    const title=esc(record.Job),year=new Date().getFullYear()-2;
    const today=new Date();
    const dates=Array.from({length:60},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+i-30));
    const labels=Array.from({length:60},(_,i)=>dayMode?['S','M','T','W','T','F','S'][dates[i].getDay()]:months[i%12]);
    const current=dayMode?30:24+today.getMonth();
    const histogram=labels.map((label,i)=>{
      const totals=dayMode?data.dayTotals:data.totals;
      const red=pending?0:(totals?.red[i]??0),green=pending?100:(totals?.green[i]??100);
      const shade=Math.min(5,Math.floor(red/20)+1);
      return `<div class="p4-cs-total${dayMode?'-day':''}" title="${esc(dayMode?dates[i].toDateString():monthNames[i%12]+' '+(year+Math.floor(i/12)))}"><div class="p4-cs-totalbar p4-cs-totalbar-green" style="height:${green}%"></div><div class="p4-cs-totalbar p4-cs-totalbar-red p4-cs-totalbar-red-${shade}" style="height:${red}%"></div></div>`;
    }).join('');
    const timeline=rows.map(row=>{
      const codes=dayMode?row.days:row.months;
      const cells=codes.map((code,i)=>`<span class="${dayMode?'p4-cs-daycell':'p4-cs-cell'} ${pending?'chart-cell-pending':`p4-cs-cell-${code%10}`} ${(!dayMode&&code>9)||(dayMode&&i>30)?'p4-cs-cross':''} ${i===current?(dayMode?'indicate':'p4-cs-cell-history-threshold'):''}" title="${esc(dayMode?dates[i].toDateString():monthNames[i%12]+' '+(year+Math.floor(i/12)))} · ${pending?'Awaiting calculation':'Illustrative state '+code%10}"></span>`).join('');
      return `<div class="p4-jobresult-item"><button class="p4-jobresult-item-name chart-name" data-chart-action="person" data-person="${esc(row.personId)}">${esc(row.name)}</button><div class="chart-composition">${composition(row)}</div><div class="p4-cs-container">${cells}</div><div class="p4-jobresult-score" title="${pending?'Awaiting calculation':`Illustrative score ${row.score}%, partial ${row.part}%`}"><div class="p4-jobresult-score-full" style="width:${pending?0:row.score}%"></div><div class="p4-jobresult-score-part" style="width:${pending?0:row.part}%"></div></div>${!dayMode&&!pending?`<div class="p4-cs-overlay">${(row.years||[0,0,0,0,0]).map((state,i)=>`<span class="p4-cs-overlay-year p4-cs-overlay-year-${state+1}" title="${year+i} · illustrative annual band"></span>`).join('')}</div>`:''}</div>`;
    }).join('');
    const supervisor=db.staff.find(p=>p.id===record.StaffID)?.CalledName||'the selected supervisor';
    root.querySelector('[data-results-host]').innerHTML=`<div class="card p4-JobResultPanel chart-panel"><div class="card-header"><strong>${title}</strong><div class="pull-right chart-header-actions"><a class="fa fa-pencil-square-o fa-lg navSuccess" href="/jobs/${esc(record.id)}" title="Edit" aria-label="Edit job"></a><button class="chart-icon fa fa-calendar fa-lg navSuccess ${dayMode?'p4-active':''}" data-chart-action="daily" title="${dayMode?'Monthly Mode':'Daily Mode'}" aria-label="${dayMode?'Monthly Mode':'Daily Mode'}" aria-pressed="${dayMode}"></button></div></div><div class="card-body"><p>${record.mode==='shuffle'?'Here are the results for the shuffle job':`Here are the results for the Job, scored against <strong>${esc(supervisor)}</strong>`}</p>${data.illustrative?'<p class="chart-example-note">Illustrative preview · Anonymous example people. Percentages and colours are sample values; your formulas will supply calculated results.</p>':''}${blueprint?`<p class="chart-blueprint">Blueprint: <strong>${esc(personFor(blueprint)?.CalledName)}</strong> · Awaiting calculation. <button class="btn btn-sm btn-outline-secondary" data-chart-action="reset">Return to example results</button></p>`:''}</div>${rows.length?`<div class="chart-scroll" tabindex="0" aria-label="Job results timeline, scroll horizontally on smaller screens"><div class="persist-area chart-grid"><div class="persist-header"><div class="p4-cs-totalholder">${histogram}</div>${!dayMode?`<div class="p4-cs-yearholder">${Array.from({length:5},(_,i)=>`<span class="p4-cs-year">${year+i}</span>`).join('')}</div>`:''}<div class="p4-cs-monthholder">${labels.map((m,i)=>`<span class="p4-cs-${dayMode?'day':'month'} ${dayMode&&i===30?'indicate':''}" title="${dayMode?dates[i].toDateString():monthNames[i%12]}">${m}</span>`).join('')}</div></div>${timeline}</div></div>`:'<div class="card-body"><p>No calculated results are available for this job yet. Its people and settings are saved; scoring will be added when the formulas are supplied.</p></div>'}<div class="chart-footer"><a href="/jobs">Back to jobs</a></div></div>`;
  }
  function dialog(title,body,large=false) {
    modal(`<div class="dialog-content ${large?'dialog-content-lg':''}" role="dialog" aria-modal="true" aria-labelledby="chart-dialog-title"><h2 class="dialog-title" id="chart-dialog-title">${esc(title)}<button class="chart-icon pull-right fa fa-times" data-close aria-label="Close"></button></h2><div class="dialog-body p-3">${body}</div></div>`);
  }
  function personMenu(id) {
    const p=personFor(id);if(!p)return;
    dialog('Actions available for '+p.CalledName,`<p>With the access privileges you have you can do the following with this person</p><div class="d-flex flex-wrap gap-2">${[['edit','Edit them'],['chart','View their chart'],['report','View their report'],...(job.mode==='shuffle'?[['reshuffle','Reshuffle to this person']]:[])].map(([action,label])=>`<button class="btn btn-secondary" data-chart-action="${action}" data-person="${esc(id)}">${label}</button>`).join('')}</div>`);
  }
  function personalChart(id,age=40) {
    const p=personFor(id),row=rows.find(r=>r.personId===id);if(!p||!row)return;
    const year=new Date().getFullYear();
    dialog('Now viewing '+p.CalledName,`<div class="p4-chart doc-screen"><p class="chart-example-note">Chart layout preview. Personal chart values await your formulas.</p><div class="p4-chart-head"><div class="p4-chart-head-date">${new Date().toLocaleDateString()}<br>—</div><div class="p4-chart-head-namegroup"><div class="p4-chart-head-namegroup-hd">—</div><div class="p4-chart-head-namegroup-name">${esc(p.FullName)}</div><div class="p4-chart-head-namegroup-letters">—</div><div class="p4-chart-head-namegroup-part">—</div></div><div class="p4-chart-head-totalgroup">—<br>—</div><div class="chart-person-summary">${composition(row)}<span>P / M / E / I · illustrative</span></div><div class="p4-chart-head-agerow">Timeline position: <output id="chart-age-value">${age}</output></div></div><div class="p4-chart-timestream-controller"><label for="chart-age">Explore the timeline</label><input id="chart-age" type="range" min="1" max="254" value="${age}" data-person="${esc(id)}"></div><div id="personal-chart-timeline">${personalTimeline(age,year)}</div></div>`,true);
  }
  function personalTimeline(age,year) {
    return `<div class="chart-person-scroll"><div class="p4-chart-timestream">${Array.from({length:25},(_,i)=>{const pos=Math.max(1,Math.min(230,age-12))+i;return `<div class="p4-chart-timestream-year p4-chart-timestream-active">${pos===age?'<div class="p4-chart-timestream-current"></div>':''}<div class="p4-chart-timestream-age">${pos}</div><div class="p4-chart-timestream-letters">—</div>${['ess','com','py'].map(c=>`<div class="p4-chart-timestream-${c}" title="Awaiting calculation">—</div>`).join('')}<div class="p4-chart-timestream-cy">${year+pos-age}</div></div>`}).join('')}</div></div><div class="p4-chart-months">${Array.from({length:3},(_,y)=>`<div class="chart-person-month-year"><div>${year+y-1}</div>${months.map(m=>`<div class="p4-chart-month"><div class="p4-chart-month-ess">—</div><div class="p4-chart-month-mess">—</div><div class="p4-chart-month-mcom">—</div><div class="p4-chart-month-pm">—</div><div class="p4-chart-month-m">${m}</div></div>`).join('')}</div>`).join('')}</div>`;
  }
  function report(id) {
    const p=personFor(id);if(!p)return;
    dialog('Report for '+p.CalledName,`<p class="chart-example-note">Report text and PDF generation await the authoritative data and formulas.</p><div class="chart-report-sections">${['Name','Destiny','Hearts Desire','Birthforce','Pinnacle','Challenge','Essence','Personal Year','Personal Months'].map(title=>`<details><summary>${title}</summary><p>No calculated report content available yet.</p></details>`).join('')}</div>`,true);
  }
  function handleClick(event) {
    const target=event.target.closest('[data-chart-action]');if(!target)return false;
    event.preventDefault();const action=target.dataset.chartAction,id=target.dataset.person;
    if(action==='daily'){dayMode=!dayMode;render(job);}
    if(action==='person')personMenu(id);
    if(action==='chart')personalChart(id);
    if(action==='report')report(id);
    if(action==='edit'){const group=job.mode==='shuffle'?'staff':'applicants';go(`/${group}/${id}`);}
    if(action==='reshuffle'){blueprint=id;pending=true;closeDialog();render(job);notify('Blueprint selected in this preview. Scores await your formulas.');}
    if(action==='reset'){blueprint=null;pending=false;render(job);}
    return true;
  }
  function handleInput(event) {
    if(event.target.id!=='chart-age')return;
    const age=Number(event.target.value);
    document.querySelector('#chart-age-value').textContent=age;
    document.querySelector('#personal-chart-timeline').innerHTML=personalTimeline(age,new Date().getFullYear());
  }
  return {render,handleClick,handleInput};
}

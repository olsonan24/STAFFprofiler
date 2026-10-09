// Executive group report built from the same month-by-person signals as the live timeline.
// This is a symbolic alert summary, not a validated prediction of wellbeing or business results.
import {periodLabel} from './pressure-dashboard.js';

const pct=value=>value===null||!Number.isFinite(value)?'Unavailable':value.toFixed(1)+'%';
const monthShort=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const eligible=signal=>signal&&Number.isFinite(signal.score)&&['red','yellow','green'].includes(signal.tone);

export function classifyCompanyMonth(personMonths,monthIndex){
  const totals={redOnly:0,yellowOnly:0,both:0,neither:0,unavailable:0};
  for(const row of personMonths){
    const signal=row?.months?.[monthIndex];
    if(!eligible(signal)){totals.unavailable++;continue;}
    const red=signal.flags?.red??signal.tone==='red';
    const yellow=signal.flags?.yellow??signal.tone==='yellow';
    if(red&&yellow)totals.both++;
    else if(red)totals.redOnly++;
    else if(yellow)totals.yellowOnly++;
    else totals.neither++;
  }
  const count=totals.redOnly+totals.yellowOnly+totals.both+totals.neither;
  return {
    ...totals,eligible:count,total:personMonths.length,
    anyRed:totals.redOnly+totals.both,
    anyYellow:totals.yellowOnly+totals.both,
    anyFlag:totals.redOnly+totals.yellowOnly+totals.both,
    anyFlagShare:count?totals.redOnly*100/count+totals.yellowOnly*100/count+totals.both*100/count:null
  };
}

export function buildCompanyReport({groupName,periods,series,personMonths,selectedIndex,generatedAt=new Date(),windowSize=12}){
  if(!Array.isArray(periods)||!Array.isArray(series)||periods.length!==series.length||!Number.isInteger(selectedIndex)||selectedIndex<0||selectedIndex>=periods.length)throw new Error('Choose a valid calendar month to generate this report.');
  if(!Array.isArray(personMonths)||!Number.isInteger(windowSize)||windowSize<1)throw new Error('Company report requires a valid group and reporting window.');
  const record=(index)=>{
    const population=classifyCompanyMonth(personMonths,index);
    const summary=series[index];
    if(!summary||population.eligible!==summary.eligible||population.anyRed!==summary.redCount)throw new Error('Group report does not match the employee timeline calculations.');
    return {period:periods[index],index,...population,pressure:summary.pressure,coverage:summary.coverage,redShare:summary.redShare};
  };
  const selected=record(selectedIndex);
  const previous=selectedIndex?record(selectedIndex-1):null;
  const months=periods.slice(selectedIndex,selectedIndex+windowSize).map((_,offset)=>record(selectedIndex+offset));
  const highest=months.filter(m=>m.pressure!==null).reduce((best,m)=>!best||m.pressure>best.pressure?m:best,null);
  const delta=selected.pressure!==null&&previous?.pressure!==null?selected.pressure-previous.pressure:null;
  return {groupName:String(groupName||'Selected team'),selected,previous,months,highest,delta,generatedAt:new Date(generatedAt)};
}

export function renderCompanyReport(report,esc){
  const {groupName,selected,months,highest,delta,generatedAt}=report;
  const date=periodLabel(selected.period);
  const number=n=>Number.isFinite(n)?n.toLocaleString('en-US'):'—';
  const width=(count,total)=>total?((count/total)*100).toFixed(5):'0';
  const metric=(label,value,sub)=>'<div class="company-report-metric"><span>'+esc(label)+'</span><strong>'+value+'</strong><small>'+esc(sub)+'</small></div>';
  const columns=months.map(({period,pressure,anyRed,eligible:population,unavailable},i)=>{
    const value=pressure??0,bar=Number(value.toFixed(3));
    const title=periodLabel(period)+': '+pct(pressure)+' model pressure; '+anyRed+' with red patterns out of '+population+' evaluated; '+unavailable+' unavailable';
    return '<div class="company-report-trend-month'+(i===0?' is-current':'')+'" title="'+esc(title)+'"><span class="company-report-trend-value">'+(pressure===null?'—':Math.round(value)+'%')+'</span><div class="company-report-trend-track"><span style="height:'+bar+'%"></span></div><small>'+monthShort[period.monthIndex]+'<span>'+String(period.year).slice(-2)+'</span></small></div>';
  }).join('');
  const categories=[
    {label:'Red only',count:selected.redOnly,cls:'red'},
    {label:'Yellow only',count:selected.yellowOnly,cls:'yellow'},
    {label:'Red and yellow',count:selected.both,cls:'both'},
    {label:'Neither',count:selected.neither,cls:'neutral'}
  ];
  const segments=categories.map(c=>'<span class="company-report-dist-'+c.cls+'" style="width:'+width(c.count,selected.eligible)+'%" title="'+esc(c.label+': '+c.count)+'"></span>').join('');
  const legend=categories.map(c=>'<div class="company-report-dist-item"><i class="company-report-swatch company-report-dist-'+c.cls+'"></i><span>'+c.label+'</span><strong>'+number(c.count)+'</strong><small>'+pct(selected.eligible?100*c.count/selected.eligible:null)+'</small></div>').join('');
  const profileRows=months.map(m=>'<tr><th>'+esc(periodLabel(m.period))+'</th><td>'+pct(m.pressure)+'</td><td>'+number(m.anyRed)+'</td><td>'+number(m.anyYellow)+'</td><td>'+number(m.both)+'</td><td>'+number(m.eligible)+' / '+number(m.total)+'</td></tr>').join('');
  const observations=[
    selected.eligible?selected.anyRed+' of '+selected.eligible+' evaluated people have at least one red monthly pattern in '+date+'.':'No calculable employee records were available for the selected month.',
    selected.both?selected.both+' people have overlapping red and yellow indicators; they are counted once in the combined flagged total.':'No overlapping red and yellow indicators were identified this month.',
    delta===null?'The preceding month is unavailable for a direct comparison.':'The modeled pressure index is '+(delta>0?'up ':delta<0?'down ':'unchanged at ')+(delta===0?'0.0':Math.abs(delta).toFixed(1))+' percentage points compared with the preceding month.',
    highest?'The highest modeled pressure within this '+months.length+'-month reporting window is '+pct(highest.pressure)+' in '+periodLabel(highest.period)+'.':'No calculable months were available for the selected reporting window.'
  ];
  const datestring=Number.isFinite(generatedAt.getTime())?generatedAt.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}):'';
  return '<article class="company-report" aria-label="Company pattern report for '+esc(groupName)+'">'
    +'<div class="company-report-tools"><span>STAFF PROFILER / COMPANY INSIGHTS</span><button type="button" class="btn btn-primary" data-chart-action="print-company-report">Print / Save as PDF</button></div>'
    +'<header class="company-report-cover"><div><span class="company-report-kicker">LEADERSHIP BRIEFING · GROUP PATTERN REPORT</span><h2>Company Pattern Report</h2><p class="company-report-group">'+esc(groupName)+'</p><p>Reporting month: <strong>'+esc(date)+'</strong> · Prepared '+esc(datestring)+'</p></div><div class="company-report-status"><span>MODEL PRESSURE INDEX</span><strong>'+pct(selected.pressure)+'</strong><small>Group average, 0–100 scale</small></div></header>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>01 / EXECUTIVE OVERVIEW</span><h3>Group snapshot</h3></div><p>'+number(selected.eligible)+' of '+number(selected.total)+' people evaluated · '+number(selected.unavailable)+' unavailable</p></div><div class="company-report-metrics">'
    +metric('Red pattern',''+number(selected.anyRed),selected.redOnly+' red only + '+selected.both+' overlapping')
    +metric('Yellow pattern',''+number(selected.anyYellow),selected.yellowOnly+' yellow only + '+selected.both+' overlapping')
    +metric('Both red & yellow',''+number(selected.both),'Overlapping warning types')
    +metric('Any flagged pattern',''+number(selected.anyFlag),pct(selected.anyFlagShare)+' of evaluated group')
    +'</div><ul class="company-report-findings">'+observations.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>02 / MONTHLY PATTERN DISTRIBUTION</span><h3>How the group is distributed</h3></div><p>Each person appears in exactly one category</p></div><div class="company-report-distribution" role="img" aria-label="'+esc(categories.map(c=>c.label+': '+c.count).join(', '))+'">'+segments+'</div><div class="company-report-dist-legend">'+legend+'</div><p class="company-report-note">Red and yellow totals can overlap. The “Both” segment shows that overlap separately, so the four segments always add up to the eligible population.</p></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>03 / MONTHLY TREND</span><h3>Pattern pressure over time</h3></div><p>'+esc(periodLabel(months[0].period))+' – '+esc(periodLabel(months.at(-1).period))+'</p></div><p class="company-report-note">Each column is the group average of individual modeled monthly pressure scores. Values describe Lettrology indicators, not a measured workplace stress level.</p><div class="company-report-chart"><div class="company-report-chart-axis"><span>100%</span><span>50%</span><span>0%</span></div><div class="company-report-chart-bars">'+columns+'</div></div></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>04 / MONTH-BY-MONTH DETAIL</span><h3>Reporting breakdown</h3></div><p>Selected month plus '+(months.length-1)+' following months</p></div><div class="company-report-table-scroll"><table class="company-report-table"><thead><tr><th>Month</th><th>Pressure</th><th>Any red</th><th>Any yellow</th><th>Both</th><th>Coverage</th></tr></thead><tbody>'+profileRows+'</tbody></table></div></section>'
    +'<section class="company-report-section"><div class="company-report-section-title"><div><span>05 / INTERPRETATION & ACTION</span><h3>What this means for your organization</h3></div></div><div class="company-report-explain"><div><h4>Red patterns</h4><p>One or more monthly calculations contain numbers classified as warnings by the Lettrology model. They do not establish that an employee is in difficulty.</p></div><div><h4>Yellow patterns</h4><p>Two of the model’s calculated values match in a specific way. This is a separate alert type, not proof of a real-world issue.</p></div><div><h4>Both patterns</h4><p>Both classifications appear for the same person and month. This is useful for reviewing model patterns without counting the same person twice.</p></div></div><div class="company-report-action"><h4>Suggested leadership use</h4><p>Use the report as an optional conversation and planning reference. For organizational decisions, rely on normal evidence such as workload, leave, employee feedback and operational results. Do not use these indicators to infer health or determine hiring, discipline, promotion or suitability.</p></div></section>'
    +'<footer class="company-report-footer"><strong>METHOD & SCOPE</strong><p>The report uses the selected group’s canonical monthly colors and warning evidence. Pressure is the average of each person’s model index (red channel share, yellow-only weight of 25%, green 0%). Red and yellow classifications are counted separately, including overlap. Unavailable records are excluded from percentages and identified in coverage. Future months reflect model calculations, not forecasts of actual events.</p><span>Staff Profiler · Generated '+esc(datestring)+' · Confidential group-level summary</span></footer>'
    +'</article>';
}

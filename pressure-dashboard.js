import {consecutiveRedMonths} from './pressure-index.js';

const format=value=>value==null?'Unavailable':value.toFixed(1)+'%';
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const periodLabel=({year,monthIndex})=>monthNames[monthIndex]+' '+year;

export function pressureGraphRow({series,periods,selectedIndex,metric='pressure',esc,dayMode=false}){
  const selected=series[selectedIndex];
  const value=record=>metric==='redCount'?record.redCount:metric==='redShare'?record.redShare:record.pressure;
  const maximum=metric==='redCount'?Math.max(1,...series.map(r=>r.eligible)):100;
  const metricLabel=metric==='redCount'?'Red-alert people':metric==='redShare'?'Red-alert share':'Pressure index';
  const columns=dayMode?'<div class="pressure-disabled">A daily company index is unavailable because the existing daily view repeats monthly alerts. Switch to Monthly for verified aggregation.</div>':series.map((record,i)=>{
    const n=value(record),height=n==null?0:n/maximum*100,red=record.redShare??0;
    const description=periodLabel(periods[i])+': '+metricLabel+' '+(n==null?'unavailable':metric==='redCount'?n:format(n))+'. '+record.redCount+' red of '+record.eligible+' eligible; '+record.missing+' missing.';
    return '<button type="button" class="pressure-column'+(i===selectedIndex?' is-selected':'')+'" data-chart-action="select-pressure-month" data-pressure-index="'+i+'" data-month-key="'+periods[i].year+'-'+(periods[i].monthIndex+1)+'" aria-label="'+esc(description)+'" aria-pressed="'+(i===selectedIndex)+'" title="'+esc(description)+'"><span class="pressure-bar-track"><i class="pressure-bar '+(red>=50?'pressure-high':red>=20?'pressure-elevated':'pressure-low')+'" style="height:'+height.toFixed(3)+'%"></i></span></button>';
  }).join('');
  const stats=dayMode?'<strong>Monthly calculations only</strong>':selected&&selected.pressure!=null?'<strong>'+format(selected.pressure)+'</strong><small>'+selected.redCount+' red / '+selected.eligible+' eligible · '+format(selected.redShare)+' red share</small>':'<strong>No calculable data</strong>';
  return '<tr class="company-pressure-row"><th colspan="2" class="pressure-copy"><span class="pressure-kicker">COLLECTIVE SIGNAL</span><h3>Company<br>Pattern Pressure</h3><p>Monthly concentration of existing Lettrology alerts</p>'+stats+'</th><td class="pressure-plot-cell"><div class="pressure-plot-head"><span>'+esc(metricLabel)+'</span><span>'+esc(dayMode?'Not calculated':metric==='redCount'?'Employee count':'0–100%')+'</span></div><div class="pressure-plot"><div class="pressure-axis"><span>'+maximum+'</span><span>'+Math.round(maximum/2)+'</span><span>0</span></div><div class="pressure-plot-content"><div class="pressure-guide pressure-guide-top"></div><div class="pressure-guide pressure-guide-half"></div><div class="pressure-guide pressure-guide-bottom"></div><div class="pressure-columns">'+columns+'</div></div></div><div class="pressure-plot-foot">Choose any month to inspect the alert distribution. Annual PYE/PY bands remain separate.</div></td><td class="pressure-key-cell"><span class="pressure-kicker">SELECTED MONTH</span><strong>'+esc(periodLabel(periods[selectedIndex]))+'</strong><div class="pressure-red-count">'+(selected?.redCount??0)+'<small> red flags</small></div><small>'+esc(selected?selected.missing+' missing · '+format(selected.coverage)+' coverage':'No results')+'</small></td></tr>';
}

export function pressureFocus({series,personMonths,periods,selectedIndex,filter='red',search='',details=false,esc,dayMode=false}){
  if(dayMode)return '<section class="pressure-focus"><div class="pressure-empty"><h3>Monthly data required</h3><p>The Daily timeline currently displays parent-month alerts, not independently calculated daily indicators. Switch to Monthly to inspect the company pressure index.</p><button data-chart-action="monthly" class="btn btn-primary">Switch to Monthly</button></div></section>';
  const month=series[selectedIndex],previous=series[selectedIndex-1];
  const change=month?.pressure!=null&&previous?.pressure!=null?month.pressure-previous.pressure:null;
  const eligible=month?.eligible??0;
  const choices=periods.map((date,i)=>'<option value="'+i+'"'+(i===selectedIndex?' selected':'')+'>'+esc(periodLabel(date))+'</option>').join('');
  const filtered=personMonths.map(row=>({row,signal:row.months[selectedIndex],streak:consecutiveRedMonths(row.months,selectedIndex)}))
    .filter(({signal})=>signal&&(filter==='all'||(filter==='elevated'&&signal.tone!=='green')||(filter==='red'&&signal.tone==='red')))
    .filter(({row})=>(row.name+' '+(row.location||'')).toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>b.signal.score-a.signal.score||b.streak-a.streak||a.row.name.localeCompare(b.row.name));
  const card=(caption,value,detail='')=>'<div class="pressure-stat-card"><span>'+caption+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>';
  const cards=card('Pattern pressure',format(month?.pressure),'Normalized alert index')+
    card('People flagged red',String(month?.redCount??0),format(month?.redShare)+' of eligible')+
    card('Yellow indicators',String(month?.counts?.yellow??0),'Mirrored-number pattern')+
    card('Change vs previous',change==null?'—':(change>0?'+':'')+change.toFixed(1)+' pts','Month-over-month')+
    card('Calculation coverage',eligible+'/'+(month?.total??0),String(month?.missing??0)+' unavailable');
  const tr=filtered.map(({row,signal,streak})=>{
    const alerts=signal.monthlyAlerts?.length?signal.monthlyAlerts.map(r=>r.source+' '+r.trail.join('/')+' ('+r.markers.join(', ')+')').join(' · '):signal.reasons.join(' · ');
    const label=details?alerts:signal.tone==='red'?'Monthly compound alert':signal.tone==='yellow'?'Mirrored digits':'No monthly warning';
    const computed=details?'<small class="pressure-values">PM '+esc(signal.monthlyValues.PM)+' · PME '+esc(signal.monthlyValues.PME)+' · MCOM '+esc(signal.monthlyValues.MCOM)+'</small>':'';
    return '<tr><th><button type="button" class="pressure-person-link" data-chart-action="open-pressure-person" data-person="'+esc(row.personId)+'">'+esc(row.name)+'</button><small>'+esc(row.location||'')+'</small></th><td><span class="pressure-pill pressure-pill-'+signal.tone+'">'+signal.tone.toUpperCase()+'</span></td><td><div class="pressure-trigger">'+esc(label)+'</div>'+computed+'</td><td class="pressure-number">'+signal.score+'/100</td><td>'+ (streak>1?streak+' red months':'—')+'</td><td><button type="button" class="pressure-action" data-chart-action="open-pressure-person" data-person="'+esc(row.personId)+'">Open chart →</button></td></tr>';
  }).join('');
  const calc=details&&eligible?'<details class="pressure-audit"><summary>Show the company calculation</summary><p>Green '+month.counts.green+' × 0 + Yellow '+month.counts.yellow+' × 25 + Red '+month.counts.red+' × 100 = '+month.points+' severity points. '+month.points+' ÷ '+eligible+' eligible people = '+format(month.pressure)+'. Missing records ('+month.missing+') are excluded from the denominator.</p></details>':'';
  return '<section class="pressure-focus"><div class="pressure-focus-nav"><div><span class="pressure-kicker">MONTHLY ALERT INVESTIGATION</span><h3>'+esc(periodLabel(periods[selectedIndex]))+'</h3></div><div class="pressure-period-picker"><button data-chart-action="pressure-prev" '+(selectedIndex===0?'disabled':'')+' aria-label="Previous month">←</button><select data-chart-pressure-period aria-label="Select month">'+choices+'</select><button data-chart-action="pressure-next" '+(selectedIndex===periods.length-1?'disabled':'')+' aria-label="Next month">→</button></div></div><div class="pressure-metrics">'+cards+'</div>'+calc+'<div class="pressure-focus-controls"><div><h3>People with flagged patterns</h3><p>Flags describe the Lettrology model, not established employee wellbeing or performance.</p></div><label>Severity <select data-chart-pressure-filter><option value="red"'+(filter==='red'?' selected':'')+'>Red only</option><option value="elevated"'+(filter==='elevated'?' selected':'')+'>Red + yellow</option><option value="all"'+(filter==='all'?' selected':'')+'>All people</option></select></label><label>Find person <input data-chart-pressure-search type="search" value="'+esc(search)+'" placeholder="Search names" /></label></div><div class="pressure-table-wrap"><table class="pressure-people-table"><thead><tr><th>Person</th><th>Alert</th><th>Triggered pattern</th><th>Score</th><th>Consecutive</th><th>Details</th></tr></thead><tbody>'+tr+'</tbody></table></div>'+(filtered.length?'':'<div class="pressure-empty">No people match the selected severity and search filters.</div>')+'</section>';
}

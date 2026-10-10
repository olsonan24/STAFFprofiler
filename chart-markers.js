import {buildPersonChart,formatCompound} from './assets/chart-engine.js';
import {compoundAlert} from './pattern-indicators.js';

const SIGNIFICANT=new Set(['A','J','S']);
export const toneLabel=tone=>tone==='yellow'?'Amber':tone==='red'?'Red':tone==='green'?'Green':'Unavailable';

// Letter markers follow the displayed StudentTimeline rows, not annual essence inputs.
export function annualMarkers(calc,year){
  const annual=calc?.years?.find(value=>value.calendarYear===year);
  if(!annual||!calc.report||!calc.identity)return null;
  const age=year-calc.identity.year;
  const active=calc.report.getYearSet(age,1).names;
  const letters=active.flatMap((value,index)=>{
    const letter=value.trim().toUpperCase();
    if(!SIGNIFICANT.has(letter))return [];
    const position=index===0?'first':index===active.length-1?'surname':'middle';
    return [{letter,position,name:calc.report.names[index],line:index+1,trail:letter==='A'?'1':letter==='J'?'10/1':'19/10/1'}];
  });
  const first=letters.some(value=>value.position==='first'),surname=letters.some(value=>value.position==='surname');
  const letterGroup=first&&surname?'both':first?'first':surname?'surname':letters.length?'middle':'none';
  const ends=letters.filter(value=>value.position==='first'||value.position==='surname').map(value=>value.letter);
  const pair=first&&surname?{letters:ends,label:ends.join(' + '),repeated:ends[0]===ends[1],as:ends.includes('A')&&ends.includes('S')}:null;
  const pye=compoundAlert(annual.ess),py=compoundAlert(annual.py);
  return {year,age,letters,letterGroup,pair,pye:{...pye,value:formatCompound(annual.ess)},py:{...py,value:formatCompound(annual.py)},
    bandGroup:pye.active&&py.active?'both':pye.active?'pye':py.active?'py':'none'};
}

export function personAnnualMarkers(person,year=new Date().getFullYear()){
  try{return annualMarkers(buildPersonChart(person,year,0),year);}catch{return null;}
}

export const bandLabel=group=>({both:'PYE + PY bars',pye:'PYE top bar',py:'PY bottom bar',none:'No annual 11 / 13 / 16 bars'})[group]||'Annual data unavailable';
export const letterLabel=group=>({both:'First + surname A/J/S',first:'First-name A/J/S',surname:'Surname A/J/S',middle:'Middle-name A/J/S only',none:'No active A/J/S'})[group]||'Letter data unavailable';
export function matchesReview(signal,{color='all',annual='all',letters='all'}={}){
  if(!signal)return color==='all'&&annual==='all'&&letters==='all';
  const marker=signal.annualMarkers;
  const colorMatch=color==='all'||color==='elevated'&&signal.tone!=='green'||signal.tone===color;
  const annualMatch=annual==='all'||annual==='any'&&marker&&marker.bandGroup!=='none'||annual==='pye'&&marker?.pye.active||annual==='py'&&marker?.py.active||marker?.bandGroup===annual;
  const letterMatch=letters==='all'||letters==='paired-as'&&marker?.pair?.as||letters==='repeated'&&marker?.pair?.repeated||letters==='any'&&marker&&marker.letters.length>0||letters==='first'&&marker?.letters.some(value=>value.position==='first')||letters==='surname'&&marker?.letters.some(value=>value.position==='surname')||marker?.letterGroup===letters;
  return Boolean(colorMatch&&annualMatch&&letterMatch);
}

// A run includes both sides of the selected month, bounded by verified visible data.
export function monthlyColorRun(months,index){
  const tone=months[index]?.tone;if(!tone)return null;
  let start=index,end=index;
  while(start>0&&months[start-1]?.tone===tone)start--;
  while(end+1<months.length&&months[end+1]?.tone===tone)end++;
  return {tone,start,end,length:end-start+1,throughSelected:index-start+1,bounded:start===0||end===months.length-1};
}

export function markerSummary(markers){
  if(!markers)return 'Annual chart markers unavailable';
  const bars=[markers.pye.active?'PYE '+markers.pye.value:null,markers.py.active?'PY '+markers.py.value:null].filter(Boolean);
  const letters=markers.letters.map(value=>`${value.position==='first'?'First name':value.position==='surname'?'Surname':'Middle name '+value.line}: ${value.letter} (${value.trail})`);
  return [bars.length?bars.join(' · '):'No annual 11 / 13 / 16 bars',letters.length?letters.join(' · '):'No active A/J/S letters'].join(' | ');
}

export function renderAnnualMarkers(markers,esc){
  if(!markers)return '';
  const letters=markers.letters.map(value=>`<li><strong>${esc(value.letter)} (${esc(value.trail)})</strong> · ${esc(value.position==='first'?'First name':value.position==='surname'?'Surname':'Middle name')} · ${esc(value.name)}</li>`).join('');
  return `<section class="annual-marker-card${markers.pair?' marker-paired':''}" aria-label="Annual chart markers"><h3>Chart markers · ${markers.year}</h3><p>${esc(bandLabel(markers.bandGroup))} · PYE ${esc(markers.pye.value)} · PY ${esc(markers.py.value)}</p>${letters?`<h4>A/J/S letter-cycle markers</h4><p>${esc(letterLabel(markers.letterGroup))}${markers.pair?' · Paired '+esc(markers.pair.label):''} · Age ${markers.age}</p><ul>${letters}</ul><p class="marker-context">These are symbolic change markers from the displayed letter cycles. A routine, open-ended check-in can invite them to discuss their goals or support needs; the letters do not establish productivity, distress, or plans to leave.</p>`:'<p>No active A/J/S letters in the displayed name rows for this year.</p>'}</section>`;
}

export function reviewGroup(signal,group){
  const marker=signal?.annualMarkers;
  return group==='annual'?bandLabel(marker?.bandGroup):group==='letters'?letterLabel(marker?.letterGroup):group==='color'?toneLabel(signal?.tone):'';
}

export function reviewControls(review,periods,index,esc){
  const select=(key,label,choices)=>`<label>${label}<select data-chart-review-${key} aria-label="${label}">${choices.map(([value,title])=>`<option value="${value}" ${review[key]===value?'selected':''}>${title}</option>`).join('')}</select></label>`;
  return `<div class="chart-review-controls"><label>Review month<select data-chart-review-period aria-label="Review month">${periods.map((period,i)=>`<option value="${i}" ${i===index?'selected':''}>${esc(new Date(period.year,period.monthIndex,1).toLocaleDateString('en',{month:'long',year:'numeric'}))}</option>`).join('')}</select></label>`+
    select('color','Monthly colour',[['all','All colours'],['red','Red only'],['yellow','Amber only'],['green','Green only'],['elevated','Red + Amber']])+
    select('annual','Annual bars',[['all','All annual patterns'],['any','Any 11 / 13 / 16 bar'],['pye','PYE top bar'],['py','PY bottom bar'],['both','Both top and bottom'],['none','No 11 / 13 / 16 bars']])+
    select('letters','A/J/S letters',[['all','All letter patterns'],['any','Any A/J/S'],['first','First name'],['surname','Surname'],['both','First + surname'],['paired-as','A + S at name ends'],['repeated','Same letter at both ends'],['middle','Middle only'],['none','No A/J/S']])+
    select('display','Display people',[['highlight','Highlight matches'],['only','Only matching people']])+
    select('emphasis','Marker emphasis',[['normal','Standard'],['paired','Emphasize paired name ends']])+
    select('group','Group people',[['none','Keep compatibility order'],['color','Monthly colour'],['annual','Annual bars'],['letters','A/J/S position']])+`<p>Filters use the selected month and its year. The company average still includes the complete comparison population.</p></div>`;
}

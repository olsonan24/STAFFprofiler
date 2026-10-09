import {patternIndicator,timelineCalculations} from './pattern-indicators.js';

// These are transparent model-display weights, not validated predictions of workplace outcomes.
export const PRESSURE_WEIGHTS=Object.freeze({green:0,yellow:25,red:100});
export const MONTHLY_PRESSURE_SOURCES=Object.freeze(['PM','PME','MCOM']);

/**
 * Share of the three canonical monthly warning channels that contain a
 * compound 11, 13 or 16 alert. A red warning in one source counts once,
 * regardless of how many compound stages that single source contains.
 * Yellow is an independent 25-point visualization weight for mirrored digits.
 * These model indices are NOT measured psychological stress.
 */
export function calculateIndividualPressure(tone,monthlyAlerts=[]){
  const activeSources=MONTHLY_PRESSURE_SOURCES.filter(source=>monthlyAlerts.some(entry=>entry?.source===source&&entry.active===true));
  const activeCount=activeSources.length;
  if(tone==='red'&&activeCount===0)throw new Error('Red monthly indicator is missing canonical PM/PME/MCOM alert sources.');
  if(!Object.hasOwn(PRESSURE_WEIGHTS,tone))throw new Error('Unknown monthly indicator category.');
  return {
    score:tone==='red'?activeCount*100/MONTHLY_PRESSURE_SOURCES.length:PRESSURE_WEIGHTS[tone],
    activeSources,
    activeCount,
    totalSources:MONTHLY_PRESSURE_SOURCES.length,
    method:tone==='red'?'red-channel-share':tone==='yellow'?'mirrored-digits-weight':'no-active-monthly-warning'
  };
}

export function personMonthlyPressure({annual,month,birthMonth,monthIndex,personId='',name='',location=''}) {
  const indicator=patternIndicator(annual,month,birthMonth,monthIndex);
  if(indicator.tone==='unavailable')return null;
  // Annual PYE/PY bands and the orange PY-root-9 marker remain separate context.
  // The monthly index represents exactly the colored monthly fill on the timeline.
  const calculations=timelineCalculations(annual,month,personId);
  const monthlyAlerts=calculations.filter(item=>item.active&&item.month!==null);
  const annualAlerts=calculations.filter(item=>item.active&&item.month===null);
  const pressure=calculateIndividualPressure(indicator.tone,monthlyAlerts);
  return {
    personId,name,location,year:annual.calendarYear,month:monthIndex+1,
    tone:indicator.tone,score:pressure.score,pressure,
    flags:{red:indicator.redReasons.length>0,yellow:indicator.yellowReasons.length>0},
    redReasons:indicator.redReasons,yellowReasons:indicator.yellowReasons,
    reasons:indicator.reasons,monthlyAlerts,annualAlerts,
    annualBands:{top:indicator.topBar,bottom:indicator.bottomBar},
    monthlyValues:{PM:month.pm.trail.join('/'),PME:month.pme.trail.join('/'),MCOM:month.mcom.trail.join('/')}
  };
}

export function aggregatePressureMonth(entries=[]) {
  const eligible=entries.filter(x=>x&&Number.isFinite(x.score)&&Object.hasOwn(PRESSURE_WEIGHTS,x.tone));
  const counts={green:0,yellow:0,red:0};
  let points=0;
  for(const person of eligible){counts[person.tone]++;points+=person.score;}
  const total=entries.length,n=eligible.length;
  return {
    eligible:n,total,missing:total-n,coverage:total?n/total*100:null,
    counts,points,pressure:n?points/n:null,
    redCount:counts.red,redShare:n?counts.red/n*100:null,
    people:eligible
  };
}

export function buildPressureSeries(personMonths,length=60){
  return Array.from({length},(_,i)=>aggregatePressureMonth(personMonths.map(row=>row[i]??null)));
}

export function consecutiveRedMonths(months,index) {
  let count=0;
  for(let i=index;i>=0&&months[i]?.tone==='red';i--)count++;
  return count;
}

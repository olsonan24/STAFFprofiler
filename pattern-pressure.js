import {buildPersonChart,validatedIdentity} from './assets/chart-engine.js';
import {patternIndicator,timelineCalculations} from './pattern-indicators.js';

// These weights describe chart signals, never business risk or a person's condition.
// Orange exists only as the annual PY-9 band. There is no critical category in this model.
export const PRESSURE_WEIGHTS=Object.freeze({green:0,yellow:25,orange:65,red:100});
export const PRESSURE_SOURCES=Object.freeze(['PYE','PY','PM','PME','MCOM']);
export function monthKey(year,month){return `${year}-${String(month+1).padStart(2,'0')}`;}
export function shiftMonth(year,month,offset){const index=year*12+month+offset;return {year:Math.floor(index/12),month:((index%12)+12)%12};}
const validValue=v=>Number.isFinite(v?.raw)&&Number.isFinite(v?.root)&&Array.isArray(v?.trail)&&v.trail.length>0&&v.trail.every(Number.isFinite);

export function monthlyPressure(person,annual,month,identity,weights=PRESSURE_WEIGHTS){
  const base={personId:person.id,name:person.FullName||person.CalledName||'Unnamed person',person};
  if(!annual||!month||![annual.ess,annual.py,annual.com,month.pm,month.pme,month.mcom].every(validValue))return {...base,eligible:false,severity:null,category:'unavailable',reason:'Annual or monthly calculations are missing.',warnings:[],calculations:[]};
  const indicator=patternIndicator(annual,month,identity?.month,month.monthIndex-1);
  if(indicator.tone==='unavailable')return {...base,eligible:false,severity:null,category:'unavailable',reason:indicator.reasons.join(' '),warnings:[],calculations:[]};
  const calculations=timelineCalculations(annual,month,person.id,identity);
  const warnings=calculations.filter(v=>v.active&&PRESSURE_SOURCES.includes(v.source)).map(v=>({source:v.source,category:'red',trail:v.trail,markers:v.markers,text:`${v.source} ${v.trail.join('/')} · ${v.markers.join(', ')} in the reduction`}));
  if(indicator.bottomBar==='orange')warnings.push({source:'PY',category:'orange',trail:annual.py.trail,markers:[9],text:`PY ${annual.py.trail.join('/')} · annual root 9`});
  if(indicator.tone==='yellow')warnings.push(...indicator.reasons.map(text=>({source:'Mirror',category:'yellow',markers:[],text})));
  const categories=[indicator.tone,...warnings.map(v=>v.category)];
  const category=categories.reduce((best,tone)=>weights[tone]>weights[best]?tone:best,'green');
  if(categories.some(tone=>!Number.isFinite(weights[tone])||weights[tone]<0||weights[tone]>100))throw new Error('Severity weights must cover supported categories and stay within 0–100.');
  return {...base,eligible:true,category,severity:weights[category],indicator,calculations,warnings,reason:null};
}

export function aggregatePressure(entries,{year,month,mode='monthly',weights=PRESSURE_WEIGHTS}={}){
  // One person, one contribution, even if several rules trigger.
  const unique=[...new Map(entries.map(entry=>[entry.personId,entry])).values()];
  const included=mode==='monthly'?unique.filter(v=>v.eligible):[];
  const excluded=mode==='monthly'?unique.filter(v=>!v.eligible):unique.map(v=>({...v,eligible:false,severity:null,reason:'Canonical daily alerts are not supported.'}));
  const counts=Object.fromEntries(Object.keys(weights).map(key=>[key,0]));
  for(const entry of included){if(!Number.isFinite(entry.severity)||entry.severity<0||entry.severity>100||!(entry.category in counts))throw new Error('Invalid eligible severity.');counts[entry.category]++;}
  const total=included.reduce((sum,v)=>sum+v.severity,0),eligible=included.length,red=counts.red||0;
  return {year,month,key:monthKey(year,month),mode,weights,total,eligible,analyzed:unique.length,included,excluded,counts,red,redPercent:eligible?red/eligible*100:null,pressure:eligible?total/eligible:null,change:null};
}

// Cache only canonical chart results; its key includes all fields used by the engine.
// Bounded per person, so date navigation cannot retain an ever-growing history.
export function createPressureCache(){return new Map();}
export function buildPressureDataset(people,startYear,endYear,{mode='monthly',weights=PRESSURE_WEIGHTS,cache=createPressureCache()}={}){
  const unique=[...new Map(people.map(p=>[p.id,p])).values()];
  const byMonth=new Map();
  for(let year=startYear-1;year<=endYear;year++)for(let month=0;month<12;month++)byMonth.set(monthKey(year,month),[]);
  if(mode==='daily')return {mode,people:unique,months:[],byMonth:new Map(),unsupported:'Canonical daily alert calculations are not available. Monthly alerts are not daily results.'};
  const liveIds=new Set(unique.map(p=>p.id));for(const id of cache.keys())if(!liveIds.has(id))cache.delete(id);
  for(const person of unique){
    const signature=JSON.stringify([person.FullName,person.txtBirthdate,person.NeedsReview,startYear,endYear,new Date().toDateString()]);
    let record=cache.get(person.id);
    if(record?.signature!==signature){
      try{
        const identity=validatedIdentity(person),first=Math.max(identity.year,startYear-1),last=Math.min(identity.year+254,endYear);
        if(first>last)throw new Error('Selected years are outside this person’s supported chart range.');
        const center=Math.floor((first+last)/2),chart=buildPersonChart(person,center,Math.ceil((last-first)/2));
        record={signature,chart,error:null};
      }catch(error){record={signature,chart:null,error:error.message};}
      cache.set(person.id,record);
    }
    const annuals=new Map(record.chart?.years.map(year=>[year.calendarYear,year])||[]);
    for(let year=startYear-1;year<=endYear;year++)for(let month=0;month<12;month++){
      const annual=annuals.get(year),entry=monthlyPressure(person,annual,annual?.months[month],record.chart?.identity,weights);
      if(!entry.eligible)entry.reason=record.error||'Month is outside the supported range: birth year through 254 years after birth.';
      byMonth.get(monthKey(year,month)).push(entry);
    }
  }
  const all=[...byMonth.entries()].map(([key,entries])=>{const [year,mi]=key.split('-').map(Number);return aggregatePressure(entries,{year,month:mi-1,weights});});
  for(let i=0;i<all.length;i++){
    const snapshot=all[i],previous=all[i-1];
    snapshot.change=snapshot.pressure!==null&&previous?.pressure!=null?snapshot.pressure-previous.pressure:null;
    const previousPeople=new Map(previous?.included.map(p=>[p.personId,p])||[]);
    for(const entry of snapshot.included){
      const before=previousPeople.get(entry.personId);entry.previousSeverity=before?.severity??null;
      entry.newlyFlagged=entry.category==='red'&&before!=null&&before.category!=='red';
      entry.increased=before!=null&&entry.severity>before.severity;entry.decreased=before!=null&&entry.severity<before.severity;
      entry.redRun=entry.category==='red'?(before?.category==='red'?(before.redRun||1)+1:1):0;
      entry.runContinuesBeforeWindow=entry.category==='red'&&(before?.category==='red'?before.runContinuesBeforeWindow:i===0);
    }
  }
  const snapshots=new Map(all.map(month=>[month.key,month]));
  return {mode,people:unique,months:all.filter(month=>month.year>=startYear),byMonth:snapshots,unsupported:null};
}

export function pressurePeople(snapshot,{elevated=false,all=false,trend='all',query='',group=false}={}){
  const text=query.trim().toLowerCase();
  const entries=(snapshot?.included||[]).filter(v=>(all|| (elevated?v.severity>0:v.category==='red'))&&(!text||[v.name,v.person.CountryLocation].join(' ').toLowerCase().includes(text))&&
    (trend==='all'||trend==='new'&&v.newlyFlagged||trend==='consecutive'&&v.redRun>=2||trend==='increased'&&v.increased||trend==='decreased'&&v.decreased));
  entries.sort((a,b)=>b.severity-a.severity||b.redRun-a.redRun||a.name.localeCompare(b.name)||String(a.personId).localeCompare(String(b.personId)));
  if(!group)return entries;
  return entries.sort((a,b)=>(a.warnings[0]?.source||'').localeCompare(b.warnings[0]?.source||'')||b.severity-a.severity||a.name.localeCompare(b.name));
}

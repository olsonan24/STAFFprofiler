// Product adapter. Upstream calculation files in vendor/lfs remain unchanged.
import {Report, normalizeName} from './vendor/lfs/student/numerology.ts';
import {generateAnnualTimeMap} from './vendor/lfs/core/lettrology-engine/annualEngine.ts';
import {generateMonthlyCalendar} from './vendor/lfs/core/lettrology-engine/monthlyEngine.ts';
import {calculatePMEI,PMEI_PLANES} from './pmei.js';
import {letters,hdc,calcString,getWord} from './vendor/lfs/student/numerology.ts';
import {reduceWithTrail} from './vendor/lfs/core/lettrology-engine/compoundTrail.ts';
export {reduceWithTrail,formatCompound} from './vendor/lfs/core/lettrology-engine/compoundTrail.ts';
export {calculateEssence,calculatePersonalYear,calculateCalendarYear} from './vendor/lfs/core/lettrology-engine/annualEngine.ts';
export {calculatePersonalMonth,calculatePersonalMonthEssence,calculateMonthlyCombiner} from './vendor/lfs/core/lettrology-engine/monthlyEngine.ts';

export function validatedIdentity(person: {FullName?:string;txtBirthdate?:string;NeedsReview?:boolean}) {
  if(person.NeedsReview)throw new Error('Verify the listed name and birthdate in this person’s details before calculating their chart.');
  const name=normalizeName(person.FullName||'').trim().toUpperCase();
  if(!name || !/^[A-Z ]+$/.test(name))throw new Error('Enter a full birth name using A–Z letters to calculate this chart.');
  const value=(person.txtBirthdate||'').replaceAll('-','/');
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(value))throw new Error('Add a birthdate in DD-MM-YYYY format to calculate this chart.');
  const [day,month,year]=value.split('/').map(Number);
  const date=new Date(year,month-1,day);
  if(year<1000||date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day||date>new Date())throw new Error('Enter a valid birthdate that is not in the future.');
  return {name,dob:value,day,month,year};
}

// Identity values for matching remain available independently of a birthdate.
// Reuse the student report's letter, vowel and date totals, never ordinal essence totals.
export function buildCompatibilityIdentity(person: {id?:string;FirstName?:string;FullName?:string;CalledName?:string;txtBirthdate?:string;NeedsReview?:boolean}) {
  if(person.NeedsReview)return {id:person.id,positions:{first:null,called:null,whole:null,heart:null,day:null,birth:null,goal:null}};
  const name=(value:string)=>{const normalized=normalizeName(value||'').toUpperCase();return normalized&&/^[A-Z ]+$/.test(normalized)?normalized:null;};
  const whole=name(person.FullName||''),called=name(person.CalledName||'');
  const first=person.FirstName?name(person.FirstName):whole?getWord(whole,1):null;
  const value=(source:string|null,vowel=false)=>{if(!source)return null;const raw=calcString(vowel?hdc(source,3):letters(source),true);return raw?{...reduceWithTrail(raw),source}:null;};
  const wholeValue=value(whole);
  let dob:ReturnType<typeof validatedIdentity>|null=null;
  try{dob=validatedIdentity({...person,FullName:whole||'A'});}catch{}
  const dateValue=dob?{...reduceWithTrail(calcString(dob.dob,true)),source:dob.dob}:null;
  return {id:person.id,positions:{first:value(first),called:value(called),whole:wholeValue,heart:value(whole,true),day:dob?{...reduceWithTrail(dob.day),source:String(dob.day)}:null,birth:dateValue,goal:wholeValue&&dateValue?{...reduceWithTrail(wholeValue.raw+dateValue.raw),source:`${whole} / ${dateValue.source}`}:null}};
}
export function buildPersonChart(person: {FullName?:string;txtBirthdate?:string},focusYear=new Date().getFullYear(),span=12) {
  const identity=validatedIdentity(person);
  if(!Number.isInteger(focusYear)||focusYear<identity.year||focusYear>identity.year+254)throw new Error('Choose a chart year within 254 years of birth.');
  const report=new Report(identity.name,identity.dob,focusYear);
  const first=Math.max(identity.year,focusYear-span),last=Math.min(identity.year+254,focusYear+span);
  // Report expects DD/MM/YYYY; the newer core accepts ISO unambiguously.
  const coreDob=`${identity.year}-${String(identity.month).padStart(2,'0')}-${String(identity.day).padStart(2,'0')}`;
  const annual=generateAnnualTimeMap(identity.name,coreDob,first,last+1,'YEAR');
  const years=annual.slice(0,-1).map((state,index)=>({...state,months:generateMonthlyCalendar(state,annual[index+1])}));
  const pmei=calculatePMEI(person.FullName||'');
  const weights=PMEI_PLANES.map(plane=>pmei[plane].count);
  return {identity,report,years,focus:years.find(y=>y.calendarYear===focusYear)!,pmei,weights};
}

// The LFS StudentTimeline's full-sheet data model: 30 annual columns,
// three monthly years, and 80 extended columns. Its letter rows come from
// Report.getYearSet; its numeric rows use the canonical annual/monthly roots.
export function buildTimelineChart(person: {FullName?:string;txtBirthdate?:string},focusYear=new Date().getFullYear()) {
  const calc=buildPersonChart(person,focusYear,0);
  const {identity,report}=calc;
  const focusAge=focusYear-identity.year;
  const start=Math.max(0,focusAge-14),extendedStart=Math.max(0,focusAge-40);
  const first=Math.max(0,Math.min(start,extendedStart,focusAge-1));
  const last=Math.max(start+29,extendedStart+79,focusAge+2);
  const dob=`${identity.year}-${String(identity.month).padStart(2,'0')}-${String(identity.day).padStart(2,'0')}`;
  const annual=generateAnnualTimeMap(identity.name,dob,identity.year+first,identity.year+last+1,'YEAR');
  const stateFor=(year:number)=>annual.find(state=>state.calendarYear===year);
  const section=(offset:number,length:number)=>({
    start:offset,length,names:report.getYearSet(offset,length).names,
    states:Array.from({length},(_,i)=>stateFor(identity.year+offset+i)!)
  });
  const monthly=[focusYear-1,focusYear,focusYear+1].map(year=>{
    const state=stateFor(year);
    return {year,age:year-identity.year,months:state?generateMonthlyCalendar(state,stateFor(year+1)):[]};
  });
  return {...calc,focusAge,yearly:section(start,30),extended:section(extendedStart,80),monthly};
}

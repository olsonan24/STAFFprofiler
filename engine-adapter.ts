// Product adapter. Upstream calculation files in vendor/lfs remain unchanged.
import {Report, normalizeName} from './vendor/lfs/student/numerology.ts';
import {generateAnnualTimeMap} from './vendor/lfs/core/lettrology-engine/annualEngine.ts';
import {generateMonthlyCalendar} from './vendor/lfs/core/lettrology-engine/monthlyEngine.ts';
export {reduceWithTrail,formatCompound} from './vendor/lfs/core/lettrology-engine/compoundTrail.ts';
export {calculateEssence,calculatePersonalYear,calculateCalendarYear} from './vendor/lfs/core/lettrology-engine/annualEngine.ts';
export {calculatePersonalMonth,calculatePersonalMonthEssence,calculateMonthlyCombiner} from './vendor/lfs/core/lettrology-engine/monthlyEngine.ts';

export function validatedIdentity(person: {FullName?:string;txtBirthdate?:string}) {
  const name=normalizeName(person.FullName||'').trim().toUpperCase();
  if(!name || !/^[A-Z ]+$/.test(name))throw new Error('Enter a full birth name using A–Z letters to calculate this chart.');
  const value=(person.txtBirthdate||'').replaceAll('-','/');
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(value))throw new Error('Add a birthdate in DD-MM-YYYY format to calculate this chart.');
  const [day,month,year]=value.split('/').map(Number);
  const date=new Date(year,month-1,day);
  if(year<1000||date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day||date>new Date())throw new Error('Enter a valid birthdate that is not in the future.');
  return {name,dob:value,day,month,year};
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
  const digits=report.fullLetters.replace(/[^1-9]/g,'');
  const groups=['45','18','236','79'];
  const weights=groups.map(group=>[...digits].filter(d=>group.includes(d)).length);
  return {identity,report,years,focus:years.find(y=>y.calendarYear===focusYear)!,weights};
}

// User-specified chart presentation rules; these do not compute matching scores.
const powers=[11,13,16];
const compoundText=value=>value.trail.join('/');
export const hasPatternPower=value=>Boolean(value?.trail?.some(n=>powers.includes(n)));
export function annualBars(annual){
  return {topBar:hasPatternPower(annual?.ess)?'red':null,bottomBar:hasPatternPower(annual?.py)?'red':annual?.py?.root===9?'orange':null};
}
export function annualChartSummary(annual){
  if(!annual)return 'Personal chart unavailable.';
  return `PYE: ${compoundText(annual.ess)}\nCOM: ${compoundText(annual.com)}\nPY: ${compoundText(annual.py)}`;
}

export function patternIndicator(annual,month,birthMonth,monthIndex){
  if(!annual||!month||!Number.isInteger(birthMonth)||birthMonth<1||birthMonth>12){
    return {tone:'unavailable',leaf:false,topBar:null,bottomBar:null,reasons:['Personal chart unavailable.']};
  }
  const red=[],yellow=[];
  for(const [label,value] of [['PYE',annual.ess],['PY',annual.py],['PME',month.pme],['PM',month.pm],['COM',annual.com],['MCOM',month.mcom]]){
    if(hasPatternPower(value))red.push(`${label} ${compoundText(value)} contains 11, 13 or 16`);
    else if(['PY','COM','MCOM'].includes(label)&&value?.root===9)red.push(`${label} ${compoundText(value)} reduces to 9`);
  }
  for(const [left,a,right,b] of [['PYE',annual.ess,'PY',annual.py],['PYE',annual.ess,'PM',month.pm],['PME',month.pme,'PY',annual.py],['PME',month.pme,'PM',month.pm]]){
    if(a?.root>0&&a.root===b?.root)yellow.push(`${left} ${compoundText(a)} mirrors ${right} ${compoundText(b)} (digit ${a.root})`);
  }
  return {tone:red.length?'red':yellow.length?'yellow':'green',leaf:monthIndex+1>=birthMonth,...annualBars(annual),
    reasons:red.length?red:yellow.length?yellow:['No red or yellow chart rule applies.']};
}

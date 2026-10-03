// Presentation fixtures only. No numerology, compatibility or hiring calculations.
export const DEMO_VERSION=2;
export function installChartExamples(db) {
  if(db.chartExamplesVersion>=DEMO_VERSION)return false;
  const owner=db.clients.find(c=>c.id==='22');
  if(!owner)return false;
  const previousVersion=db.chartExamplesVersion||0;
  const first=['Amelia','James','Charlotte','Noah','Olivia','Henry','Isla','Theo','Sophie','Ethan','Grace','Oliver','Maya','Liam','Ella','Oscar','Lucy'];
  const last=['Morgan','Lewis','Bennett','Clarke','Hughes'];
  const exampleName=i=>first[i%first.length]+' '+last[i%last.length];
  if(previousVersion===1){
    for(const [group,prefix] of [['staff','Demo Person'],['applicants','Demo Applicant']])for(const p of db[group]){
      if(p.demo&&new RegExp('^'+prefix+' [0-9]+$').test(p.FullName)&&p.CalledName===p.FullName&&!p.txtBirthdate){const i=Number(p.id.split('-').at(-1))-1;p.FullName=exampleName(group==='applicants'?i+10:i);p.CalledName=p.FullName;p.txtBirthdate=`${String(i%25+1).padStart(2,'0')}-${String(i%12+1).padStart(2,'0')}-${1970+i%25}`;p.Notes='Fictional person and birthdate for the sample workspace.';}
    }
    for(const j of db.jobs)if(j.demoChart&&j['job-selection-ids'])j['job-selection']=j['job-selection-ids'].map(id=>[...db.staff,...db.applicants].find(p=>p.id===id)?.CalledName).filter(Boolean);
    db.chartExamplesVersion=DEMO_VERSION;return true;
  }
  const people=Array.from({length:85},(_,i)=>({id:`chart-staff-${i+1}`,client:owner.id,
    FullName:exampleName(i),CalledName:exampleName(i),
    txtBirthdate:`${String(i%25+1).padStart(2,'0')}-${String(i%12+1).padStart(2,'0')}-${1970+i%25}`,IsActive:true,Notes:'Fictional person and birthdate for the sample workspace.',demo:true}));
  const applicants=Array.from({length:3},(_,i)=>({id:`chart-applicant-${i+1}`,client:owner.id,
    FullName:exampleName(i+10),CalledName:exampleName(i+10),txtBirthdate:`0${i+1}-0${i+1}-${1991+i}`,demo:true}));
  for(const [group,rows] of [['staff',people],['applicants',applicants]]) {
    for(const row of rows)if(!db[group].some(r=>r.id===row.id))db[group].push(row);
  }
  const titles=['Lauren Brook Co.','Line Chef','Shuffle Job version of the job. (uses staff)','Demo','demo dating'];
  titles.forEach((Job,i)=>{
    const id=`chart-job-${i+1}`;
    if(db.jobs.some(j=>j.id===id))return;
    db.jobs.push({id,client:owner.id,Job,mode:i<2?'regular':'shuffle',demoChart:true,
      Description:'Anonymous sample job for exploring the chart interface.',IsActive:true,
      JobContact:'Demo Contact',JobPhone:'000 000 000',JobEmail:'demo@example.test',
      StaffID:people[0].id,ReportType:'1',
      'job-selection':(i<2?applicants:people.slice(0,15)).map(p=>p.CalledName),
      'job-selection-ids':(i<2?applicants:people.slice(0,15)).map(p=>p.id)});
  });
  db.chartExamplesVersion=DEMO_VERSION;
  return true;
}

export function profilePercentages(weights) {
  if(!Array.isArray(weights)||weights.length!==4||weights.some(n=>!Number.isFinite(n)||n<0)) {
    throw new Error('Profile weights must contain four nonnegative finite numbers.');
  }
  const total=weights.reduce((a,b)=>a+b,0);
  return total?weights.map(n=>n/total*100):[0,0,0,0];
}
export function validateResults(data) {
  if(!data||!Array.isArray(data.rows))throw new Error('Results must contain rows.');
  for(const key of ['totals','dayTotals'])if(data[key])for(const part of ['green','red']) {
    const values=data[key][part];
    if(!Array.isArray(values)||values.length!==60||values.some(n=>!Number.isFinite(n)||n<0||n>100))throw new Error('Histogram values must contain 60 percentages.');
  }
  const ids=new Set();
  for(const row of data.rows) {
    if(!row.personId||ids.has(row.personId))throw new Error('Result person IDs must be unique.');
    ids.add(row.personId);
    profilePercentages(row.weights);
    for(const field of ['score','part'])if(!Number.isFinite(row[field])||row[field]<0||row[field]>100)throw new Error('Scores must be percentages from 0 to 100.');
    for(const field of ['months','days'])if(!Array.isArray(row[field])||row[field].length!==60||row[field].some(n=>!Number.isInteger(n)||n<0||n>16||n%10>6))throw new Error('Each timeline must contain 60 valid presentation codes.');
  }
  return data;
}

const profiles=[[31,16,31,22],[38,30,21,11],[33,20,31,16],[36,17,27,20],[47,29,17,7],
  [32,9,41,18],[31,11,23,35],[47,15,17,21],[34,15,22,29],[26,30,23,21],
  [62,0,31,7],[24,10,21,45],[0,40,60,0],[18,12,37,33],[32,11,26,31]];
const scores=[98,92,89,88,87,86,85,84,82,80,78,75,71,65,54];
const patterns=[
  '000001100000001000000111000000000000000111000000001000000000',
  '000321111111321111111111000000000000022222222333222222222222',
  '000010000000001221110000000001111100000000001111100000000001',
  '001000000000111110000000001111100000000000000000021111100000',
  '000000111000000001111100000000011000000000011111000000000001'
];
export function demoResults(job,people) {
  const red=Array.from({length:60},(_,m)=>[6,10,7,8,5,12,9,7,11,5,6,8][m%12]);
  return validateResults({illustrative:true,totals:{red,green:red.map(n=>100-n)},dayTotals:{red,green:red.map(n=>100-n)},rows:people.map((p,i)=>({personId:p.id,
    name:p.CalledName||p.FullName,weights:profiles[i%profiles.length],score:scores[i%scores.length],
    part:Math.max(12,scores[i%scores.length]-8),
    months:Array.from({length:60},(_,m)=>Number(patterns[i%patterns.length][m]||0)+((m+i)%7===0?10:0)),
    days:Array.from({length:60},(_,d)=>Number(patterns[(i+1)%patterns.length][d]||0)),
    years:Array.from({length:5},(_,y)=>(i+y)%4)
  }))});
}

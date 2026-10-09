// User-provided roster, transcribed from three overlapping screenshots on 2026-10-08.
// Middle initials omitted by request; written-out middle names retained.
// Called Name equals the listed name. Nicknames are notes, never calculation inputs.
export const BLENNERHASSETT_ROSTER_VERSION=2;
const entries=[
  ['Adam Dotson','28-09-1981'],
  ['Adrienne Blair','03-10-1996'],
  ['Alen Stull','24-02-1978'],
  ['Andrew Stolz','10-03-1993','Nickname reference: Andy.'],
  ['Anna Alabaugh','08-09-1963'],
  ['Anna Walker','22-04-2003'],
  ['Anthony Tammy','19-10-1961'],
  ['Ashlie Lang','04-02-1987','Nickname reference: Nikki.'],
  ['Ashleigh Harris','03-05-1985'],
  ['Ashley Perry','19-12-1983'],
  ['Ashley Daggett','24-04-1987'],
  ['Audrey Moodie','11-10-1976'],
  ['Austin Johnson','01-09-1996'],
  ['Bill Lowe','23-04-1996'],
  ['Bradly Johnson','29-06-1993'],
  ['Brenna Calvert','22-07-2005'],
  ['Brian Allen','26-01-1963'],
  ['Bryce Vicknair','06-04-1990'],
  ['Caroline Tebay','19-01-2000'],
  ['Carter Calvert','11-07-2002'],
  ['Catherine Paige Stauffer','08-07-1983','Nickname reference: Paige.'],
  ['Charlene Cain','19-02-1983'],
  ['Cindy Hopkins','02-06-1957'],
  ['Cody Sprouse','06-06-1990'],
  ['Craig DeBerry','26-02-1983'],
  ['Earl Morris','15-05-1946','Nickname reference: Butch.'],
  ['Elizabeth Mills','01-10-1960'],
  ['Ella Horton','19-05-2006'],
  ['Emily Croak','31-01-1960'],
  ['Era Corder','19-02-1975'],
  ['Ethan Perry','01-05-2007'],
  ['Felicia Kelley','21-08-1994'],
  ['Jane VanFossen','25-10-1970'],
  ['Jason Wyers','20-03-1980'],
  ['Jerry George','11-03-1977'],
  ['Jess Day','05-01-1982'],
  ['Jessica Robinson','10-11-1987','Nickname reference: Jess.'],
  ['Joel Butcher','09-09-2000'],
  ['Joseph Neville','05-06-1959','Nickname reference: Joe.'],
  ['Kathy Bush','20-11-1980'],
  ['Kelley Calvert','23-03-1974'],
  ['Kelsie Macomb','13-09-2003'],
  ['Kieran Swiger','22-08-1993'],
  ['Laura Death','24-04-1971'],
  ['Lee Eric Rector','20-07-1962','Management: co-owner with Wayne.'],
  ['Leightyn Harper','25-03-2002'],
  ['Marah Harper','07-12-2004'],
  ['Maranda Moore','26-10-1994'],
  ['Mariah Holmes','10-05-1996'],
  ['Marilyn Plum','22-10-1949'],
  ['Mark Barber','03-02-1965'],
  ['Meghan Souders','10-02-1993'],
  ['Michael Ludwig','13-05-1967'],
  ['Michael Wilson','24-06-1986'],
  ['Michele Jones','30-12-1980'],
  ['Nicole Bergeron','01-02-1997'],
  ['Richard Jarvis','12-11-1970'],
  ['Richard Kyle Kessell','28-12-1962','Nickname reference: Kyle.'],
  ['Robert Butler','11-01-1970'],
  ['Robin Silva','08-12-1958'],
  ['Ronald Shiflett','01-11-1974','Nickname reference: Ron.'],
  ['Ryan Betzel','14-12-1982'],
  ['Savannah Miller','19-02-2004'],
  ['Scott Kesselring','18-09-1962'],
  ['Shawn Earl Smith','15-11-1975'],
  ['Shawna Christy','09-09-1980'],
  ['Sherry Lynn Long','15-01-1971','Management: general manager.'],
  ['Susan Bayles','18-04-1954'],
  ['Susan Williams','26-10-1985'],
  ['Sutton Bossie','21-06-1998'],
  ['Tammy Gray','14-08-1969'],
  ['Tina Siers','21-04-1972'],
  ['Wayne Douglas Waldeck','27-03-1940','Management: co-owner with Lee.'],
  ['Wendy Ellison','14-11-1979'],
  ['William Koontz','26-05-1972'],
  ['Zachary Sterling','16-12-1968','Nickname reference: Zack.']
];
export const BLENNERHASSETT_STAFF=entries.map(([FullName,txtBirthdate,reference=''])=>({
  // Preserve IDs from the first local transcription when correcting spelling.
  id:'blenner-staff-'+FullName.replace('Audrey Moodie','Audrey Moode').replace('Richard Kyle Kessell','Richard Kyle Kessel').toLowerCase().replaceAll(' ','-'),client:'22',FullName,CalledName:FullName,txtBirthdate,
  IsActive:true,demo:false,NeedsReview:false,rosterSource:'User screenshots · 2026-10-08',
  Notes:`Imported from the supplied Blennerhassett staff screenshots. Middle initials omitted by request. Nicknames are reference only. ${reference}`.trim()
}));

function unchangedSample(p){
  if(p.client!=='22'||!p.demo||!/^chart-staff-\d+$/.test(p.id))return false;
  const i=Number(p.id.split('-').at(-1))-1;
  if(i<0||i>=85)return false;
  const first=['Amelia','James','Charlotte','Noah','Olivia','Henry','Isla','Theo','Sophie','Ethan','Grace','Oliver','Maya','Liam','Ella','Oscar','Lucy'];
  const last=['Morgan','Lewis','Bennett','Clarke','Hughes'];
  const name=first[i%first.length]+' '+last[i%last.length];
  const dob=`${String(i%25+1).padStart(2,'0')}-${String(i%12+1).padStart(2,'0')}-${1970+i%25}`;
  return p.FullName===name&&p.CalledName===name&&p.txtBirthdate===dob&&p.IsActive!==false&&
    (!p.Notes||p.Notes==='Fictional person and birthdate for the sample workspace.');
}
export function installBlennerhassettStaff(db){
  if(db.blennerhassettStaffVersion>=BLENNERHASSETT_ROSTER_VERSION||!db.clients.some(c=>c.id==='22'))return false;
  if(db.blennerhassettStaffVersion===1){
    for(const p of db.staff.filter(p=>p.client==='22'&&p.rosterSource==='User screenshots · 2026-10-08')){
      const source=BLENNERHASSETT_STAFF.find(e=>e.id===p.id);if(!source)continue;
      const oldName=p.id==='blenner-staff-audrey-moode'?'Audrey Moode':p.id==='blenner-staff-richard-kyle-kessel'?'Richard Kyle Kessel':source.FullName;
      if(p.FullName===oldName)p.FullName=source.FullName;
      if(p.CalledName===oldName)p.CalledName=source.CalledName;
      if(p.FullName===source.FullName&&p.CalledName===source.CalledName&&p.txtBirthdate===source.txtBirthdate)p.NeedsReview=false;
    }
    for(const j of db.jobs.filter(j=>j.client==='22'&&j['job-selection-ids']))j['job-selection']=j['job-selection-ids'].map(id=>[...db.staff,...db.applicants].find(p=>p.id===id)?.CalledName).filter(Boolean);
    db.blennerhassettStaffVersion=BLENNERHASSETT_ROSTER_VERSION;return true;
  }
  const removed=db.staff.filter(unchangedSample),removedIds=new Set(removed.map(p=>p.id)),removedNames=new Set(removed.map(p=>p.CalledName));
  // Retain a reversible archive and preserve edited sample/user-created records.
  db.sampleStaffArchive=[...(db.sampleStaffArchive||[]),...removed];
  db.staff=db.staff.filter(p=>!removedIds.has(p.id));
  const imported=BLENNERHASSETT_STAFF.map(p=>{
    const existing=db.staff.find(e=>e.client==='22'&&(e.id===p.id||(!e.demo&&e.FullName===p.FullName&&e.txtBirthdate===p.txtBirthdate)));
    if(existing)return existing;
    const record={...p};db.staff.push(record);return record;
  });
  for(const j of db.jobs.filter(j=>j.client==='22')){
    if(removedIds.has(j.StaffID))j.StaffID='';
    if(removedIds.has(j.ReferencePersonID))delete j.ReferencePersonID;
    if(j['job-selection-ids']){
      j['job-selection-ids']=j['job-selection-ids'].filter(id=>!removedIds.has(id));
      j['job-selection']=j['job-selection-ids'].map(id=>[...db.staff,...db.applicants].find(p=>p.id===id)?.CalledName).filter(Boolean);
    }else if(j['job-selection'])j['job-selection']=j['job-selection'].filter(name=>!removedNames.has(name));
    if(j.id==='chart-job-3'&&j.demoChart){
      j.Job='The Blennerhassett · Staff compatibility';j.Description='Staff roster from the supplied screenshots.';
      j['job-selection-ids']=imported.map(p=>p.id);j['job-selection']=imported.map(p=>p.CalledName);
      j.demoChart=false; // A new reference must be selected; never map a fictional manager to a real employee.
    }
  }
  db.blennerhassettStaffVersion=BLENNERHASSETT_ROSTER_VERSION;
  return true;
}

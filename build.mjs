import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import './compile-engine.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const output=path.join(root,'dist');
const files=[
  'index.html','app.js','charts.js','compatibility.js','compatibility-view.js','pattern-indicators.js','personal-chart.js','person-report.js','report-descriptions.js','timeline-sheet.js','chart-data.js','blennerhassett-staff.js','world-leaders-staff.js','pmei.js','app.css','design.css','timeline-sheet.css','workspace.js','tutorial.js','icons.js','assets/chart-engine.js','templates.json','presets.json',
  'assets/source.css','assets/fontawesome.woff2',
  'assets/icons/staffprofiler6_white.svg'
];
// Read and validate everything before replacing the generated output.
const contents=await Promise.all(files.map(file=>fs.readFile(path.join(root,file))));
for(const filename of ['templates.json','presets.json']) {
  JSON.parse(contents[files.indexOf(filename)].toString('utf8'));
}
if(path.resolve(output)!==path.resolve(root,'dist') || path.dirname(output)!==root) {
  throw new Error('Build output must be the project dist directory.');
}
await fs.rm(output,{recursive:true,force:true});
for(let i=0;i<files.length;i++) {
  const destination=path.join(output,files[i]);
  await fs.mkdir(path.dirname(destination),{recursive:true});
  await fs.writeFile(destination,contents[i]);
}
console.log(`Built ${files.length} static files in dist. No environment variables required.`);

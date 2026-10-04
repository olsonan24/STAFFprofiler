import {calculatePMEI} from '../../pmei.js';
import {composition} from '../../personal-chart.js';
import {createChartWorkspace} from '../../charts.js';
import {demoResults} from '../../chart-data.js';

const people = [
  {id: 'fixture-a', client: 'test', FullName: 'MMM AAAAAAA BBBBBB PP', CalledName: 'Fixture A · 3 / 7 / 6 / 2', txtBirthdate: '01-01-1970'},
  {id: 'fixture-b', client: 'test', FullName: 'MM BBBBBBBBBBBB PPPPPP', CalledName: 'Fixture B · 2 / 0 / 12 / 6', txtBirthdate: ''},
  {id: 'fixture-empty', client: 'test', FullName: '', CalledName: 'Missing birth name', txtBirthdate: ''}
];
document.querySelector('#fixtures').innerHTML = people.slice(0, 2).map(person => `<section style="margin-bottom:24px"><h3>${person.CalledName}</h3><p>${person.id === 'fixture-a' ? 'Expected: 16.67% / 38.89% / 33.33% / 11.11%' : 'Expected: 10% / 0% / 60% / 30% · Birthdate deliberately missing'}</p><div style="width:360px;max-width:100%">${composition(calculatePMEI(person.FullName))}</div></section>`).join('');
const job = {id: 'fixture-job', Job: 'PMEI verification job', mode: 'shuffle', StaffID: people[0].id, ResultData: demoResults({}, people)};
const root = document.querySelector('#root');
const charts = createChartWorkspace({
  db: {activeClient: 'test', staff: people, applicants: []}, root,
  modal: html => {document.querySelector('#dialogs').innerHTML = html;},
  closeDialog: () => {document.querySelector('#dialogs').innerHTML = '';},
  go: () => {}, notify: () => {}, visible: () => people,
  esc: value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
});
charts.render(job);
root.addEventListener('click', event => charts.handleClick(event));
document.querySelector('#dialogs').addEventListener('click', event => {
  if (event.target.closest('[data-close]')) document.querySelector('#dialogs').innerHTML = '';
  else charts.handleClick(event);
});

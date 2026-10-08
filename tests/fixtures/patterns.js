import {createChartWorkspace} from '../../charts.js';
const people=[
  {id:'jan',client:'test',FullName:'Alex Jordan Smith',CalledName:'January birthday',txtBirthdate:'01-01-1970'},
  {id:'march',client:'test',FullName:'Amelia Morgan',CalledName:'March birthday',txtBirthdate:'01-03-1970'},
  {id:'june',client:'test',FullName:'Peter Vaughan',CalledName:'June birthday',txtBirthdate:'25-06-1970'},
  {id:'missing',client:'test',FullName:'Sam Taylor',CalledName:'Missing birthdate',txtBirthdate:''}
];
const root=document.querySelector('#root');
const charts=createChartWorkspace({db:{activeClient:'test',staff:people,applicants:[]},root,
  modal:html=>document.querySelector('#dialogs').innerHTML=html,
  closeDialog:()=>document.querySelector('#dialogs').innerHTML='',
  go:()=>{},notify:()=>{},visible:()=>people,
  esc:v=>String(v??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')});
charts.render({id:'patterns',Job:'Personal chart patterns',mode:'shuffle',StaffID:'jan','job-selection-ids':people.map(p=>p.id)});
root.addEventListener('click',event=>charts.handleClick(event));
document.querySelector('#dialogs').addEventListener('click',event=>{if(event.target.closest('[data-close]'))document.querySelector('#dialogs').innerHTML='';else charts.handleClick(event)});

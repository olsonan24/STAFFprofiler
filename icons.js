const paths={
  overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  clients:'M3 21V5h12v16 M15 10h6v11 M7 9h4 M7 13h4 M7 17h4 M1 21h22',
  staff:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-3.87 M15 3.13a4 4 0 0 1 0 7.75 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  applicants:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M20 8v6 M17 11h6',
  jobs:'M3 7h18v14H3z M8 7V3h8v4 M3 12h18 M10 12v3h4v-3',
  users:'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11 M9 12l2 2 4-4',
  account:'M20 21v-2a7 7 0 0 0-14 0v2 M17 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  help:'M12 16h.01 M9 8a3 3 0 0 1 6 0c0 2-3 2-3 5 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  arrow:'M4 12h16 M14 6l6 6-6 6',plus:'M12 5v14 M5 12h14',search:'M21 21l-6-6 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  edit:'M12 20H4V12 M16 3l5 5-11 11-5 1 1-5z M14 5l5 5',copy:'M9 9h12v12H9z M15 9V3H3v12h6',trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
  chart:'M4 3v18h17 M8 15l4-5 4 3 5-7',play:'M9 6l9 6-9 6z',close:'M6 6l12 12 M18 6 6 18',menu:'M3 6h18 M3 12h18 M3 18h18',
  logout:'M9 3H3v18h6 M9 12h12 M16 7l5 5-5 5',check:'M5 12l4 4L19 6',calendar:'M3 5h18v16H3z M3 10h18 M7 2v6 M17 2v6',chevron:'M9 5l7 7-7 7',spark:'M12 3v18 M3 12h18 M6 6l12 12 M6 18 18 6',shuffle:'M3 5h3l12 14h3 M3 19h3L18 5h3 M18 2l3 3-3 3 M18 16l3 3-3 3',book:'M12 5s-4-3-10-1v16c6-2 10 1 10 1s4-3 10-1V4c-6-2-10 1-10 1v16'
};
export const icon=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.chart}"/></svg>`;
export const initials=name=>String(name||'?').trim().split(/\s+/).map(s=>s[0]).slice(0,2).join('').toUpperCase();

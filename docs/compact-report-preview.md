# Year and month report previews

Collected all 629 populated entries from Peter Vaughan's Staff Profiler editor on 10 October 2026. Missing pink/red cells were excluded; all other populated cells were read from the displayed editor. Source text, corrected text, source URLs, and hashes are preserved in `compact-report-narrative-audit.json`.

| Period | Section | Source | Calculation | Entries |
| --- | --- | --- | --- | ---: |
| Year | How they are feeling this year | Stack - Mini Ess | PYE / ess | 114 |
| Year | How they should approach their work for best results | Stack - Mini Com | COM / com | 114 |
| Year | Circumstances they have to deal with | Stack - Mini PY | PY / py | 111 |
| Month | Predictive Drivers | Scanner - Personal Month Essence | PME / pme | 114 |
| Month | How they should approach their work for best results | Personal Month Combiner | MCOM / mcom | 65 |
| Month | Monthly Projections | Scanner - Personal Month | PM / pm | 111 |

The nine full report sections retain their existing descriptions. The timeline uses the new compact catalogue. Exact compound values take priority; fallback follows only the actual reduction trail. Calendar months are calculated individually using the canonical engine. Colors, birthday leaves, and annual bands reuse `pattern-indicators.js`.

Hover or keyboard focus opens a temporary preview. Clicking pins the selected year or month. The close button or Escape dismisses it. Other tile hovers and outside clicks do not replace or close pinned text. A deliberate click on another tile changes the selection. Report returns from Other insights and print preview preserve the pinned period and explored range.

Temporary previews are at most 420px wide and 230px high, with a one-line excerpt for each section. They sit wholly above or below the selected tile with a 12px gap and disappear when the report scrolls. Clicking expands the same complete descriptions into the pinned, independently scrollable reading panel. Preview excerpts change presentation only; no saved paragraphs are removed. Browser verification confirmed a 420×230px preview clear of the focused month, dismissal on Page Down, and full March 2026 text on click with working close controls.

All complete corrected entries are available in the administrator's Other insights library. Personal previews retain the existing distinction between personal interpretations and full source reference: explicit mental-health claims are kept in source reference rather than inferred about a named person. Every original source paragraph remains in the complete catalogue.

Validation: 111 automated tests passed, syntax checks passed, and the production build includes both new modules. Browser checks covered exact month selection, annual section order, close behavior, pinned range navigation, and returning from the complete reference library.

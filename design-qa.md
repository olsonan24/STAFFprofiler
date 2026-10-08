# Recreation QA

Final result: passed for the local administrative interface and setup workflows.

The dashboard, navigation, captured entry forms and job chooser were inspected against source screenshots and rendered markup. The original stylesheet, logo, inline network artwork and icon font are stored locally. Form saving, client scoping, reloading, job selection, user settings and delete/undo were exercised in the browser. No browser error entries were reported.

Two defects were corrected: icon encoding and mobile dialog stacking. Dialog Close was rechecked after the stacking correction. Narrow layout was observed at an effective 434 CSS pixels; the in-app browser did not apply the requested 390-pixel layout exactly. No horizontal DOM overflow was observed at the effective width. Exact device testing at 390 pixels remains unverified.

Known deliberate differences: static network artwork, wrapping mobile navigation, anonymous demo users, local-only storage, demo authentication, and disabled server-dependent results and credential changes. Backend calculation, report, PDF, email and production access-control parity is not claimed.

## GitHub and Vercel build verification

On 2026-10-03, a clean `npm ci`, syntax checks and the static build passed using Node.js 24.15.0. All eight published assets were served successfully with their correct content types. Root, `/clients` and `/jobs` returned the application entry point. The built output was opened in the browser; demo sign-in, Clients navigation and a direct reload of `/clients` succeeded, with no browser error entries. The repository configuration points Vercel at the same `dist` output and supplies the application route fallback. These checks validate the local deployment artifact; they do not assert that a Vercel deployment has been created.

## Chart extension

The follow-up adds ten published files in total, including two chart modules. Browser checks covered Clients → select The Blennerhassett → five active jobs → open shuffle results; 15 anonymous rows and five-year timelines; daily mode with 60 cells per row; the person action menu; personal chart slider through position 254; report section expansion; shuffle blueprint selection clearing score bars; reset to sample results; staff edit navigation without saving; and regular jobs showing three applicants with no reshuffle action. Automated checks cover one-time migration preserving existing records, no resurrection of deleted examples or clients, valid percentage widths, and rejection of malformed result data.

The original site login failed during this follow-up. Private-window shortcuts did not provide a controllable private tab. The new result interactions are reconstructed from the supplied screenshots and captured frontend source, with local browser verification. Live interaction parity on the original result screens remains unverified. All sample numbers are labelled illustrative, personal calculated values remain blank, and reports contain no fabricated interpretations.

The chart release deployed successfully through the existing GitHub/Vercel integration. On the live production alias `https://staffprofiler.vercel.app/`, demo login, client selection, five-job navigation, opening the shuffle chart and reloading its nested results URL succeeded. The rendered chart contained 15 people and 900 monthly cells; no browser error entries were reported. At the effective 1280-pixel viewport, the document width was 1265 pixels, with no page overflow. The captured live preview is included in `docs/chart-preview.jpg`.
# Redesign verification — 2026-10-03

- Rebuilt all top-level pages, persistent navigation, client selection, lists, forms, dialogs, job results, and personal charts in the forest/ivory design system. Added search, explicit record actions, selection filtering, responsive navigation, and reduced-motion support.
- Completed all ten tutorial steps and verified return to the starting page and client.
- Verified client → jobs → open job; monthly/daily switching; person menus; chart year controls; month calculation details; people and chart searches; new person creation and calculated chart output.
- Verified job copy, selection changes, save, refresh persistence, delete, and Undo using temporary local records. Verified account view and user permission presets across tabs.
- Reviewed desktop and phone layouts, including the mobile menu, forms, and intentionally scrollable charts. No full-page horizontal overflow was observed. Latest browser console check reported no errors.
- All 11 data/calculation checks pass, including pinned source hashes, 66/34 raw arithmetic, full reduction trails, monthly carry rules, date validation, source age convention, and year boundaries. Static build passes with no environment variables.
- Source identity data in the demo is fictional. Personal values are calculated; matching scores, colours, and aggregate bars remain illustrative. Original Zelensky inputs and matching formulas are not verified. Narrative reports, PDFs, shared persistence, and production account services remain pending.

## PMEI composition verification — 2026-10-03

- Added one canonical full birth name calculation independent of birthdates. Removed the job-results fallback to sample profile weights. Preserved existing pill styles, colors, order, matching fixtures, tutorial, and all eight vendor source hashes.
- All 18 automated data/calculation checks, syntax checks, and the 17-file deployment build pass. New tests cover every A–Z letter, counts rather than digit sums, both requested fixtures, count/percentage invariants, ignored punctuation and case, empty names, full birth name versus called name, and unrounded rendered width attributes.
- Browser verification used the production composition and job-results components in `tests/fixtures/pmei.html`. At 360 CSS pixels, 3/7/6/2 rendered approximately 60/140/120/40 pixels; 2/0/12/6 rendered exactly 36/0/216/108 pixels. Both job rows also used the same exact width attributes at the existing 78-pixel size. Browser layout quantization stayed below 0.05 percentage points; Mental in the second fixture was exactly zero pixels. Its birthdate was deliberately absent. A missing name rendered four zero-width segments instead of sample values.
- Verified local demo sign-in, client selection, opening shuffle results, personal chart values and next-year controls, switching monthly/daily modes, and tutorial steps 1/2 with Exit restoring the starting results page. No browser error entries were reported. Screenshot: `docs/pmei-verification.jpg`. The fixture creates no persisted records and is excluded from `dist`.
- Restarted the loopback preview at port 4186 from the actual Git repository after discovering the previous process served an older copy.

## LFS personal sheet verification — 2026-10-03

- Replaced the compact annual/monthly tables with the LFS identity → 30-year → 36-month → 80-year continuous sheet. Retained original letter/digit colours and used forest/ivory surfaces, borders, selection outlines and controls. Added complete-sheet fit, reading enlargement, independent chart-size and age controls, and month selection.
- Preserved five LFS presentation sources byte for byte at commit `463d8919faae0210a47eb16395285652c247b993`, with a separate presentation manifest. The eight arithmetic sources and prior PMEI composition logic are unchanged.
- All 24 automated checks pass, including source hashes, exact LFS screen palette, layout structure, letter sequences, numeric roots, full compound tooltips, selected-month markup, and first/last selectable years. Syntax checks and the 19-file static build pass.
- The user inspected the local preview and confirmed the layout with a screenshot, then requested publication. Removed the “AD” suffix from monthly year labels at their request. Automated browser interaction checks were unavailable because automatic approval review rejected selecting the preview tab with a URL-protocol restriction. `tests/fixtures/personal-chart.html` uses a fictional three-part name without saving any records.
- Corrected the vowel-number/name alignment: both rows now share the same monospace size and preserve all character spaces without wrapping. The source vowel sequence and total are unchanged; individual digits align only above A, E, I, O and U.

## Personal timeline indicators — 2026-10-04

- Applied the user's annotated screenshot rules to canonical chart values: red/yellow/green cells, birthday-month leaf shapes, and orange annual PY bars. Full reduction trails trigger 11/13/16, as confirmed by the user. Reduced-digit yellow comparisons and inclusion of monthly equivalents are documented assumptions.
- Selected people now render personal timelines without supplied matching results; unavailable identities remain neutral. Blueprint changes preserve personal indicators and clear matching scores/aggregates.
- All 29 automated checks pass, including full compound triggers across all six fields, red priority, mirrored digits, orange PY-only triggers, January/March/June/December shape boundaries, unavailable inputs, score-free jobs, and monthly/daily/blueprint rendering. Vendor arithmetic and presentation hash checks pass.
- Browser verification in the non-persisted `tests/fixtures/patterns.html` rendered 240 cells: 122 red, 22 yellow, 36 green and 60 unavailable. Twenty-four orange cells rendered the expected orange pseudo-element. Clicking a PY 11/2 month showed its actual trigger explanation and all calculation details. No browser console errors were reported. Preview includes January, March and June birthdays plus a missing-birthdate row.

## Compact chart values and split annual bars — 2026-10-04

- Simplified job timeline hover to PYE, COM and PY with brief annual bar labels. Removed formula strings from job dialogs, personal-chart value panels and sheet tooltips.
- Added independent PYE red bars above the row and PY red bars below for 11/13/16 in the full trail; PY root 9 retains an orange bar below. The requested PYE 38/11/2, COM 51/6, PY 13/4 example is covered exactly.
- All 30 tests, syntax checks and deployment build pass. Browser verification on the actual shuffle job found no formula text in 900 timeline tooltips and verified 84 top red, 120 bottom red and 96 bottom orange cells. Keyboard focus displayed the compact tooltip. No browser console errors were reported. Screenshot: docs/short-chart-hover.png.
## User-approved compatibility model - 2026-10-08

- Implemented the supplied directional scoring specification, replacing illustrative job-result scores with calculated Whole/Called Name bars and seven-position compatibility.
- Verified both directions, all 81 matrix entries, all 42 cross-layer pairs, 0.7914 normalization, weighted/mutual results, missing-field handling, cache invalidation, ranking and persistent repeated shuffling. All 39 tests, syntax checks and the 22-file deployment build pass.
- In the actual local job, Amelia -> Oliver -> Amelia shuffles changed scores and ranking while preserving every common person's chart cells. The former reference appeared and the new reference was excluded. Reference and sorting survived reload; daily/monthly modes, seven-row details and the 49-entry advanced grid worked. No browser errors or desktop page overflow were observed.
- The summary graph uses each person's overall weighted directional score and updates with the reference. Relationship descriptions are excluded at the user's request. See `docs/compatibility-implementation.md` and `docs/lettrology-shuffle.png`. No deployment performed in this update.

## Weighted Called and Whole bars - 2026-10-08

- Applied the user's exact additive 75/15/5/5 Called and 75/10/7/4/2/2 Whole formulas, independent of the unchanged seven-position overall formula. Both coefficients sum to one, and each direction uses reference-first matrix lookups.
- Right-hand bars and ranking now use the weighted name-centered results. Direct lookups remain in advanced details. Labels use one decimal; fills retain full precision. Missing required operands disable only the affected bar.
- All 42 tests, syntax checks and the 22-file build pass. Tests verify independently calculated fixtures, reverse direction, unchanged overall scores and weights, all missing-operand cases, precise widths and rounding, and every rendered bar and ranking after repeated shuffles.
- Browser verification on the actual local job: Sophie -> Oliver -> Sophie changed twelve shared people's bars, kept all personal chart cells identical, ranked weighted Whole descending and reproduced the original overall graph values. Advanced details retain raw lookup scores. Screenshot: docs/weighted-name-bars.png. Changes remain local.

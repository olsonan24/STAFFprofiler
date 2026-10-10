# Company pressure continuation — 9 October 2026

## Repository and request

- Work only in `C:\Users\olson\OneDrive\Documents\Reverse Skill\work\staffprofiler-recreation\repository`.
- GitHub: https://github.com/olsonan26/STAFFprofiler — main.
- Local preview: http://127.0.0.1:4186. Hosted app: https://staffprofiler.vercel.app/.
- Read the entire original user request: `C:\Users\olson\.codex\attachments\9eaaed76-763a-4854-8a43-385e57c7b531\Pasted text.txt`.
- The user authorizes implementing, testing, and pushing both the pressure upgrade and the reference-section wording change.

## Saved state

The local starting point was 079b782 (report year explorer, report return navigation and print styling). During checkpoint push, GitHub contained eight newer commits through de98a52. They were fetched and preserved with a successful rebase, without force-pushing.

Those newer remote commits already integrate a pressure dashboard, selected-month person reports, individual monthly pressure percentages, graph alignment, deployed assets, and a printable company report. Inspect the actual current code before changing anything; do not replace those features with another parallel dashboard.

Files already used by the application: `pressure-index.js`, `pressure-dashboard.js`, `pressure-dashboard.css`, `company-report.js`, `flagged-month-report.js`, and integrations in `charts.js`, `build.mjs`, `index.html`, and `package.json`.

This session saved an **unintegrated draft** in `pattern-pressure.js` and `pressure-view.js`, plus `tests/pattern-pressure.test.mjs`. These draft modules are not imported by the production page or included in the static build. Consolidate useful work into one production aggregation layer rather than maintaining two independent systems.

The requested sentence is removed in the current `person-report.js`; the reference text is now “Complete original interpretations for general reference.” Full reference descriptions remain preserved.

## Material scoring discrepancy to resolve

The original pasted request specifies highest applicable severity per person, with green 0, yellow 25, red 100 and legitimate orange 65. Company pressure is the sum of individual severity scores divided by the eligible population. It explicitly requires 75 red + 15 yellow + 10 green = 78.75%.

However, the newer integrated `pressure-index.js` uses **active monthly red channels / 3 × 100** for red people (one channel 33.33, two 66.67, three 100), yellow 25, and green 0. Annual PYE/PY bands remain context and do not contribute. This is materially different from the pasted requirement. Preserve newer work and investigate any subsequent user decisions before deciding which model to use; do not claim the original formula is already satisfied merely because tests pass.

The unintegrated draft uses maximum applicable severity, including annual PYE/PY red bands and the PY-9 orange band, while keeping the monthly fill separate. Annual COM is inspectable but not itself a pressure alert. No critical/dark-red category exists in the inspected model.

## Canonical calculation boundary

- `engine-adapter.ts` / generated `assets/chart-engine.js` reuse preserved engines under `vendor/lfs`.
- `pattern-indicators.js`: `patternIndicator`, `annualBars`, `timelineCalculations`, `compoundAlert`.
- Monthly fill: PM / PME / MCOM reductions containing an exact stage 11, 13, or 16; yellow mirrored roots; green otherwise.
- Annual bands: PYE red, PY red, or PY-root-9 orange. These do not change monthly fill.
- Missing or unverified identity data is unavailable, never a fabricated green contribution.
- No canonical daily alert engine was found. Existing Daily timeline repeats monthly parent values; do not present those as independent daily calculations.
- Preserve directional compatibility, independent Whole/Called weighted green bars, PMEI full-birth-name composition, person reports and existing roster data.

## Remaining verification and integration

Audit every pasted requirement against the current integrated implementation, particularly: selected population/reference handling, deduplication, missing/excluded audit records, any supported month/year navigation, newly flagged/increased/decreased/group-by-warning filters, consecutive-month boundaries, exact two-decimal example display, daily separation, and performance with hundreds/thousands of records.

Run browser checks for graph/timeline month alignment and horizontal scrolling, drill-down/report return navigation, filters, compatibility shuffling, responsive layout, and print preview. Do not assert production readiness from calculation tests alone. Check existing UI before implementing additional changes because remote work has significantly advanced it.

Validation after rebase: `npm run check`, `npm test` (98 tests), `npm run build` (31 static files), and `git diff --check` passed. The merged dashboard has **not** been visually verified in this session. No new performance test for thousands of records has been run in this session.

GitHub push authentication: use the existing `olsonan26` gh account token temporarily as `GH_TOKEN` with `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin main`; restore the prior environment value afterwards. Never print or persist the token. Fetch before pushing, preserve remote changes, verify remote SHA equals local HEAD, and report only verified results.

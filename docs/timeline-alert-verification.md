# Timeline alert correction — 8 October 2026

The defect was alert classification and presentation, not a frozen monthly calculation. The existing engine already calculates each calendar month separately. Job results previously painted months red for a standalone reduced 9 in PY, annual COM or MCOM, and mixed annual PYE/PY/COM alerts into the monthly fill. Hover showed only annual values, hiding legitimate monthly triggers.

## Corrected behavior

- Monthly fills and three small source-specific strips use PM, PME and MCOM only. Each strip owns its calculation.
- Annual PYE and PY keep their separate top and bottom bands. An annual COM compound can mark its own COM row in the personal sheet, but cannot repaint monthly values.
- Exact numeric 11, 13 and 16 stages qualify. A root 2, 4, 7 or 9 alone, or the substring in 113, does not qualify. Reduction stages retain their digit inputs. Authentic ordered sum operands are retained; unrelated chart values are never paired.
- All qualifying stages are collected instead of relying on the upstream first-marker convenience field.
- Original name-cycle digits, number text colors, leaf shapes and chart geometry remain. ESS is displayed as PYE. CM remains Calendar Month; MCOM is Monthly Combiner.
- The previously requested orange PY-root-9 cycle band remains a separate cycle marker; it is not a red compound alert.
- Hover displays compound values and alert sources, without displaying full arithmetic. Calculation records retain person, source, inputs, raw total, full trail, root, original formula, marker stages and applicable dates internally.

## Canonical arithmetic verified in the repository

All sums preserve the unreduced total and every digit-sum reduction stage.

| Calculation | Existing canonical formula |
|---|---|
| CY | Digit sum of calendar year, then reduction |
| PY | Birth day + birth month + CY root |
| PYE (`ess` internally) | Sum of ordinal A=1…Z=26 values of the active name-cycle letters |
| Annual COM | PYE raw + PY raw |
| PM | PY root + reduced Calendar Month (Jan–Sep 1–9; Oct–Dec 1–3) |
| PME | PYE root + PM active value |
| MCOM | PME active value + PM active value |

PM active uses its raw value when its authentic trail contains a canonical power; otherwise its root. MCOM carries PME raw only for 11, 22 or 33; otherwise its root. These upstream carry rules were preserved, not replaced with a guessed formula. Upstream 22/33 carry values are not new alert markers.

The verified engine stores annual states by calendar year: January 1 to the next January 1. Non-January birthdays use the source's prior-age letter convention for that calendar state; the birthday leaf shape does not change this boundary. Monthly records span the first of their month to the first of the next month. All recorded end dates are exclusive. Daily mode uses the correct parent month's calculations. December crossover receives the actual next annual state.

Source files inspected: `vendor/lfs/core/lettrology-engine/annualEngine.ts`, `monthlyEngine.ts`, `compoundTrail.ts`, and `engine-adapter.ts`. No canonical engine source was changed.

## Actual application calculation table

Oliver Lewis, record `chart-staff-12`, birthday 12-12-1981. This is an existing fictional sample-workspace record, not an invented verification identity or a claim about a real person. Values below are actual engine outputs. July 2026–June 2027 includes the verified annual boundary. Every slash-separated value includes its complete compound trail.

| Month | PY | PYE | PM | PME | MCOM | Marker and source | Expected red indicator |
|---|---|---|---|---|---|---|---|
| Jul 2026 | 25/7 | 21/3 | 14/5 | 8 | 13/4 | 13 — MCOM | Monthly MCOM only |
| Aug 2026 | 25/7 | 21/3 | 15/6 | 9 | 15/6 | None | None |
| Sep 2026 | 25/7 | 21/3 | 16/7 | 19/10/1 | 17/8 | 16 — PM | Monthly PM only |
| Oct 2026 | 25/7 | 21/3 | 8 | 11/2 | 19/10/1 | 11 — PME | Monthly PME only |
| Nov 2026 | 25/7 | 21/3 | 9 | 12/3 | 12/3 | None | None |
| Dec 2026 | 25/7 | 21/3 | 10/1 | 4 | 5 | None | None |
| Jan 2027 | 26/8 | 28/10/1 | 9 | 10/1 | 10/1 | None | None |
| Feb 2027 | 26/8 | 28/10/1 | 10/1 | 2 | 3 | None | None |
| Mar 2027 | 26/8 | 28/10/1 | 11/2 | 12/3 | 14/5 | 11 — PM | Monthly PM only |
| Apr 2027 | 26/8 | 28/10/1 | 12/3 | 4 | 7 | None | None |
| May 2027 | 26/8 | 28/10/1 | 13/4 | 14/5 | 18/9 | 13 — PM | Monthly PM only |
| Jun 2027 | 26/8 | 28/10/1 | 14/5 | 6 | 11/2 | 11 — MCOM | Monthly MCOM only |

Neither annual PY nor PYE qualifies in these twelve months, so no annual red band is expected. Annual COM is 46/10/1 in 2026 and 54/9 in 2027. Its root 9 in 2027 does not create a red alert.

The original May 2026 screenshot is specifically covered: PYE 21/3, annual COM 46/10/1, PY 25/7, PM 12/3, PME 6 and MCOM 9. No compound alert qualifies. Its normal mirrored-digit color is yellow.

## Validation

Final checks: 48 tests passed, zero failed; syntax checks passed; production build passed with 22 static files. These checks were completed locally before publication.

Automated coverage verifies full 12-month arithmetic against an independently checked fixed table; actual two-year changes; all specified ordered pairs through canonical sum functions; retained compound stages; standalone-root and substring false positives; annual band independence; single and consecutive monthly row indicators; two identities and changed input invalidation; leap and December/January boundaries; source terminology; and existing rendering, compatibility, shuffle, PMEI and pinned-source regressions.

There is no monthly result cache in the calculation adapter: each person/year rebuild creates its own states and twelve months. The separate compatibility identity cache already has name/date invalidation tests.

Browser inspection verified 840 visible monthly cells: zero disagreement between a red fill and an actual monthly qualifying trail; 487 source-specific monthly markers across 402 red months. It verified the May screenshot case, daily parent-month alignment, independent personal rows, year navigation, month selection, chart-size slider, age slider and return to Today.

The remaining red cells have authentic PM/PME/MCOM compounds; their presence is not a display defect. This implements the supplied numerical rules without asserting that the rules measure someone's real life circumstances.

No unresolved arithmetic rule prevented this correction. The calendar-year and compound-carry conventions above are verified existing source behavior, not a newly chosen interpretation.

Files changed: `pattern-indicators.js`, `charts.js`, `timeline-sheet.js`, `personal-chart.js`, `design.css`, `timeline-sheet.css`, `tests/pattern-indicators.test.mjs`, `tests/timeline-sheet.test.mjs`, `tests/timeline-alerts.test.mjs`, and this report.

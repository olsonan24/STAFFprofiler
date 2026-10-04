# Personal calculations and job matching

Personal charts use the preserved LFS-SOFTWARE arithmetic sources at commit `463d8919faae0210a47eb16395285652c247b993`. The legacy student Report supplies identity values; the annual and monthly engines supply time maps, as in LFS's own chart view. Source hashes are verified by the test suite.

Staff Profiler's **PYE** label maps to LFS **ESS**. Annual essence sums the ordinal values of currently active name letters (A=1 through Z=26), preserving raw totals and complete reductions. PY adds birth day, birth month, and reduced calendar year. The tooltip displays raw values as **PYE / PY**, with reductions and arithmetic available in the calculation dialog. `66/34` means two distinct raw values: 66 reduces to 66/12/3 and 34 to 34/7. A person's actual pair depends on full birth name, birthdate, and selected year; the original Zelensky account record has not been imported or validated.

The adapter requires a valid nonfuture birthdate in DD-MM-YYYY or DD/MM/YYYY and a name normalised to A-Z words. It prevents the upstream parser's invalid-date fallback. Legacy Report receives DD/MM/YYYY; the annual core receives ISO YYYY-MM-DD to prevent ambiguous slash dates swapping day and month. Annual letter age follows the source's January calendar convention. The chart supports birth year through 254 years after birth.

The full personal sheet follows the pinned LFS `StudentTimeline` wrapper and `Timeline` / `ReportIdentity` renderers. Its 30-column annual range starts at max(0, selected calendar age − 14); its 80-column extended range starts at max(0, selected calendar age − 40). Letter rows come from the preserved student's `Report.getYearSet`, including its initial birth placeholder. Numeric annual rows show the canonical engine's reduced ESS, COM, PY and CY; monthly rows show reduced ESS, PME, MCOM, PM, calendar-month initials and PY across the previous, selected and following year. This retains LFS's distinction between student letter cycles and the annual engine's calendar convention. Full compound trails and arithmetic remain available as tooltips and expanded details. The extended sheet may display ages past 254, while focus controls retain the existing birth-to-254 selection limit. Pre-birth monthly values remain unavailable.

Chart text colours are preserved exactly: black `#07111c`, red `#d60000`, blue `#153dd1`, cyan `#008ea1` and green `#078a24`. Annual letter rows and separator dots are red; ESS/PY are blue, COM cyan and CY green. Monthly ESS/PY are red, PME/PM blue, MCOM cyan and calendar-month initials green. Staff Profiler branding applies to the surrounding sheet, titles and controls.

P/M/E/I composition uses the full birth name's A–Z letter occurrences with Pythagorean values: Physical 4/5, Mental 1/8, Emotional 2/3/6, Intuitive 7/9. `calculatePMEI` in `pmei.js` ignores capitalization, spaces, hyphens, apostrophes, punctuation, and other non A–Z characters. Each letter contributes exactly one count to one plane; an invariant checks that the counts sum to the number of name letters. Each width is count / total letters × 100, without rounding. Only tooltip/detail text is rounded. Zero counts have zero width; no eligible letters produces an empty pill with an unavailable label.

Composition depends only on `FullName`, never `CalledName`, birthdate validity, result weights, blueprint selection, Genius Factor, cross-matching, or experimental Influence rules. The personal-chart adapter and job-results view consume the same calculation. Annual and monthly values retain their existing identity validation and preserved LFS sources. Equivalence to the original private Staff Profiler T1-T4 values is not yet verified. Source flags are not used for criminology interpretations or employment conclusions.

## Separate matching-result contract

`chart-data.js` supplies explicitly illustrative matching examples. It does not compute compatibility scores or hiring recommendations. New jobs show an empty matching state until supplied results exist. Personal charts remain available from people lists independently.

A job's optional `ResultData` object accepts:

- `rows`: unique personId, display name, four nonnegative weights, score and part percentages, 60 monthly codes, and 60 daily codes.
- `totals` and `dayTotals`: green and red arrays of 60 finite percentages from 0 through 100.
- `illustrative`: whether these are sample values.

Each code is an integer 0–16 with final digit 0–6. Codes above 9 receive rounded cells. Score bars preserve full and partial percentages. The timeline covers five years centred on the current year; daily mode covers today minus 30 days through today plus 29 days. Daily tooltips show the corresponding month's personal values; no personal-day formula is claimed.

Row weights remain accepted for compatibility with the result-data format, but the composition pill always uses the linked person's full birth name. It never falls back to illustrative result weights when personal chart inputs are incomplete.

The original frontend's colours and bars establish presentation rules, not the matching algorithm. Its T1-T4/TT relationship, Score/Part formulas, monthly and daily matching codes, annual matching bands, aggregate bars, and reference-person rescoring still require an authoritative formula and a small input/output fixture.

**Reshuffle to this person** changes the preview blueprint and clears matching colours and score bars until scoring is available. Reset preview restores the sample. It neither invents recalculated scores nor calls the original service.

Report menus display calculated numeric values. Narrative text and PDF generation remain pending.

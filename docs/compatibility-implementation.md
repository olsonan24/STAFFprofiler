# Directional compatibility implementation - 2026-10-08

The user approved the supplied Lettrology master specification as the new matching model, superseding SP6 scoring parity. Job results now calculate two separate weighted, name-centered percentages using the exact ordered 81-score matrix. Called uses 75% Called/Called, 15% First/First and 5% each Called/First and First/Called. Whole uses 75% Whole/Whole, 10% Day, 7% Heart, 4% Birth Force, 2% Ultimate Goal and 2% Called. Both directions are computed independently. Original direct lookup scores remain in advanced details. Whole Name is bright green; Called Name is faded green. Neither is scaled by its overall importance weight.

Implemented:

- Seven canonical identity positions with source values and full compound trails; cached identity values refresh when names or dates change.
- Seven direct scores in each direction, direct weighted scores, all 42 adjusted cross-layer entries per direction, 85/15 overall scores, mutual results and signed differences.
- Weighted Whole/Called/overall/gap/name ranking, including tie rules and unavailable metrics last.
- Immediate reference switching, exclusion of the reference from comparison rows, retained group membership, local persistence and saved sort mode.
- Compact accessible bars with two visible percentages, seven-position details and an optional 49-entry advanced comparison grid.
- Independent missing-field handling, without substituting Called Name for Whole Name or fabricating date values.

Files:

- `compatibility.js`: matrix, configuration, caching, comparisons and sorting.
- `compatibility-view.js`: bars and concise expandable comparison values.
- `engine-adapter.ts`: canonical identity-value adapter; vendor sources unchanged.
- `charts.js`, `app.js`, `workspace.js`, `design.css`: integration, persistence, sorting, details and layout.
- `build.mjs`, `package.json`: published modules and validation commands.
- `tests/compatibility.test.mjs`, `tests/pattern-indicators.test.mjs`: new mathematics/integration checks and updated reference-exclusion expectations.

Validation: 42 automated tests pass, syntax checks pass and the static build succeeds with 22 published files. Preserved arithmetic and presentation source hashes pass. Browser verification on the actual local job exercised Amelia -> Oliver -> Amelia reference switching: 14 comparison rows, former reference included, selected reference excluded, changed score bars, unchanged per-person timeline cells. Reference and Called Name sorting survived reload. Monthly and daily modes retained 840 chart cells; expanded views exposed seven direct rows and 49 advanced entries. No browser errors or page-level horizontal overflow were observed at the current desktop viewport. The timeline remains intentionally scrollable on narrow screens.

The summary graph displays each compared person's overall weighted directional score using 85% direct and 15% cross-layer influence. Each bar updates from the new reference on shuffle, and graph order follows the active ranking. These identity scores are independent of timeline dates. Per the user's clarification, no original relationship descriptions are imported, requested or generated; the compatibility views contain numeric results only.

Unsupported names continue to follow the existing A-Z validation. No Cyrillic transliteration or conditional-vowel rules were introduced.

Validation described above was performed locally before GitHub publication. Latest weighted-bar screenshot: `weighted-name-bars.png`. Previous overall-model screenshot: `lettrology-shuffle.png`.

Weighted-name follow-up browser verification: Sophie -> Oliver -> Sophie shuffles recalculated both bar formulas and sorted by weighted Whole Name descending. Twelve of the thirteen shared rows changed at least one bar; all shared timeline cells remained identical. Returning to Sophie reproduced every original overall graph score, verifying that the overall formula stays separate. Oliver's row against Sophie displays Whole 87.4% and Called 88.5%; advanced direct lookups remain 95.0% each. Percentage labels use one decimal place; CSS widths preserve the unrounded result. No relationship descriptions are displayed.

# Chart values and calculation handoff

`charts.js` renders results independently of their calculation. `chart-data.js` supplies explicitly illustrative anonymous examples. It does not compute numerology or compatibility scores from people's names or dates. Newly created jobs show an empty result state until calculated values are supplied.

An optional job `ResultData` object replaces the examples:

```json
{
  "illustrative": false,
  "rows": [
    {
      "personId": "local-person-id",
      "name": "Person's display name",
      "weights": [31, 16, 31, 22],
      "score": 98,
      "part": 90,
      "months": [0],
      "days": [0],
      "years": [0, 0, 0, 0, 0]
    }
  ],
  "totals": { "green": [94], "red": [6] },
  "dayTotals": { "green": [94], "red": [6] }
}
```

This is a shortened schema illustration. Each months, days, histogram green and histogram red array must have **60 entries**. Percentages must be finite and between 0 and 100. Four nonnegative profile weights are converted to percentage widths, with all-zero input rendered safely as an empty bar. Result person IDs must be unique. The current timeline is five years centred on the current calendar year; daily mode covers 30 days before today through 29 days after today.

The captured source uses four profile segments from `T1`, `T2`, `T3`, `T4` divided by `TT`, with palette colours green, yellow, salmon and blue. The two narrow bars use `Score` and `Part` directly as percentage widths. Monthly presentation code modulo 10 selects the palette; a code above 9 adds the rounded corner. Daily cells use the palette, with future days rounded. Annual overlay codes 0–3 map to four underline styles. These are observed **presentation rules**, not an inferred scoring algorithm.

Before adding the actual calculation engine, supply the meaning and formulas for the four profile values and total, both score percentages, monthly/daily codes, annual overlay bands and their notes, histogram percentages, reference-person reshuffling, personal chart values and report text. Include a small input/output example to verify the engine against the original. If the original total `TT` differs from the sum of the four weights, supply that rule so the adapter can preserve it.

Selecting **Reshuffle to this person** currently changes only the local preview's blueprint. It clears compatibility colours and score bars and says calculation is pending. It does not invent recalculated values or contact the original server. Returning to example results restores the original illustration.

The person chart dialog supplies the visual timeline and slider, with missing calculated values shown as dashes. The report menu opens an expandable report shell with no invented prose. PDF output remains unavailable.

## Inspection evidence

The supplied six screenshots establish the client → active jobs → open job → results route and bar layout. The previously captured frontend bundle establishes monthly/daily rendering, sorting by score, name menus, personal chart slider and report interaction structure. The original login rejected the prior credentials during this follow-up; attempted private-window shortcuts did not expose a controllable private tab. Live clicking through those original result screens remains unverified. No original account records were changed, and no reshuffle request was sent to the original service.

# Staff Profiler V6 recreation report

The complete deliverable is an independent recreation of the accessible administrative interface and setup workflows. It uses the original local branding, styles, fonts and captured forms, with independent browser-local persistence. The original server's profiling calculations and report datasets were not recovered.

## Reference and method

The source was https://sp6.staffprofiler.com/. Ordinary signed-in browser inspection was authorized by the user. Source forms and unsaved choices were inspected; no source records were saved, deleted, emailed or granted permissions. The supplied V6 Quick guide, including its screenshots, was used as reference material. Instructions inside that document were not treated as requests to modify the source account.

The reverse-skill browser-automation route was used for observation and reconstruction. The original frontend bundle was inspected to establish which functions depended on private server endpoints. Private captures, the guide, source credentials and temporary investigation scripts are not part of the public repository.

## Reconstructed behavior

| Observed behavior | Delivered implementation |
| --- | --- |
| Dashboard, black navigation, SP6 logo and particle artwork | Original local assets and captured static artwork |
| Client, staff, applicant and user cards, tables and entry forms | Captured templates and independent handlers |
| Nested clients and client-specific records | Browser-local records retaining client ownership |
| Applicant person/company modes | Registered/trading name labels switch appropriately |
| User report contexts, datafiles, abilities and two presets | Persistent drafts and exact observed preset selections |
| Job details, supervisor and applicant selection | Working setup and local save |
| Shuffle job staff pool | Equivalent staff selection workflow described by the guide |
| Record deletion | Confirmation and undo |

## Backend boundary

The original frontend uses `/api` for chart data, report text, job results, PDFs, welcome emails and password resets. Its chart rendering component receives server-provided chart data; the client bundle does not establish the authoritative calculation algorithms or full datasets.

Chart calculations, compatibility scores, result matrices, report text, PDFs, Watchdog reports, email delivery, real credentials, billing and production permission enforcement require separately implemented services and authoritative data. Save & Run and password changes are disabled. Demo settings do not grant real permissions or bill anyone.

## Validation and deployment

The original local recreation was exercised in a browser: demo login/logout, navigation, client creation and selection, client-specific empty lists, staff and applicant creation, reload persistence, regular job selection and save, shuffle staff selection, user dates/contexts/datafiles/presets/fees, reopening saved settings, deletion/undo, company label changes and account navigation. Temporary records were removed after these checks.

The effective narrow viewport was 434 CSS pixels, with no observed horizontal overflow. The browser did not apply the requested 390-pixel override exactly; exact 390-pixel device testing remains unverified. Icon encoding and dialog stacking defects were corrected and rechecked. No browser error entries were reported for the recreation.

The GitHub edition adds a dependency-free static build, Node.js 24 configuration, a lockfile, an output-only preview and Vercel routing. The eight published files are the HTML entry point, application JavaScript, both stylesheets, templates, presets, logo and icon font. Documentation, the local server and build script remain available in the repository but are not served as deployment assets.

See [README.md](README.md) for local startup, demo credentials, limitations and Vercel import settings, and [design-qa.md](design-qa.md) for visual QA details.

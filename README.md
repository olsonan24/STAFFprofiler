# Staff Profiler recreation

A working local recreation of the accessible Staff Profiler V6 screens, based on signed-in browser inspection, the original styles and assets, and the supplied V6 Quick guide.

## Open the app

Use Node.js 24. No third-party packages are required.

1. Double-click `Start-StaffProfiler.cmd`, or run `npm start` from this folder.
2. Open http://127.0.0.1:4186/.
3. Sign in with username **demo** and password **demo**.

The original account credentials are not included. This demo login opens a local preview; it is not a production authentication system. Records stay in this browser's local storage. Different browsers and origins have separate records. Clearing browser site data removes them.

## Deploy on Vercel

1. Import **olsonan26/STAFFprofiler** into Vercel and select the `main` branch.
2. Keep the Root Directory at the repository root (`.`). Select **Other** as the framework preset if prompted.
3. Deploy. The included `vercel.json` sets installation to `npm ci`, build to `npm run build`, and output to `dist`. No environment variables are needed.

The configuration serves local assets directly and sends application routes to `index.html`, so refreshing a page such as `/clients` works. See [Vercel configuration documentation](https://vercel.com/docs/project-configuration/vercel-json).

To verify the deployment build locally, run `npm ci`, `npm run check`, `npm run build`, then `npm run preview`. The preview serves the same `dist` files that Vercel publishes. Use `demo / demo` to sign in.

Hosting does not add a shared database or production authentication: each visitor's records stay in their browser. The repository contains the complete runnable recreation and its local assets and QA documentation. Original account credentials, private inspection captures, and the supplied guide are not published.

## Working features

- Original SP6 branding, captured particle artwork, styles, fonts, desktop dashboard and navigation.
- Client creation, editing, selection, nested clients, and return to the home client.
- Client-specific staff, applicants, users and jobs. Records keep their client association when edited.
- Staff and applicant details, company applicant labels, required fields and date validation.
- User details, active date range, report contexts, datafile selections, actual single-client and multi-client presets, individual abilities, and fees. Choices survive switching tabs and reopening records.
- Standard and shuffle job details, supervisor selection and movement of applicants or staff between selection lists.
- Local account detail editing, record deletion with confirmation and undo, and logout.
- Mobile layout, keyboard activation, labels, dialog focus containment and Escape to close.

## Limits

This is an independent frontend recreation with local persistence. It does not connect to the original account or website. Chart calculations, compatibility scoring, result matrices, report text, PDF generation, Watchdog reports, email delivery, welcome messages, reset emails, real credential management, and production permission enforcement require server services and data that were not supplied. Save & Run and password changes are disabled instead of producing fabricated results.

Report and ability selections are stored settings for the demo; they do not create or restrict real accounts. Fee values are saved settings and do not bill anyone.

The new job details and selection forms use captured source markup. Shuffle selection uses the equivalent staff workflow described by the guide. The source's animated background is represented by its captured artwork. Mobile navigation wraps to keep controls usable. The seed users are anonymous examples; the five visible client names provide the initial list.

## Files

- `app.js`: local routing, validation, state and interactions.
- `templates.json`: captured screen markup used by the recreation.
- `assets/source.css`: captured site CSS; `app.css` contains local accessibility and mobile adjustments and icon encoding corrections.
- `assets/icons/staffprofiler6_white.svg` and `assets/fontawesome.woff2`: original local assets.
- `server.mjs`: dependency-free server, bound to this computer's loopback address.
- `presets.json`: exact selections observed in the two source preset buttons.

To change the preview port, set the `PORT` environment variable before starting. Keep all files together. Do not open `index.html` directly: routing and templates require the local server.

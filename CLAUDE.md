# ImoTracker India demo: handoff for a coding agent

Read this file first. It says what this is, how it works, which decisions were made and why, and what is still open.

## What this is

A **front-end-only demo website** for ImoTracker, a calm child-wellbeing assessment product for Indian families. A child (7 to 13) answers a short quiz; the parent gets a report written in plain words. It was designed as a simplified, desktop-first, mobile-responsive version of the `imotracker01` Next.js app, for showing to investors and partners.

- **One playable assessment:** Assessment A, "Peer Pressure & Comparison" (16 questions, verbatim). Assessments B to E show a preview only.
- **No backend.** No login, payments or database. State lives in the browser's `localStorage` (key `imotracker-demo-v1`) and the demo has a Reset button.
- **Output is a static site:** `dist/index.html` plus `dist/images/`. No framework, no dependencies, and the build uses only the Python standard library.
- **Published copy (private to the owner):** https://claude.ai/artifact/Tqz7DXv3U2brjMHN2n5afY

## Build and run

```bash
python3 build.py          # writes dist/index.html from src/
# then open dist/index.html in a browser, or serve dist/ with any static server
```

`build.py` inlines `src/style.css` and `src/app.js` into `src/template.html`, and replaces the two placeholders in `app.js` (`/*QA*/[]` and `/*META*/[]`) with the JSON files in `src/data/`. Do not remove those placeholders. Fonts load from Google Fonts, so the first view needs internet. Images are referenced by relative path (`images/...`).

## File map

```
CLAUDE.md                     this file
build.py                      build script (stdlib only)
src/template.html             page shell
src/style.css                 all styles (see "Known cleanup")
src/app.js                    all logic and views
src/data/assessment-a-questions.json   16 questions, verbatim
src/data/assessments-meta.json         metadata for assessments A to E
dist/index.html               built output
dist/images/                  hero, audience, conversation images and logos
docs/scoring-spec.md          how answers become the report
docs/image-prompts.md         prompts used to generate the illustrations
docs/logo-prompts.md          prompts for logo exploration
docs/screens/                 reference screenshots of every main screen
```

## Routes (hash-based, no router library)

| Hash | View | Notes |
|---|---|---|
| `#home` (default) | Landing page | public header |
| `#assessments` | Landing page, scrolled to the five assessments | |
| `#about`, `#plans` | Guide and pricing | shown in the **app shell** if you arrived from the demo, in the public layout if you arrived from the landing page (`ctx` variable in `render()`) |
| `#dashboard` | Child's assessments and past reports | app shell with sidebar |
| `#take` | The quiz | full-screen, no sidebar |
| `#report` or `#report-<id>` | Parent report | `#report` opens the latest |

Hash names must stay plain ASCII letters, digits and hyphens: the artifact host this was published on allows nothing else.

## Code structure (`src/app.js`)

- **Data and scoring:** `QA`, `META`, `DOMAINS`, `strain()`, `computeResult()`, `READ` (report wording), `STARTERS` (conversation prompts).
- **State:** `S = { v:1, run, reports }`. `S.run` is `null` or `{ answers, idx }` where `idx` is `-1` for the cover, `0..15` for questions, and `16` for the completion screen. Answers are stored per question index: scale, frequency and agree answers are `1..5`; single-choice answers are the option index; the open answer is a string. `S.reports` is `[{ id, date, answers }]`. The seeded sample report (`r1`, dated 2025-12-08) exists so the dashboard is never empty and so a retake shows a comparison.
- **Views:** `viewHome`, `viewAbout`/`viewAboutApp`, `viewPlansPublic`/`viewPlansApp`, `viewDash`, `viewReport`, `viewTake` (with `runShell`, `journey`), `shell` (the sidebar layout).
- **Components:** `band()`, `radar()`, `circles()`, `sampleCard()`, `HILLS` (SVG), modals (`exitModal`, `previewModal`, `planModal`).
- **Events:** one delegated click handler reads `data-act` and calls `ACT[...]`. Re-rendering is whole-page (`render()` rewrites `#app`), so focus is restored by hand after an answer. Keyboard: keys 1 to 5 choose an answer, Enter moves on, Escape closes a modal.

## Design decisions to keep

1. **Brand:** deep teal `#2C5F5D`, slate navy `#1E3A5F`, warm cream `#FAF7F2`, peach `#F6C9A6`, saffron `#B5551F` as the single action accent. Fonts: Plus Jakarta Sans for text, Instrument Serif italic for accent words. These come from the `imotracker01` styles and the design mandate.
2. **The quiz is calm on purpose:** no timers, streaks, rewards, scores or emoji. Progress is a sun travelling along a hillside path, and the sky warms as the child goes on. Each question is a large card with a gentle entrance animation.
3. **The report has no overall score.** Each of five areas gets a word (Light, Some, Marked, Strong) on a four-step band, plus a plain-language reading. The radar has no numbers. This follows the design mandate (no percentages, grades or traffic lights).
4. **English only.** Hindi was explicitly removed.
5. **No invented claims.** The original `imotracker01` landing page had a "4.8 from 2,400+ parents" rating, a trusted-by-cities strip, testimonials, and "typical for age 11" benchmark ranges. None of these are backed by anything, so none were carried over. Do not add them back without real sources.
6. **Safety copy stays:** the footer and report include Tele-MANAS (14416, free, 24x7) and state that the tool is not a diagnosis.
7. **Images are illustrated, never photographic**, and all carry the same warm sunset style. See `docs/image-prompts.md`.

## Open questions and known issues

- **Teacher card promises something that does not exist.** The landing page says teachers can work from a summary parents choose to share. Today results go to parents only. Either build a share flow, label it "planned", or reword it.
- **Age range:** the site says 7 to 13 (design mandate). `imotracker01` says 7 to 15 in places. Pick one.
- **Scoring is illustrative.** The India questions had no scoring rules, so they were written for this demo (see `docs/scoring-spec.md`). They are not validated, and the demo says so on the report. Do not present them as clinical results.
- **Only Assessment A is playable.** B to E need their own domain groupings and scoring maps (67 more questions). The verbatim questions for all five are in `imotracker01/src/lib/india.ts` (see "Source projects").
- **Generated images contain baked-in text:** the ImoTracker logo on the tablet, phone and laptop screens, and book spines in the teacher image reading "Student Wellbeing", "Life Skills" and "Social-Emotional Learning". The mugs show a smiley face, which the mandate discourages. Regenerate if a stricter look is wanted.
- **Quiz cover image** reuses `audience-child.webp` with a CSS crop. A purpose-made image would be better.
- **Known cleanup in `src/style.css`:** the file grew by layers, and the final block ("image-led home") overrides earlier rules. Dead rules remain for `.hero`, `.hero-grid`, `.duo*`, `.mini`, `.path`, `.pstep` and an older `.hero .tag`. Prune them before porting.
- **Accessibility:** radio roles, focus styles and a progressbar are in place, but the page has not been tested with a screen reader. The tab order after whole-page re-renders should be reviewed.
- **No automated tests.** Scoring was checked once by running the pure functions with lowest, highest and mid answers (lowest gives Light, highest gives Strong in every area, and every scored question is used exactly once).

## If you port this into the Next.js app (`imotracker01`)

The demo is meant to be replaced by, or folded into, the real app. Things found while reviewing `imotracker01` that should be fixed first:

1. **Credits can be forged.** `supabase/migrations/001_initial.sql` lets users update their own `credits.balance`, and `add_credits(...)` is a `security definer` function with no check on who calls it. Any logged-in user could give themselves credits. Remove the update policy and restrict the functions to a service role.
2. **Credit deduction failures are swallowed.** The India runner calls `deduct_credit` from the browser and ignores errors, so a failed deduction still delivers the report. Do it server-side.
3. **Scoring is a stub.** `src/lib/scoring.ts` gives every non-scale answer a score of 3. Replace it with the maps in `docs/scoring-spec.md` (or their validated successors).
4. **The report page uses hard-coded domain scores** and the dashboards use mock data.
5. `imotracker01` runs Next.js 16 and Tailwind 4. Its `AGENTS.md` warns that APIs differ from older versions, so read `node_modules/next/dist/docs/` before writing code.

## Source projects (provided separately by the user, not in this zip)

- `imotracker01.zip`: the web app this demo simplifies. It is the base for any production build.
- `imotrckzip` / `imotrck.zip`: an older, smaller version of the same app. Superseded.
- `imotrackerapp.zip`: a Claude Design handoff for a mobile prototype (Vite and React). Its `project/uploads/` folder holds the **design mandate** (`ImoTracker_Design_Mandate.docx`, the authoritative design reference) and the question documents for all assessments. Its `app/src/data/computeReport.js` is where the "scoring map per answer plus observational readings" approach came from.

## Style notes for further edits

- Keep question text verbatim. Never paraphrase it.
- Keep wording in the report observational ("answers suggest..."), never evaluative or diagnostic.
- Use `esc()` for any text that comes from the child (the open answer especially) before putting it in HTML.
- Every interactive element needs a visible focus state and a touch target of about 44px or more.

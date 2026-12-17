# Training

A personal training dashboard for **running** and **gym**, built as a home-screen web app for
iPhone. It is a structured rebuild of an older single-file app ("Training hub").

- Live: https://vernenlwl.github.io/training-app/
- Single user, no accounts, no backend server, no paid services.
- Goals it supports: sub-20 5K, then sub-3:30 at the Singapore Marathon (Dec 2027), and
  lifting 4×/week.

> **Status: Phase 1 (skeleton).** The app is currently an empty placeholder that proves the
> build, the deploy to GitHub Pages and the iPhone home-screen install. The data layer and the
> Running and Gym screens come in later phases (see [Roadmap](#roadmap)). Sections below
> marked *(planned)* describe how the system is designed to work but are not built yet.

---

## Contents
- [Tech stack](#tech-stack)
- [System architecture](#system-architecture)
- [Data](#data)
- [Project structure](#project-structure)
- [Running the app](#running-the-app)
- [Testing on the iPhone](#testing-on-the-iphone)
- [Deployment](#deployment)
- [iPhone-first design](#iphone-first-design)
- [Rules and conventions](#rules-and-conventions)
- [Roadmap](#roadmap)

---

## Tech stack

| Layer | Choice | Version | Why |
|---|---|---|---|
| Language | TypeScript, `strict` on | 7.0 | The compiler checks the data format and logic |
| UI | React | 19.3 | Components for each screen and card |
| Build / dev server | Vite | 8.4 | Fast dev server, small static build |
| Unit tests | Vitest | 5.1 | Same config as Vite; tests the pure logic modules |
| Lint | oxlint | 1.97 | Fast code checks; came with the Vite template |
| Charts | Hand-drawn SVG *(planned)* | — | No chart library needed |
| Runtime | Node.js | 24 | Local dev and CI |
| Hosting | GitHub Pages | — | Free static hosting from the public repo |
| CI / deploy | GitHub Actions | — | Lint, test, build and deploy on every merge |
| Data storage | GitHub REST contents API *(planned)* | — | JSON files in a private repo; no server to run |

Runtime dependencies are only `react` and `react-dom`. Any new dependency must be justified.

---

## System architecture

Everything runs in the browser. There is no server of our own: the app is static files on
GitHub Pages, and data lives as JSON files in a separate private GitHub repo.

```mermaid
flowchart LR
    subgraph Phone["iPhone (home-screen app) / desktop browser"]
        UI["React screens<br/>Running · Gym"]
        Logic["Pure logic modules<br/>(tested with Vitest)"]
        Store["GitHub storage module<br/>+ local cache"]
        LS[("localStorage<br/>token · cache")]
        UI --> Logic --> Store
        Store <--> LS
    end

    subgraph GH["GitHub"]
        Pages["GitHub Pages<br/>vernenlwl/training-app<br/>(static app files)"]
        API["GitHub REST contents API"]
        Data[("Private repo<br/>vernenlwl/training-data<br/>data/*.json")]
        API <--> Data
    end

    Sync["Garmin sync script<br/>(training-data, not ours)"]
    Old["Old app<br/>Training hub"]

    Pages -- "serves HTML/JS/CSS" --> Phone
    Store <-- "read / write JSON<br/>(fine-grained token)" --> API
    Sync -- "writes garmin_*" --> Data
    Old <-- "same files" --> API
```

### How it works
1. **App delivery (built).** A push to `main` triggers a GitHub Action that tests and builds the
   app and publishes `dist/` to GitHub Pages. The phone loads it from
   `https://vernenlwl.github.io/training-app/` and runs it full-screen from the home screen.
2. **Data access (planned, Phase 2).** The app reads and writes JSON files in the private repo
   `vernenlwl/training-data` through the GitHub REST contents API, using a fine-grained token
   pasted once per device and kept in localStorage. Writes send the file's `sha`, so if the file
   changed in the meantime GitHub rejects the write instead of overwriting it. The app then
   re-reads and retries.
3. **Logic (planned, Phase 3).** All calculations (run types, HR zones, weekly totals, trends,
   gym key workouts, strength review, muscle scores, Hevy CSV parsing) live in pure TypeScript
   functions with unit tests. Screens only display their results.
4. **Shared data with the old app.** The old app and the Garmin sync use the same data files, so
   the data format never changes. This app writes only two files (see below).

### Who writes what
| File | Written by | This app |
|---|---|---|
| `garmin_runs`, `garmin_days`, `garmin_profile`, `sync_meta` | Garmin sync script | read only |
| `settings`, `plans` | Old app / by hand | read only |
| `notes` (run type/name overrides) | Old app and this app | **reads and writes** |
| `hevy` (gym workouts, from CSV import) | Old app and this app | **reads and writes** |

---

## Data

All files are in `training-data/data/*.json`. Each is a JSON list of documents with an `id`.

| File | Contents |
|---|---|
| `garmin_runs` | date, start, name, type, distance_m, duration_s, moving_s, avg_hr, max_hr, avg_cadence_spm, training_load, hr_zone_s[5], laps[{distance_m, duration_s, avg_hr, avg_cadence_spm, intensity}], extras (te_label, vo2max, …) |
| `garmin_days` | date, sleep_min, sleep_score, hrv_ms, resting_hr, … (used for the night-before sleep check in run scoring) |
| `garmin_profile` | id `"main"`: max_hr, z2_top_bpm, z4_top_bpm, lt_hr, vo2max |
| `hevy` | {id, date, start, title, min, ex:[{name, tpl, sets:[{w, r, type, d}]}]} |
| `settings` | id `"main"`: z2Top, z4Top, optional maxHr, mt (set targets), keyWorkouts, rules |
| `notes` | per-run overrides, id `"run_<garminId>"` → {type, name} |
| `plans` | planned sessions, matched to completed ones by day; used for "this week projected" and "next week" |

Runs and workouts dated before **2026-11-01** are ignored, the same as in the old app.

### Browser storage
- The old app and this one are served from the same origin, so they share localStorage.
- This app uses its own key prefix **`ta_`**.
- It reads the old app's saved token (`th_gh`) so you don't have to paste it again. It never
  writes any `th_*` key.

---

## Project structure

```
training-app/
├── .github/workflows/deploy.yml   CI: lint, test, build; deploy to Pages on main
├── docs/PLAN.md                   Phases, goals and "done when" for each
├── public/manifest.webmanifest    Home-screen name and full-screen mode (copied as-is)
├── src/
│   ├── main.tsx                   Entry point: mounts <App /> into #root
│   ├── App.tsx                    Placeholder page (header, card, bottom action bar)
│   ├── index.css                  iPhone base styles: safe areas, tap sizes, dark mode
│   ├── tapLabel.ts                Placeholder logic (removed in Phase 3)
│   └── tapLabel.test.ts           Its unit test
├── index.html                     Page shell with iPhone home-screen meta tags
├── vite.config.ts                 Base path /training-app/ and Vitest settings
├── tsconfig*.json                 TypeScript settings (strict)
├── .oxlintrc.json                 Lint rules
├── CLAUDE.md                      Working agreement and project rules
└── reference/                     Old app and a data copy, local only, never committed
```

---

## Running the app

### Prerequisites
- **Node.js 24** and npm (`node -v` to check)
- Git

### Setup
```bash
git clone https://github.com/vernenlwl/training-app.git
cd training-app
npm ci          # installs the exact versions from package-lock.json
```

### Commands
| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server at http://localhost:5173/training-app/ with live reload |
| `npm test` | Runs all unit tests once |
| `npm run test:watch` | Re-runs tests as files change |
| `npm run lint` | Checks the code with oxlint |
| `npm run build` | Type-checks (`tsc -b`) and builds the static site into `dist/` |
| `npm run preview` | Serves the built `dist/` locally to check the production build |

Before pushing, run `npm run lint && npm test && npm run build`. CI runs the same checks.

---

## Testing on the iPhone

**Live site:** open https://vernenlwl.github.io/training-app/ in Safari → Share →
**Add to Home Screen** → open **Training** from the home screen.

**Local dev on the phone:** with the phone and computer on the same Wi-Fi network:
```bash
npm run dev -- --host
```
Vite prints a `Network:` address such as `http://192.168.1.20:5173/training-app/`. Open it in
Safari on the phone. (Windows may ask to allow Node through the firewall.)

What to check:
- No Safari bar when opened from the home screen.
- Nothing hidden under the notch or the home bar.
- Buttons are easy to hit and react instantly with a slight press effect.
- Switching the phone to dark mode turns the app dark.

---

## Deployment

The workflow is defined in `.github/workflows/deploy.yml`.

| Event | What runs |
|---|---|
| Pull request | `build` job: `npm ci` → lint → test → build. A failure shows on the PR |
| Push / merge to `main` | `build`, then `deploy` publishes `dist/` to GitHub Pages |
| Manual (Actions tab → Run workflow) | Same as a push to `main` |

**One-time setup:** in the repo, go to Settings → Pages → Source and choose **GitHub Actions**.

**Base path:** the site lives under `/training-app/`, so `vite.config.ts` sets
`base: '/training-app/'`. Without it, the built page loads blank because it looks for its
files at the site root.

### Git workflow
1. Create a feature branch from `main` (one feature per branch, small commits).
2. Push and open a pull request on GitHub.
3. CI must pass. Review the diff, then merge.
4. Delete the branch. The merge to `main` deploys automatically.

Commits use the GitHub noreply email.

---

## iPhone-first design

The app is used mainly on an iPhone, often for edits and taps. These are built into the base
styles (`src/index.css` and `index.html`), so every screen gets them automatically:

- **Full-screen app:** `apple-mobile-web-app-capable`, the manifest `display: standalone`, and a
  status bar that sits over the app (`black-translucent`).
- **Safe areas:** `viewport-fit=cover` plus `env(safe-area-inset-*)` padding keeps content clear
  of the notch, the rounded corners and the home bar.
- **Tap targets:** at least 44px (`--tap`), with a visible pressed state (`:active`).
- **No accidental zoom:** inputs use 16px+ text, and `touch-action: manipulation` removes
  double-tap zoom on controls.
- **Native feel:** system font, no page bounce (`overscroll-behavior: none`), no grey tap flash,
  no text selection on buttons.
- **Thumb reach:** main actions sit in a sticky bottom bar.
- **Light and dark:** colours are CSS variables that follow the phone's setting.
- **Desktop:** the same layout, centred at a max width of 640px.
- **No app icon:** iOS uses a snapshot of the page on the home screen.

---

## Rules and conventions

- Never commit secrets, tokens, or anything from `reference/` (it is in `.gitignore`, along
  with `node_modules/`, `dist/` and `.env*`).
- Never change the data format in `training-data`. The old app and the Garmin sync depend on it.
- Never write `garmin_runs`, `garmin_days`, `garmin_profile` or `sync_meta`. Don't touch
  `training-data/scripts/sync.py`.
- The only files written are `notes.json` and `hevy.json`.
- localStorage keys use the `ta_` prefix. Read `th_gh`, never write other `th_*` keys.
- Scope is Running and Gym only.

See `CLAUDE.md` for the full working agreement.

---

## Roadmap

Details in [`docs/PLAN.md`](docs/PLAN.md).

| Phase | Goal | Status |
|---|---|---|
| 0 · Setup | Tools, repo, CLAUDE.md, plan, .gitignore | ✅ Done |
| 1 · Skeleton | Vite + React + TS, Pages deploy, manifest, iPhone base styles | 🔨 In progress |
| 2 · Data layer | Typed GitHub storage (read, write with sha conflicts, cache), access-key screen | Planned |
| 3 · Logic with tests | Port running and gym logic into pure tested modules | Planned |
| 4 · Running screen | Weekly km by HR zone, last/this/next week, run detail with trends | Planned |
| 5 · Gym screen | Key-workout cards, coach review, body map, Hevy CSV import | Planned |
| 6 · Phone polish and offline | Loading states, offline cache of the app and last data | Planned |

# training-app

A personal training dashboard (Running + Gym), rebuilt from the single-file
`reference/training-hub/index.html` as a structured web app. Single user, no backend.

## How we work together
- Before each step: explain the problem, the options considered, the recommendation and why,
  and how it fits the rest of the app. Short, plain language. Then wait for "go".
- After writing code: brief walkthrough — what each new/changed file does, key functions in a
  sentence each, how data flows. Point out one or two ideas worth understanding. No
  line-by-line commentary unless asked.
- Say what to check on the phone or in the browser to confirm it works.
- Answer questions simply, with a small example from our own code, before moving on.
- Small steps: one feature per branch, small commits. Show the diff summary before
  committing; explain any command the user is asked to run.
- Ask when a decision is the user's (design, what to keep or drop). Don't guess.

## Hard rules
- Never commit secrets, tokens, or anything from `reference/` (it is in .gitignore).
- Never change the data format in training-data: the old app and the Garmin sync use the
  same files. Never write garmin_runs, garmin_days, garmin_profile, sync_meta.
- Don't touch training-data/scripts/sync.py.
- Use a localStorage prefix distinct from the old app's `th_` keys (same origin).

## Decisions
- Running reads plans.json (read-only) for "this week projected" and "next week".
- Run scoring keeps the night-before sleep check (reads garmin_days, read-only).
- The app writes only notes.json (run type/name overrides) and hevy.json (CSV import).
  Settings, plans and all Garmin files are read-only.
- Reuse the token the old app saved in localStorage (`th_gh`, same origin); read it, never
  write other `th_*` keys. Own keys use the prefix `ta_`.
- Ignore runs and workouts before START = 2026-11-01 (same as the old app).
- Commits use the GitHub noreply email.
- Workflow: feature branch → push → pull request on GitHub → the user reviews the diff and
  merges → delete the branch.

## Constraints
- No accounts, no backend server, no paid services.
- Hosted on GitHub Pages: public repo `vernenlwl/training-app`, served at
  https://vernenlwl.github.io/training-app/, built and deployed by a GitHub Action.
- Works as a home-screen app on a phone (manifest, icons). Used on phone and desktop.
- Data: private repo `vernenlwl/training-data`, read/written via the GitHub REST contents
  API with a fine-grained token pasted once per device, stored in localStorage.
- Scope: Running and Gym only.

## Stack
Vite + TypeScript (strict) + React, Vitest for unit tests, hand-drawn SVG charts, minimal
dependencies (justify any new one).

## Data files (training-data/data/*.json, each a JSON list of docs with `id`)
- garmin_runs: date, start, name, type, distance_m, duration_s, moving_s, avg_hr, max_hr,
  avg_cadence_spm, training_load, hr_zone_s[5], laps[{distance_m, duration_s, avg_hr,
  avg_cadence_spm, intensity}], extras (te_label, vo2max, …)
- garmin_days: date, sleep_min, sleep_score, hrv_ms, resting_hr, …
- garmin_profile: id "main", max_hr, z2_top_bpm, z4_top_bpm, lt_hr, vo2max
- hevy: {id, date, start, title, min, ex:[{name, tpl, sets:[{w, r, type, d}]}]}
- settings: id "main"; z2Top, z4Top, optional maxHr, mt (set targets), keyWorkouts, rules
- notes: per-run overrides, id "run_<garminId>" → {type, name}
- plans: planned sessions (read-only), matched to completed ones by itemsOn

## Context
Goals: sub-20 5K, then sub-3:30 at the Singapore Marathon (Dec 2027). Lifts 4×/week.
Plan and phases: docs/PLAN.md. Old logic to port: see the list in docs/PLAN.md, Phase 3.

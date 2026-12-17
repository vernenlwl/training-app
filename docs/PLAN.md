# Plan

Each phase is its own branch(es), finished and deployed before the next starts.

## Phase 0 · Setup
Goal: tools installed, GitHub CLI signed in, repo created, CLAUDE.md and this plan committed.
Why first: every later step relies on being able to commit, push and deploy safely.
Done when: `vernenlwl/training-app` exists on GitHub with CLAUDE.md, docs/PLAN.md and a
.gitignore that excludes reference/, node_modules/ and .env*.

## Phase 1 · Skeleton
Goal: Vite + React + TS scaffold, GitHub Action that builds and deploys to Pages,
manifest and icons.
Why: proving the deploy path and the home-screen install with an empty app removes the
riskiest plumbing before any real code depends on it.
Done when: an empty app opens on the phone from its own home-screen icon.

## Phase 2 · Data layer
Goal: a typed GitHub storage module (read, write with sha conflict handling, local cache)
and an access-key screen.
Why: every screen sits on this; types for each file turn the data format into something
the compiler checks.
Done when: the app lists my real runs and workouts, reads plans.json and
garmin_profile.json, and uses the old app's saved token without asking again.

## Phase 3 · Logic with tests
Goal: port the running logic (gRuns, autoRunType, runZones/ZSPLIT, workLaps, weekRuns,
runMetrics/trends, analyze, itemsOn) and the gym logic (RULES, MT_DEF, weekGym, KW_DEF,
exStatus, strengthReview, muscleScores, hevyCSV) into pure typed modules with Vitest tests.
No new screens.
Why: pure functions with tests let us check the new app agrees with the old one before
any UI exists, and keep the screens thin.
Done when: tests pass on fixtures taken from real data, and results match the old app for
a few chosen weeks.

## Phase 4 · Running screen
Goal: weekly km by HR zone, last/this/next week, run detail with trends.
Done when: the numbers match the old app's Runs tab on phone and desktop.

## Phase 5 · Gym screen
Goal: 4 key-workout cards, coach review, body map, Hevy CSV import.
Done when: the cards and review match the old Gym tab, and a CSV import adds workouts to
hevy.json without breaking the old app.

## Phase 6 · Phone polish and offline
Goal: touch sizing, safe areas, loading states, offline cache of the app and last data.
Done when: the app opens and shows the last data in airplane mode, and feels native on
the phone.

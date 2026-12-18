# 01 — Requirements

## Functional

### Engine (`packages/simulation`)

- FR-1 Provide the frozen 11-team ASEAN ranking snapshot
  (`ASEAN_TEAMS`, `RANKING_SNAPSHOT_DATE`, `ASEAN_TEAM_COUNT`).
- FR-2 Derive per-team football ratings (overall/attack/defense/
  goalkeeper) from FIFA rank + total points, deterministically.
- FR-3 Simulate a match: Poisson goals between two neutral sides;
  optional decisive mode (extra time → penalties) for cup ties.
- FR-4 Generate the all-league fixture list: 11 rounds × 5 matches + bye,
  every pair once.
- FR-5 Generate the tiered league: two tiers (6 + 5) each playing a double
  round robin in lockstep.
- FR-6 Generate the top-eight format: ranks 1–7 auto-qualify, ranks 8–11
  play a qualifying round robin, and the resulting top eight play a final
  round robin for the champion.
- FR-7 Generate the cup bracket: 3 preliminaries + seeded 8-team bracket,
  single-leg, all matches at one neutral venue; plus the double-elimination
  variant and the 12-team league-phase cup (odd/even groups of six, combined
  table, one-legged playoffs + semis + neutral final).
- FR-8 Simulate at three granularities: single match, single round,
  whole tournament — all returning new immutable state; cup/knockout
  propagation fills slots and resolves ties automatically.
- FR-9 Compute standings (3–1–0, documented tiebreak chain) and progress
  info (`leagueInfo`, `tieredLeagueInfo`, `topEightInfo`, `cupInfo`,
  `leaguePhaseCupInfo`).
- FR-9a East Asia formats (`eastasia.ts`): 20-team all-league, tiered
  (Elite/Challengers) and cup with a qualifying round for seeds 13–20.
- FR-9b Conference formats (`conferences.ts`): East–West and
  East/West/Southeast/Central South layouts with conference round robins,
  playoff play-ins, conference brackets and a cross-conference final.
- FR-9c Divisional formats (`divisions.ts`): seeded multi-division
  variants with season-only promotion/relegation markers and qualifier
  propagation into knockout.
- FR-9d Four-conference cup (`confcup.ts`): 47 teams; seeds 1–17
  auto-advance to the round of 32 while seeds 18–47 play 15 qualifying
  ties, then single-elimination round of 32 → final.

### Landing (`packages/landing`)

- FR-10 Marketing page at `/` with an accordion detailing all sixteen
  formats.
- FR-11 Format chooser hubs at `/simulation` and per-group pages
  (`/simulation/league`, `/simulation/cup`, `/simulation/east-asia`,
  `/simulation/conferences` plus per-section division choosers).
- FR-12 Sixteen playable simulators with: simulate round / simulate all
  / per-match simulate, seed control + random seed, JSON export/import,
  new tournament.
- FR-13 Persist each tournament to `localStorage` and restore on load.
- FR-14 Standings, fixtures (round picker + bye display), and team cards.
- FR-15 Static export (`output: 'export'`) deployable to GitHub Pages.

### Data (`packages/data`)

- FR-16 Extract team pools from the sibling `open.fifa.world.cup`
  `rankings.ts` (override via `FIFA_RANKINGS_TS`): 11 ASEAN
  (`sync_asean.py`), all 46 AFC (`sync_asian.py`), 20 East Asia + ASEAN
  (`sync_east_asean.py`) and 47 conference teams (`sync_conferences.py`).
- FR-17 Emit `csv/*_teams.csv`, `json/*_teams.json`, and regenerate
  `packages/simulation/src/{rankings,asian-rankings,east-asia-rankings,conference-rankings}.ts`.
- FR-18 Mirror all JSON files into `packages/landing/src/data/` during
  dev/build via `sync-data.mjs`.

## Non-functional

- NFR-1 Determinism: identical seed → identical tournament, every run.
- NFR-2 Zero runtime dependencies in the engine; browser-only persistence.
- NFR-3 Static hosting only — no server, no API routes, no client fetching.
- NFR-4 Monochrome DaisyUI theme; red reserved for errors.
- NFR-5 TypeScript strict mode; ESLint clean; Vitest coverage of engine
  invariants; Playwright smoke specs for each format.

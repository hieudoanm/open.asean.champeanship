# 04 — Architecture

## Monorepo layout

```text
open.asian.championship/
├── packages/
│   ├── simulation/          # @open.asian.championship/simulation — pure TS engine
│   │   ├── src/
│   │   │   ├── types.ts       # shared interfaces (AseanTeam, League*, Cup*, Conference*, Divisional*, Scoreline)
│   │   │   ├── random.ts      # hashString, createRng, poisson, clamp
│   │   │   ├── rankings.ts    # GENERATED — 11 ASEAN teams + snapshot metadata
│   │   │   ├── asian-rankings.ts      # GENERATED — 46 AFC teams
│   │   │   ├── east-asia-rankings.ts  # GENERATED — 20 teams (ASEAN + East Asia)
│   │   │   ├── conference-rankings.ts # GENERATED — 47 AFC conference teams
│   │   │   ├── match.ts       # ratingsFor, expectedGoals, simulateMatch
│   │   │   ├── league.ts      # roundRobinSchedule(+double), create*/simulate*/standings/info (+tiered)
│   │   │   ├── cup.ts         # single/double-elim cups, bracket propagation
│   │   │   ├── leaguephase.ts # grouped league phase → playoffs/SF/final
│   │   │   ├── top8.ts        # auto-qualify + playoff + top-8 final
│   │   │   ├── eastasia.ts    # 20-team league/tier/cup formats
│   │   │   ├── conferences.ts # East–West and four-conference layouts
│   │   │   ├── divisions.ts   # seeded multi-division variants + qualifier propagation
│   │   │   └── confcup.ts     # 47-team four-conference single-elimination cup
│   │   └── tests/engine.test.ts
│   ├── landing/             # @open.asian.championship/landing — Next.js 16 static export
│   │   ├── src/app/           # routes: /, /simulation hubs + 16 leaf format pages
│   │   ├── src/components/simulation/  # LeagueApp, TierLeagueApp, TopEightApp, LeaguePhaseCupApp, CupApp, DoubleEliminationCupApp, EastAsiaCupApp, ConferenceApp, DivisionalConferenceApp, LeaguePanel, CupShell, TeamLabel, SimulationHeader
│   │   ├── src/data/*_teams.json        # synced copies of packages/data json/ output
│   │   ├── scripts/sync-data.mjs       # JSON → src/data on dev/build
│   │   └── e2e/smoke.spec.ts           # Playwright
│   └── data/                # open-asian-championship-data — uv Python project
│       ├── sync_asean.py       # upstream rankings.ts → csv/json/TS (11 ASEAN)
│       ├── sync_asian.py       # upstream rankings.ts → csv/json/TS (46 AFC)
│       ├── sync_east_asean.py  # + East Asian teams → east-asia csv/json/TS (20)
│       ├── sync_conferences.py # conference team sets → csv/json/TS (47)
│       ├── csv/ *_teams.csv
│       └── json/ *_teams.json
├── docs/                    # this spec series
├── assets/                  # branding SVG sources + rasterise/sync scripts
└── .github/workflows/ci.yaml
```

## Data flow

```text
open.fifa.world.cup rankings.ts
        │  packages/data/sync_*.py  (uv run)
        ▼
packages/data/{csv/*_teams.csv, json/*_teams.json}
packages/simulation/src/{rankings,asian-rankings,east-asia-rankings,conference-rankings}.ts
        │  packages/landing/scripts/sync-data.mjs  (predev/prebuild)
        ▼
packages/landing/src/data/*_teams.json  (static assets)
```

## Runtime flow (browser)

```text
page.tsx route → App component ('use client')
   │  localStorage load (or create*(DEFAULT_SEED))
   ▼
engine function (pure) → new state → setState → re-render + persist
```

- All competition logic lives in `packages/simulation`; components only
  hold React state and call engine functions.
- Match seeds are `${tournament.seed}:${match.id}` — deterministic.
- Cup propagation is internal: `simulateCupMatch` clones state, records the
  score, then `propagateCup` fills downstream slots and updates
  `currentRound`/`status`/`championTeamId`.

## Key design decisions

- **Engine is framework-free** — no React/DOM imports; fully testable in
  Node/vitest.
- **Immutability** — simulate functions never mutate input; league matches
  clone via `structuredClone`, cup via object spread + clone.
- **Single neutral venue** — the whole championship is hosted in one
  country, so `simulateMatch` has no venue parameter at all; ratings alone
  decide every score in both league and cup.
- **LeaguePanel is shared** across league, tiered, top-eight and
  league-phase views — it owns standings/fixtures/teams tabs, optional
  group badges and standings preview, and per-match simulate callbacks.

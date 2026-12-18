# 04 — Architecture

## Monorepo layout

```text
open.asean.champeashing/
├── packages/
│   ├── simulation/          # @open.asean.champeashing/simulation — pure TS engine
│   │   ├── src/
│   │   │   ├── types.ts       # shared interfaces (AseanTeam, League*, Cup*, Scoreline)
│   │   │   ├── random.ts      # hashString, createRng, poisson, clamp
│   │   │   ├── rankings.ts    # GENERATED — 11 ASEAN teams + snapshot metadata
│   │   │   ├── match.ts       # ratingsFor, expectedGoals, simulateMatch
│   │   │   ├── league.ts      # roundRobinSchedule(+double), create*/simulate*/standings/info (+tiered)
│   │   │   ├── cup.ts         # single/double-elim cups, bracket propagation
│   │   │   ├── leaguephase.ts # grouped league phase → playoffs/SF/final
│   │   │   └── top8.ts        # auto-qualify + playoff + top-8 final
│   │   └── tests/engine.test.ts
│   ├── landing/             # @open.asean.champeashing/landing — Next.js 16 static export
│   │   ├── src/app/           # routes: /, /simulation{,/league,/cup} + six leaf format pages
│   │   ├── src/components/simulation/  # LeagueApp, TierLeagueApp, TopEightApp, LeaguePhaseCupApp, CupApp, DoubleEliminationCupApp, LeaguePanel, CupShell
│   │   ├── src/data/asean_teams.json   # synced copy of packages/data output
│   │   ├── scripts/sync-data.mjs       # JSON → src/data on dev/build
│   │   └── e2e/smoke.spec.ts           # Playwright
│   └── data/                # open-asean-champeashing-data — uv Python project
│       ├── sync_rankings.py  # upstream rankings.ts → csv/json/TS
│       ├── csv/ asean_teams.csv
│       ├── json/ asean_teams.json (→ asean_teams.json at package root too)
│       └── asean_teams.json
├── docs/                    # this spec series
├── assets/                  # branding SVG sources + rasterise/sync scripts
└── .github/workflows/ci.yaml
```

## Data flow

```text
open.fifa.world.cup rankings.ts
        │  packages/data/sync_rankings.py  (uv run)
        ▼
packages/data/{csv/asean_teams.csv, asean_teams.json}
packages/simulation/src/rankings.ts   (generated — engine input)
        │  packages/landing/scripts/sync-data.mjs  (predev/prebuild)
        ▼
packages/landing/src/data/asean_teams.json  (static asset)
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

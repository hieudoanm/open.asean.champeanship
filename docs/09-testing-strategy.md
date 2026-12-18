# 09 — Testing Strategy

## Engine — `packages/simulation/tests/engine.test.ts` (Vitest)

Coverage areas:

- **Ranking snapshot** — exactly 11 ASEAN teams, strictly increasing
  FIFA ranks, expected name order (Thailand → Timor-Leste); stronger
  teams get stronger `ratingsFor().overall`.
- **Round robin** — 11 rounds, 55 matches, one bye per round covering all
  11 teams exactly once, every pair plays once (no repeats).
- **Simulation** — deterministic: same seed → identical scores; league
  matches can draw; cup matches always produce a winner.
- **Standings** — 3–1–0 points, tiebreak ordering, `played` counts.
- **Tiered league** — both tiers created from correct rank slices,
  double round robin gives every pair two meetings, lockstep simulation
  completes 50/50 with two champions.
- **Top eight** — ranks 1–7 auto-qualify, ranks 8–11 playoff produces the
  eighth seed, the generated top-8 final completes 34/34 with a champion.
- **League-phase cup** — odd/even groups of six play only intra-group
  fixtures (30 matches) under one combined table; one-legged playoffs,
  semis, and the neutral final propagate to a champion.
- **Cup** — 10 matches total, preliminaries feed correct QF slots,
  propagation fills bracket, `cupInfo` reaches `COMPLETED` with
  `championTeamId`.
- **East Asia** — 20-team pools (league/tier/cup), qualifying ties feed
  the round of 16, cup completes with a champion.
- **Conferences** — 47-team pools, per-conference league completion,
  playoff play-ins, conference brackets and the cross-conference final.
- **Divisional** — seeded division sizes per variant, promotion/relegation
  markers, `LeagueQualifier`/`winnerTarget` propagation, knockout
  completion.

Run: `pnpm --filter @open.asean.championship/simulation test`
(coverage via `test:coverage` with v8 thresholds).

## Landing — `packages/landing/e2e/smoke.spec.ts` (Playwright)

End-to-end against the static build:

1. `/simulation/league/all` — "Simulate league" → `55/55`, champion shown.
2. `/simulation/league/tier` — "Simulate league" → `50/50`, both tier
   champions shown.
3. `/simulation/league/top8` — qualifying + final complete → champion shown.
4. `/simulation/cup/single` — "Simulate cup" → `10/10`, champion shown.
5. `/simulation/cup/league` — "Simulate league phase" then knockout →
   champion shown.
6. `/simulation/east-asia/cup`, `/simulation/conferences/east-west/1-division`,
   `/simulation/conferences/east-west-south-central/2-division` and
   `/simulation/conferences/east-west-south-central/cup` —
   chooser links verified; leaf simulators smoke-tested for the simulate
   controls and completion counters.

Run: `pnpm --filter @open.asean.championship/landing test:e2e`
(requires `pnpm build` first or the Playwright webServer config).

## Data pipeline

- `uv sync` must succeed in `packages/data`.
- Manual check: regenerated CSVs have the expected row counts (11 ASEAN,
  46 AFC, 20 East Asia, 47 conference); generated `*-rankings.ts` diffs
  are limited to the generated header + team entries.

## Conventions

- Determinism tests assert replay equality — never weaken them to
  accommodate `Math.random()` or unordered iteration.
- e2e specs target role/text selectors, not CSS classes.

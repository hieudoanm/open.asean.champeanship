# 10 — Implementation Plan

The repo was built in this order; the sequence is preserved for future
formats or ports.

## Milestones

1. **Scaffold** — pnpm + Turborepo workspace, Next.js 16 static-export
   landing, TypeScript strict configs, ESLint, Prettier, Husky hooks,
   commitlint, Renovate.
2. **Data pipeline** — `packages/data` uv project + `sync_asean.py`/`sync_asian.py`/`sync_east_asean.py`
   extracting 11 ASEAN teams from the upstream FIFA snapshot into
   CSV/JSON and generated `src/rankings.ts`; `sync-data.mjs` mirror into
   the landing.
3. **Engine core** — `random.ts` (FNV-1a + PRNG + Poisson), `match.ts`
   (ratings → xG → goals → ET/pens), `league.ts` (circle-method schedule,
   simulate, standings, info), `cup.ts` (bracket, propagation).
4. **Engine tests** — Vitest invariants for schedule shape, pairing
   uniqueness, determinism, standings, cup
   propagation.
5. **League UI** — `LeagueApp` + shared panel components; localStorage
   persistence; import/export.
6. **Cup UI** — `CupApp` bracket columns and match controls.
7. **Tiered league** — `createTieredLeague` engine functions +
   `TierLeagueApp` with tier switcher; `LeaguePanel` extracted for reuse.
8. **Hubs & marketing** — `/simulation` and `/simulation/league` chooser
   pages, landing page, sitemap, robots/manifest.
9. **E2E + CI** — Playwright smoke specs per format; GitHub Actions
   workflow (install → lint/typecheck/test/build → Pages deploy).
10. **Docs & branding** — this spec series, README/AGENTS updates,
    `assets/` SVG → PNG pipeline into `public/`.

## Rules for new formats

- Add engine functions to `packages/simulation/src/` (new module +
  `index.ts` re-export), keep them pure.
- Add a route under `src/app/simulation/...` plus a card on the relevant
  hub page and a sitemap entry.
- Persist under a new `localStorage` key; reuse `LeaguePanel`/`CupApp`
  patterns where the shape allows.
- Extend `engine.test.ts` invariants and `smoke.spec.ts` coverage.

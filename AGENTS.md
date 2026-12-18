# AGENTS.md — open.asean.championship

A pnpm + Turborepo monorepo containing a deterministic ASEAN football championship simulator. It combines the static simulator application pattern of `open.champions.league` with the framework-free TypeScript engine and FIFA ranking provenance of `open.fifa.world.cup`.

## Structure

- `packages/simulation` (`@open.asean.championship/simulation`) — pure TypeScript engine: rankings, deterministic random/Poisson match simulation, round-robin league, seeded cup.
- `packages/landing` (`@open.asean.championship/landing`) — Next.js 16 static export; marketing page plus nine simulator routes: `/simulation/league/{all,tier,top8}`, `/simulation/cup/{single,double,league}` and `/simulation/east-asia/{league,tier,cup}`.
- `packages/data` — uv Python project; `sync_rankings.py` extracts the 11 ASEAN associations and `sync_east_asia.py` adds the nine East Asian teams (20 total) from the sibling `open.fifa.world.cup` checkout into `csv/`, `*_teams.json`, and the generated `packages/simulation/src/{rankings,east-asia-rankings}.ts`. `packages/landing/scripts/sync-data.mjs` mirrors the JSON into `src/data/`.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm rankings:sync
pnpm --filter @open.asean.championship/landing test:e2e
```

## Conventions

- Keep the engine framework-free and side-effect-free; browser persistence and file download/upload belong only in `packages/landing`.
- Determinism is load-bearing: match randomness must derive only from tournament seed and match id. Never use `Math.random()` or wall-clock time inside `packages/simulation/src`.
- All matches are neutral — no home/away concept anywhere; fixture orientation is display-only.
- The all league is fixed at 11 teams, 11 rounds, 55 matches, one bye per team. The tiered league puts seeds 1–6 in tier 1 and seeds 7–11 in tier 2, each playing a double round robin (50 matches total). The top-eight format auto-qualifies ranks 1–7, plays a ranks 8–11 qualifying round robin, then a top-8 final round robin.
- The single/double cups are fixed at 11 teams: seeds 1–5 receive byes; seeds 6–11 play preliminaries 6v11, 7v10, 8v9; winners fill seeds 6–8 of the bracket. The league-phase cup fields 12 teams (11 ASEAN + Australia) in two odd/even-seeded groups of six with one combined table: positions 1–2 auto-advance, 3–6 play playoffs (3v6, 4v5), then one-off semis and a neutral final; every knockout tie is single-legged.
- Keep `output: 'export'` in the landing Next config. Production `basePath`/`assetPrefix` are `/open.asean.championship`.
- `packages/simulation/src/rankings.ts` and `east-asia-rankings.ts` are generated. Regenerate through `pnpm rankings:sync` (`uv run` in `packages/data`); do not hand-edit them.
- Preserve the generated Next.js agent-rules block in `packages/landing/AGENTS.md` when editing that file.

## Validation

Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and preferably `pnpm --filter @open.asean.championship/landing test:e2e` after engine or UI changes.

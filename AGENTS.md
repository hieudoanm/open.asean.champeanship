# AGENTS.md — open.asian.championship

A pnpm + Turborepo monorepo containing a deterministic Asian football championship simulator. It combines the static simulator application pattern of `open.champions.league` with the framework-free TypeScript engine and FIFA ranking provenance of `open.fifa.world.cup`.

## Structure

- `packages/simulation` (`@open.asian.championship/simulation`) — pure TypeScript engine: rankings, deterministic random/Poisson match simulation, round-robin league, seeded cup.
- `packages/landing` (`@open.asian.championship/landing`) — Next.js 16 static export; marketing page plus simulator routes: `/simulation/league/{all,tier,top8}`, `/simulation/cup/{single,double,league}`, `/simulation/east-asia/{league,tier,cup}` and `/simulation/conferences/{east-west,east-west-south-central}` with per-division-count subroutes (`{group}/{1,2,3,4}-division`) plus the four-conference cup at `/simulation/conferences/east-west-south-central/cup`.
- `packages/data` — uv Python project; `sync_asean.py` extracts the 11 ASEAN associations, `sync_asian.py` extracts all 46 AFC teams, and `sync_east_asean.py` adds the nine East Asian teams (20 total), and `sync_conferences.py` builds the 47-team AFC conference set from the sibling `open.fifa.world.cup` checkout into `csv/`, `json/*_teams.json`, and the generated `packages/simulation/src/{rankings,asian-rankings,east-asia-rankings,conference-rankings}.ts`. `packages/landing/scripts/sync-data.mjs` mirrors the JSON into `src/data/`.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm rankings:sync
pnpm --filter @open.asian.championship/landing test:e2e
```

## Conventions

- Keep the engine framework-free and side-effect-free; browser persistence and file download/upload belong only in `packages/landing`.
- Determinism is load-bearing: match randomness must derive only from tournament seed and match id. Never use `Math.random()` or wall-clock time inside `packages/simulation/src`.
- All matches are neutral — no home/away concept anywhere; fixture orientation is display-only.
- The all league is fixed at 11 teams, 11 rounds, 55 matches, one bye per team. The tiered league puts seeds 1–6 in the Elite tier and seeds 7–11 in the Challenger tier, each playing a double round robin (50 matches total). The top-eight format auto-qualifies ranks 1–7, plays a ranks 8–11 qualifying round robin, then a top-8 final round robin.
- The single/double cups are fixed at 11 teams: seeds 1–5 receive byes; seeds 6–11 play preliminaries 6v11, 7v10, 8v9; winners fill seeds 6–8 of the bracket. The league-phase cup fields 12 teams (11 ASEAN + Australia) in two odd/even-seeded groups of six with one combined table: positions 1–2 auto-advance, 3–6 play playoffs (3v6, 4v5), then one-off semis and a neutral final; every knockout tie is single-legged.
- The conference championships use the 47 AFC member associations. East–West uses East 23/West 24 with positions 1–12 auto-advancing and 13–20 playing for four round-of-16 places per conference. The divisional variants use East 24/West 23: 3 divisions splits each conference into seeded A/B/C (each Division A top four enters the conference knockout); 4 divisions splits each conference into A–D (East 6/6/6/6, West 6/6/6/5) with adjacent-division promotion/relegation and Division A top two meeting in cross-conference semi-finals. The four-conference variant uses East 11 (one bye per round), West/Southeast/Central South 12, positions 1–6 auto-advancing and 7–10 playing for two quarter-final places per conference. Divisional variants nest under `/simulation/conferences/{group}/{n}-division`: east-west offers 2 divisions (Elite/Challenger per conference; Challenger top two auto-promote with positions 3–6 in a promotion playoff and Elite bottom three demote; Elite ranks 3–6 play cross-conference playoffs; winners join the Elite top two of each conference in a seeded eight-team bracket (higher-ranked conference #1 takes seed 1, playoff winners seeds 5–8 by FIFA rank; QF 1v8/4v5/3v6/2v7) decided by semi-finals and a final), 3 divisions (A/B/C per conference, top-four Division A knockout) and 4 divisions (A–D per conference, top-two Division A cross-conference semi-finals) alongside its 1-division format; east-west-south-central offers 2 divisions (Elite/Challenger per conference, top-two Elite cross-conference knockout) plus a cup (`confcup.ts`, `FourConferenceCupApp`) where seeds 1–17 advance to the round of 32, seeds 18–47 play 15 qualifying ties, and the winners join a single-elimination bracket.
- Keep `output: 'export'` in the landing Next config. Production `basePath`/`assetPrefix` are `/open.asian.championship`.
- `packages/simulation/src/rankings.ts`, `asian-rankings.ts`, `east-asia-rankings.ts`, and `conference-rankings.ts` are generated. Regenerate through `pnpm rankings:sync` (`uv run` in `packages/data`); do not hand-edit them.
- Preserve the generated Next.js agent-rules block in `packages/landing/AGENTS.md` when editing that file.

## Validation

Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and preferably `pnpm --filter @open.asian.championship/landing test:e2e` after engine or UI changes.

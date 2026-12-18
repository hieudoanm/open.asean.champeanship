# open.asian.championship

A deterministic Asian football championship simulator built from the architecture of `open.champions.league` and the ranking/match engine conventions of `open.fifa.world.cup`.

## Formats

Sixteen deterministic formats. Six run over the same 11 ASEAN teams (the league-phase cup adds invited Australia as a 12th side); three expanded variants run over a combined 20-team East Asia + ASEAN field; seven AFC-wide conference formats use all 47 AFC member associations. Every match is neutral — the whole championship is hosted in one country, so there is no home advantage.

### League

- **All** (`/simulation/league/all`) — 11 teams, single round robin: 11 rounds, 55 matches, one bye per round.
- **Tier** (`/simulation/league/tier`) — seeds 1–6 form the Elite tier, seeds 7–11 form the Challenger tier; each plays a double round robin (30 + 20 = 50 matches) in lockstep rounds.
- **Top 8** (`/simulation/league/top8`) — ranks 1–7 auto-qualify; ranks 8–11 play a qualifying round robin (3 rounds, 6 matches) for the eighth berth; the resulting top eight play a single round-robin final (7 rounds, 28 matches) for the champion.

### Cup

- **Single elimination** (`/simulation/cup/single`) — 11 teams: seeds 1–5 receive byes; seeds 6–11 play preliminaries 6v11, 7v10, 8v9; winners fill seeds 6–8 of an eight-team bracket. 10 single-leg matches; level scores go to extra time then penalties.
- **Double elimination** (`/simulation/cup/double`) — same seeding, but from the quarter-finals a winners-and-losers bracket gives every team a second chance (preliminary losers are out immediately). 17 matches, or 18 when the bracket reset is required.
- **League phase** (`/simulation/cup/league`) — 12 teams (11 ASEAN + Australia) split by odd/even seeds into two groups of six; teams play only inside their group (5 rounds, 30 matches) while one combined table ranks all twelve. Positions 1–2 auto-advance to one-off semi-finals; positions 3–6 play playoffs (3v6, 4v5); winners meet in a neutral final. Every knockout tie is single-legged.

### East Asia + ASEAN (20 teams)

- **All** (`/simulation/east-asia/league`) — 20 teams, single round robin: 19 rounds, 190 matches, no byes.
- **Tier** (`/simulation/east-asia/tier`) — Elite (top ten seeds) and Challengers (bottom ten), each a single round robin: 9 rounds, 45 matches per tier.
- **Cup** (`/simulation/east-asia/cup`) — seeds 1–12 advance to the round of 16; seeds 13–20 play four qualifying ties (13v20, 14v19, 15v18, 16v17). Winners join the round of 16, then quarter-finals, semi-finals and a neutral final — 19 single-leg decisive matches.

### AFC conferences (47 teams)

- **East–West** (`/simulation/conferences/east-west/1-division`) — East (23 teams, one bye per round) and West (24 teams) each play a conference round robin: 529 league matches. Positions 1–12 advance directly; positions 13–20 contest four playoffs to complete each 16-team conference bracket. Conference winners meet in the final.
- **East–West divisions** — under `/simulation/conferences/east-west`: **2 divisions** (`/2-division`) splits each conference into Elite and Challenger (253 league matches) — Challenger top two auto-promote while positions 3–6 contest a promotion playoff; Elite bottom three demote; Elite ranks 3–6 of each conference play cross-conference playoffs; winners join the Elite top two of each conference in a seeded eight-team bracket (quarter-finals 1v8/4v5/3v6/2v7) decided by semi-finals and a final; **3 divisions** (`/3-division`) splits East 8/8/8 and West 8/8/7 (161 league matches) with each Division A top four reaching the conference knockout; **4 divisions** (`/4-division`) splits each conference into Divisions A–D — East 6/6/6/6, West 6/6/6/5 (115 league matches) — with top-two promotions and bottom-two relegations between adjacent divisions, and Division A top two meeting in cross-conference semi-finals.
- **East · West · Southeast · Central South** — three formats under `/simulation/conferences/east-west-south-central`: **1 division** (`/1-division`) fields four conferences (253 league matches): East has 11 teams including Bangladesh (*) — fielded there as the easternmost SAFF member although it belongs to the South subregion; Southeast has the 12 AFF teams with the Philippines returned; West is WAFF and Central South is CAFA + SAFF. Positions 1–6 advance directly; positions 7–10 contest two playoffs to complete each eight-team bracket. East meets Southeast and West meets Central South before the final. **2 divisions** (`/2-division`) splits each conference into Elite and Challenger (115 league matches) — Challenger top two promote, Elite bottom two demote, and Elite top two per conference join a cross-conference quarter-final/semi-final/final knockout. **Cup** (`/cup`) is a single-elimination format: seeds 1–17 advance directly to the round of 32 while seeds 18–47 play 15 qualifying ties (highest vs lowest), followed by round of 32, round of 16, quarter-finals, semi-finals and a neutral final — 46 single-leg decisive matches.

All formats share a configurable match variance (Calm / Balanced / Wild) that jitters expected goals to produce realistic upsets.

## Rankings

`packages/simulation/src/{rankings,asian-rankings,east-asia-rankings,conference-rankings}.ts` are generated by `packages/data/{sync_asean,sync_asian,sync_east_asean,sync_conferences}.py` (uv) from the frozen FIFA ranking snapshot in the sibling `open.fifa.world.cup` repository — the same extraction also publishes `csv/{asean,asian,east_asia,conference}_teams.csv` and `json/{asean,asian,east_asia,conference}_teams.json`, mirrored to `packages/landing/src/data/` on dev/build. The current snapshot is the FIFA men's world ranking of 18 November 2026.

Refresh it with:

```bash
pnpm rankings:sync
```

By default the script reads `../open.fifa.world.cup/packages/simulation/src/rankings.ts`. Override the source with `FIFA_RANKINGS_TS=/path/to/rankings.ts`.

## Commands

```bash
pnpm install
pnpm dev            # Next.js development server
pnpm build          # simulation dist + static landing export in packages/landing/out
pnpm typecheck
pnpm lint
pnpm test
pnpm --filter @open.asian.championship/landing test:e2e
```

## Structure

- `packages/simulation` — framework-free deterministic TypeScript engine and Vitest invariant suite
- `packages/landing` — Next.js static-export application with simulator routes under `/simulation`
- `packages/data` — uv project (`sync_asean.py`, `sync_asian.py`, `sync_east_asean.py`, `sync_conferences.py`) producing CSV/JSON/rankings.ts
- `packages/landing/scripts/sync-data.mjs` — mirrors `asean_teams.json` into the landing

Every match is deterministic from `${tournamentSeed}:${matchId}`; repeating a seed reproduces the complete competition.

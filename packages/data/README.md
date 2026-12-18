# packages/data

Data package for **open.asean.champeanship** — extracts the 11 ASEAN
associations from the frozen FIFA ranking snapshot in the sibling
`open.fifa.world.cup` repository and publishes them as CSV + JSON + the
generated `rankings.ts` the simulation engine consumes.

## Layout

```
packages/data/
├── pyproject.toml          # uv project (no runtime deps)
├── .python-version         # pinned Python
├── sync_rankings.py        # upstream rankings.ts → csv/json/rankings.ts
├── csv/asean_teams.csv     # generated — 11 teams, rank order
├── asean_teams.json        # generated — JSON mirror for the landing
└── json/                    # (reserved)
```

## Commands

```bash
uv sync                                  # create .venv
uv run python sync_rankings.py           # regenerate all outputs
pnpm rankings:sync                       # same, from the repo root
```

`FIFA_RANKINGS_TS=/path/to/rankings.ts` overrides the default upstream
path (`../open.fifa.world.cup/packages/simulation/src/rankings.ts`).

The landing picks up `asean_teams.json` automatically via
`scripts/sync-data.mjs` on `pnpm dev`/`pnpm build`.

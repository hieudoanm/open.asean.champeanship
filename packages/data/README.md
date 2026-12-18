# packages/data

Data package for **open.asian.championship** — extracts the 11 ASEAN
associations from the frozen FIFA ranking snapshot in the sibling
`open.fifa.world.cup` repository and publishes them as CSV + JSON + the
generated `rankings.ts` the simulation engine consumes.

## Layout

```
packages/data/
├── pyproject.toml          # uv project (no runtime deps)
├── .python-version         # pinned Python
├── sync_asean.py           # upstream rankings.ts → csv/json/rankings.ts (11 ASEAN)
├── sync_asian.py           # upstream rankings.ts → csv/json/asian-rankings.ts (46 AFC)
├── sync_east_asean.py      # + 9 East Asian teams → csv/json/east-asia-rankings.ts (20)
├── sync_conferences.py     # 47 AFC + NZ → csv/json/conference-rankings.ts (48)
├── csv/                    # generated — *_teams.csv, rank order
└── json/                   # generated — *_teams.json mirrors for the landing
```

## Commands

```bash
uv sync                                  # create .venv
uv run python sync_asean.py && uv run python sync_asian.py && uv run python sync_east_asean.py && uv run python sync_conferences.py  # regenerate all outputs
# or from the repo root: pnpm rankings:sync
pnpm rankings:sync                       # same, from the repo root
```

`FIFA_RANKINGS_TS=/path/to/rankings.ts` overrides the default upstream
path (`../open.fifa.world.cup/packages/simulation/src/rankings.ts`).

The landing picks up `json/*_teams.json` automatically via
`scripts/sync-data.mjs` on `pnpm dev`/`pnpm build`.

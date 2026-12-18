# packages/data

Data package for open.asian.championship. Sources teams from the frozen
FIFA ranking snapshot in the sibling `open.fifa.world.cup` checkout and
publishes CSV + JSON for the landing. Three datasets, all sorted by FIFA
rank:

- `sync_asean.py` — the 11 ASEAN associations → `csv/asean_teams.csv`,
  `json/asean_teams.json`, `packages/simulation/src/rankings.ts`
- `sync_asian.py` — all 46 AFC teams → `csv/asian_teams.csv`,
  `json/asian_teams.json`, `packages/simulation/src/asian-rankings.ts`
- `sync_east_asean.py` — 11 ASEAN + 9 East Asian teams (20 total) →
  `csv/east_asia_teams.csv`, `json/east_asia_teams.json`,
  `packages/simulation/src/east-asia-rankings.ts`
- `sync_conferences.py` — 47 AFC members + invited New Zealand (48 total)
  → `csv/conference_teams.csv`, `json/conference_teams.json`,
  `packages/simulation/src/conference-rankings.ts`

## Environment

- Python managed with [uv](https://docs.astral.sh/uv/)
- Python version pinned in `.python-version`
- Set up with `uv sync` — creates `.venv` from `pyproject.toml` / `uv.lock`

## Data

- `csv/*_teams.csv` + `json/*_teams.json` — team rows (id, fifaTeamId,
  name, countryCode, confederation, fifaRank, previousRank, totalPoints,
  ratedMatches, flagUrl); the JSON mirrors are synced to
  `packages/landing/src/data/` by `packages/landing/scripts/sync-data.mjs`.
- `packages/simulation/src/{rankings,asian-rankings,east-asia-rankings}.ts`
  — generated TypeScript consumed by the engine (do not hand-edit).

## Refreshing data

```sh
uv run python sync_asean.py && uv run python sync_asian.py && uv run python sync_east_asean.py && uv run python sync_conferences.py
# or from the repo root: pnpm rankings:sync
```

Override the upstream snapshot with `FIFA_RANKINGS_TS=/path/to/rankings.ts`
(default: `../open.fifa.world.cup/packages/simulation/src/rankings.ts`).

## Verification

- `uv sync` must succeed
- Validate CSV loads: `uv run python -c "import csv; print(len(list(csv.DictReader(open('csv/asean_teams.csv')))))"` → 11

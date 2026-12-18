# 12 — Operations

## Everyday commands (repo root)

```bash
pnpm install                 # workspace install (also sets up husky hooks)
pnpm dev                     # turbo dev — landing on :3000
pnpm build                   # simulation dist + landing out/
pnpm typecheck               # tsc --noEmit per package
pnpm lint                    # eslint per package
pnpm test                    # vitest per package
pnpm format                  # prettier --write
pnpm rankings:sync           # refresh rankings from upstream (uv)
```

Landing-specific:

```bash
pnpm --filter @open.asian.championship/landing test:e2e   # playwright
pnpm --filter @open.asian.championship/landing dev        # next dev
```

Data-specific (`packages/data`, uv-managed):

```bash
cd packages/data
uv sync                                  # create .venv from uv.lock
uv run python sync_asean.py && uv run python sync_asian.py && uv run python sync_east_asean.py  # regenerate all outputs
FIFA_RANKINGS_TS=/path/to/rankings.ts pnpm rankings:sync
```

## Pipeline order

`dev`/`build` in the landing run `sync:data` first, which copies
`packages/data/asean_teams.json` → `src/data/`. The engine's
`rankings.ts` is **not** auto-regenerated — run `pnpm rankings:sync`
explicitly when the upstream FIFA snapshot changes.

## CI

`.github/workflows/ci.yaml` mirrors `pnpm lint && typecheck && test &&
build`; Pages deploy publishes `packages/landing/out` from `master`.

## Troubleshooting

| Symptom                                            | Likely cause             | Fix                                                           |
| -------------------------------------------------- | ------------------------ | ------------------------------------------------------------- |
| `Cannot find module '@/components/simulation/...'` | missing component file   | create it or fix the import                                   |
| `rankings.ts` stale after FIFA update              | generator not re-run     | `pnpm rankings:sync`                                          |
| Landing shows old data                             | `src/data` not synced    | run `pnpm --filter .../landing sync:data` (auto on dev/build) |
| `uv: command not found`                            | uv not installed         | `brew install uv` / see astral.sh                             |
| Playwright fails locally                           | browsers not installed   | `pnpm --filter .../landing exec playwright install`           |
| Hooks not running                                  | husky not installed      | `pnpm install` (runs `prepare`)                               |
| Commit rejected by commitlint                      | non-conventional message | use `type(scope): subject`                                    |

## Invariants to protect

- `packages/simulation` stays framework-free and deterministic — no
  `Math.random()`, no `Date.now()`, no unordered-map iteration in engine
  paths.
- `output: 'export'` and the production `basePath` must not change.
- `rankings.ts` is generated — never hand-edit; change the generator or
  the upstream source instead.

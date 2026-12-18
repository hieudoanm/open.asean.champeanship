# 11 — Deployment

## Target

GitHub Pages at `https://hieudoanm.github.io/open.asean.championship/`
— static export only, no server.

## Build

```bash
pnpm install
pnpm build        # turbo: simulation dist → landing static export (out/)
```

`packages/landing/next.config.ts` sets:

```ts
output: 'export',
basePath: NODE_ENV === 'production' ? '/open.asean.championship' : '',
assetPrefix: NODE_ENV === 'production' ? '/open.asean.championship' : '',
```

Local dev serves at `/` (no basePath); production assets resolve under the
repo path. Keep `output: 'export'` — no API routes or server features.

## CI (`/.github/workflows/ci.yaml`)

- Triggers: push/PR touching `packages/**`, `scripts/**`, workspace files.
- Steps: pnpm 12.28.0 + Node from `.nvmrc` → `pnpm install` →
  `pnpm lint` / `typecheck` / `test` / `build` (turbo).
- Deploy: on `master`, uploads `packages/landing/out` to GitHub Pages.

## Local preview of the production build

```bash
pnpm build
pnpm --filter @open.asean.championship/landing exec serve out
# or any static server pointed at packages/landing/out with the basePath
```

Note: `out/` uses absolute asset paths under `/open.asean.championship`,
so serve it at that path prefix (e.g. `serve -s out` with a rewrite or a
GitHub Pages-like host).

## Data refresh deploy note

`rankings.ts` is generated and committed — after running
`pnpm rankings:sync`, commit the regenerated file so the deployed bundle
reflects the new snapshot.

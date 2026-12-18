# 08 — Tech Stack

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Language | TypeScript (strict), Node 26 (`.nvmrc`/`.node-version`)          |
| Monorepo | pnpm 12 workspaces + Turborepo (`turbo.json`)                    |
| Engine   | `packages/simulation` — zero-runtime-dep pure TS                 |
| Site     | Next.js 16, `output: 'export'`, App Router                       |
| Styling  | Tailwind CSS 4 + DaisyUI 5, `react-icons/pi`                     |
| Testing  | Vitest 5 (unit), Playwright 1.66 (e2e)                           |
| Data     | Python 3.12 via uv (`packages/data`), stdlib only                |
| CI       | GitHub Actions (`pnpm lint/typecheck/test/build` + Pages deploy) |
| Hooks    | Husky + lint-staged (prettier) + commitlint                      |
| Branding | `assets/` SVG → `svg-to-png.sh` → `sync-assets.sh` → `public/`   |

## Why these choices

- **Pure TS engine** — mirrors `open.champions.league`'s "logic in a
  testable core, thin UI" pattern without needing Rust/WASM for an
  11-team scale.
- **Static export** — GitHub Pages friendly; no server costs; entire
  simulation runs client-side.
- **uv for data** — reproducible Python env (`uv.lock`, `.python-version`)
  for the one-off ranking extraction script; no heavyweight deps.
- **Generated `rankings.ts`** — the engine stays self-contained (no JSON
  import at runtime); provenance comment points back to the generator.

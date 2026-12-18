# AGENTS.md — packages/landing

Next.js 16 static-export application for the Asian championship simulator. Routes are `/` plus `/simulation` hubs and leaf simulators: `/simulation/league/{all,tier,top8}`, `/simulation/cup/{single,double,league}`, `/simulation/east-asia/{league,tier,cup}`, `/simulation/conferences/east-west/{1,3,4}-division` and `/simulation/conferences/east-west-south-central/{1,2}-division`. UI state is persisted in browser localStorage; all competition logic comes from `@open.asian.championship/simulation`.

Keep `output: "export"` and the production `/open.asian.championship` base path. Use the monochrome DaisyUI theme, with red reserved for errors. Validate with `pnpm --filter @open.asian.championship/landing typecheck`, `lint`, `test`, `test:e2e`, and a root `pnpm build` after changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

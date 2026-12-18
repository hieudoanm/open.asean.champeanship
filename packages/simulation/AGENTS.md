# AGENTS.md — packages/simulation

Pure TypeScript, zero-runtime-dependency ASEAN championship engine. It owns the generated FIFA ranking snapshot, deterministic Poisson match simulation, 11-team round-robin league, and 11-team seeded cup.

Keep all functions pure and DOM-free. Engine output must be reproducible from the same tournament seed. Run `pnpm --filter @open.asean.championship/simulation typecheck`, `lint`, `test`, and `build` after changes.

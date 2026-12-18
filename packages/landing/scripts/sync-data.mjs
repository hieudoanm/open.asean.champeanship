#!/usr/bin/env node
// Copy the canonical teams JSON from packages/data into the landing.
// Runs automatically on `pnpm dev`/`pnpm build` (see package.json scripts).

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const landingRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(landingRoot, "../..");
const targetDir = resolve(landingRoot, "src/data");
mkdirSync(targetDir, { recursive: true });

for (const name of [
  "asean_teams.json",
  "asian_teams.json",
  "east_asia_teams.json",
  "conference_teams.json",
]) {
  const source = resolve(repoRoot, "packages/data/json", name);
  const target = resolve(targetDir, name);
  copyFileSync(source, target);
  console.log(`wrote ${target}`);
}

#!/usr/bin/env node
// Copy the canonical ASEAN teams JSON from packages/data into the landing.
// Runs automatically on `pnpm dev`/`pnpm build` (see package.json scripts).

import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const landingRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(landingRoot, '../..');
const source = resolve(repoRoot, 'packages/data/asean_teams.json');
const targetDir = resolve(landingRoot, 'src/data');
const target = resolve(targetDir, 'asean_teams.json');

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);
console.log(`wrote ${target}`);

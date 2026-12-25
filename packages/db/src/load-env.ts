import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from 'dotenv';

/** Load repo-root `.env` when running db CLI from any workspace package cwd. */
function loadRepoEnv(): void {
  let dir = process.cwd();
  for (let depth = 0; depth < 8; depth += 1) {
    const envPath = resolve(dir, '.env');
    if (existsSync(envPath)) {
      config({ path: envPath });
      return;
    }
    const parent = resolve(dir, '..');
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
}

loadRepoEnv();

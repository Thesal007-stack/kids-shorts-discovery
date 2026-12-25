import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from 'dotenv';

function loadEnvFileFromAncestors(startDir: string): boolean {
  let dir = startDir;
  for (let depth = 0; depth < 8; depth += 1) {
    const envPath = resolve(dir, '.env');
    if (existsSync(envPath)) {
      config({
        path: envPath,
        // Local .env should win over empty machine-level vars (common on Windows).
        override: process.env.KID_SHORTS_ENV !== 'production',
      });
      return true;
    }
    const parent = resolve(dir, '..');
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
  return false;
}

if (!loadEnvFileFromAncestors(__dirname)) {
  loadEnvFileFromAncestors(process.cwd());
}

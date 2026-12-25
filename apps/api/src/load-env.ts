import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from 'dotenv';

let dir = process.cwd();
for (let depth = 0; depth < 8; depth += 1) {
  const envPath = resolve(dir, '.env');
  if (existsSync(envPath)) {
    config({ path: envPath });
    break;
  }
  const parent = resolve(dir, '..');
  if (parent === dir) {
    break;
  }
  dir = parent;
}

import { randomBytes } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from '@playwright/test';

const port = '3218';
const origin = 'http://127.0.0.1:' + port;
process.env.FSDA_NEXT_LAB_DB ??= join(mkdtempSync(join(tmpdir(), 'fsda-next-lab-')), 'courses.sqlite');
process.env.FSDA_NEXT_LAB_ADMIN_SESSION ??= randomBytes(32).toString('hex');

export default defineConfig({
  testDir: './tests',
  use: { baseURL: origin },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port ' + port,
    url: origin,
    timeout: 60_000,
  },
});

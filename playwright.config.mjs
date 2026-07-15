import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const port = Number(process.env.PORT || 4173);
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${port}`;
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browserChannel = process.env.PLAYWRIGHT_CHANNEL ||
  (process.platform === 'win32' && existsSync(edgePath) ? 'msedge' : undefined);

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './tests/.artifacts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  timeout: 30_000,
  expect: {
    timeout: 5_000
  },
  use: {
    baseURL,
    browserName: 'chromium',
    channel: browserChannel,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  webServer: process.env.BASE_URL ? undefined : {
    command: 'node tests/server.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 10_000
  }
});

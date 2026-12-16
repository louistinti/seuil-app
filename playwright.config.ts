import { defineConfig, devices } from '@playwright/test';

// PORT_E2E : un port par worktree, pour tester deux branches en même temps sur la même machine.
// Avec un port choisi, le serveur est toujours lancé par ces tests : jamais celui d'une autre branche.
const PORT = Number(process.env.PORT_E2E || 4322);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // En local, le Chrome installé ; en CI, le Chromium de Playwright (npx playwright install chromium).
    channel: process.env.CI ? undefined : 'chrome',
  },
  projects: [
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-390', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: {
    command: `npm run build && npx astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI && !process.env.PORT_E2E,
    timeout: 120_000,
  },
});

import { defineConfig } from '@playwright/test';
const baseURL = 'http://127.0.0.1:4173' + (process.env.PAGES_BASE || '/');
export default defineConfig({
  testDir: 'tests', testMatch: '**/*.spec.ts', timeout: 60000,
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort', url: baseURL, reuseExistingServer: false },
  projects: [{ name: 'desktop', use: { viewport: { width: 1440, height: 920 } } }, { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }]
});

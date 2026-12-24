import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4186'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60000,
  workers: 2,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL,
    reducedMotion: 'reduce',
    timezoneId: 'Asia/Tashkent',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4186 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 45000,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', testIgnore: '**/mobile.spec.mjs', use: { browserName: 'firefox' } },
    { name: 'webkit', testIgnore: '**/mobile.spec.mjs', use: { browserName: 'webkit' } },
    { name: 'chrome', testIgnore: '**/mobile.spec.mjs', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'edge', testIgnore: '**/mobile.spec.mjs', use: { browserName: 'chromium', channel: 'msedge' } },
  ],
})

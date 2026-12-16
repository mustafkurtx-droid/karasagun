import { defineConfig } from '@playwright/test'
const port = Number(process.env.KARASAGUN_TEST_PORT || 4217)
const baseURL = `http://127.0.0.1:${port}`
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 90000,
  expect: { timeout: 15000 },
  use: {
    baseURL,
    channel: 'chromium',
    viewport: { width: 1366, height: 768 },
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
})



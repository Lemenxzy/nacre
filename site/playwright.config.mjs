import { defineConfig } from '@playwright/test'

const external = process.env.NACRE_TEST_URL
const baseURL = external || 'http://127.0.0.1:4386'
export default defineConfig({
  testDir: './tests',
  workers: 2,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  reporter: [['list'], ['junit', { outputFile: 'test-results/results.xml' }]],
  use: { baseURL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: external ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4386',
    url: baseURL, reuseExistingServer: false,
  },
})

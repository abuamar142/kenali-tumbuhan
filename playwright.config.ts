import { defineConfig } from '@playwright/test'

/**
 * Regresi UI kartu tanaman. Server memakai build produksi lokal (`vite preview`)
 * supaya yang diuji sama dengan bundle yang akan di-deploy.
 * Jalankan: bun run test:e2e
 */
export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'bun run build && bun run preview --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
})

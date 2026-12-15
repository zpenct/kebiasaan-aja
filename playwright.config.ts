import { defineConfig, devices } from '@playwright/test';

const WIDTHS = [360, 390, 430];

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    locale: 'id-ID',
    timezoneId: 'Asia/Makassar',
    trace: 'retain-on-failure',
    // Opsional: PW_CHANNEL=chrome memakai Chrome terpasang bila Chromium Playwright belum diunduh.
    // Jangan memperbarui acuan visual dengan cara ini: rendernya sedikit beda.
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    ...WIDTHS.map((w) => ({
      name: `w${w}`,
      testIgnore: /visual|a11y|offline/,
      use: { ...devices['Desktop Chrome'], viewport: { width: w, height: 844 } },
    })),
    {
      name: 'visual',
      testMatch: /visual|a11y|offline/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
      },
    },
  ],
});

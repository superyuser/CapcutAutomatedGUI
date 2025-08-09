import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for CapCut automation
 * Optimized for web automation with longer timeouts for video processing
 */
export default defineConfig({
  testDir: './app/adapters/capcut',
  fullyParallel: false, // Sequential execution for video editing
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Single worker to avoid conflicts
  reporter: 'html',
  timeout: 120000, // 2 minutes for complex operations
  expect: {
    timeout: 30000 // 30 seconds for element interactions
  },
  use: {
    baseURL: 'https://www.capcut.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: false, // Show browser for debugging
    viewport: { width: 1920, height: 1080 },
    ignoreHTTPSErrors: true,
    permissions: ['microphone', 'camera', 'clipboard-read', 'clipboard-write']
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    }
  ],
  webServer: undefined // No local server needed for CapCut web
});

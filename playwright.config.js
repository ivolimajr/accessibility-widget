import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.WIDGET_CHROMIUM_PATH || undefined },
  },
});

const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 240_000,
  expect: {
    timeout: 60_000
  },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    browserName: 'chromium',
    baseURL: 'https://guess-the-song-eight-lac.vercel.app',
    headless: true,
    actionTimeout: 15_000,
    navigationTimeout: 45_000
  }
});

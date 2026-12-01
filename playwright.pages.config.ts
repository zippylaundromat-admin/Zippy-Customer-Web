import { defineConfig } from '@playwright/test'
import config from './playwright.config'

// Run after: npm run build -- --base=/Zippy-Customer-Web/
export default defineConfig({
  ...config,
  testMatch: '**/github-pages.spec.ts',
  use: { ...config.use, baseURL: 'http://127.0.0.1:5174/Zippy-Customer-Web/' },
  webServer: {
    command:
      'npm run preview -- --base=/Zippy-Customer-Web/ --host 127.0.0.1 --port 5174 --strictPort',
    url: 'http://127.0.0.1:5174/Zippy-Customer-Web/',
    reuseExistingServer: false,
    timeout: 30000,
  },
})

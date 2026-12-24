import { defineConfig } from '@playwright/test'

// Aparte de las demás: necesita la app empaquetada, que crea `npm run paquete`.
export default defineConfig({
  testDir: '.',
  testMatch: '*.e2e.ts',
  outputDir: '../../test-results/paquete',
  forbidOnly: true,
  timeout: 30_000
})

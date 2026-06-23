import { defineConfig } from 'vitest/config'

// Dedicated Vitest config (takes precedence over vite.config.ts) so the
// Cloudflare Vite plugin isn't loaded for pure unit tests. Tests that need
// Worker bindings should use @cloudflare/vitest-pool-workers instead.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})

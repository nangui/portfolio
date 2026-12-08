import { defineConfig } from 'vitest/config';

// The accessibility gate: real pages, from the build, in a real browser. Run `npm run build` first.
export default defineConfig({
  test: {
    globals: true,
    include: ['tests/a11y/**/*.test.ts'],
    globalSetup: 'tests/a11y/server.ts',
    testTimeout: 120_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts', 'eval/__tests__/**/*.test.ts', 'analysis/**/*.test.ts'],
    testTimeout: 60000,
    passWithNoTests: true,
  },
});

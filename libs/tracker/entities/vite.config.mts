/// <reference types='vitest' />
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig(() => ({
  resolve: {
    tsconfigPaths: true,
  },
  root: import.meta.dirname,
  cacheDir: '../../../node_modules/.vite/libs/tracker/entities',
  plugins: [angular({ tsconfig: 'tsconfig.spec.json' })],
  test: {
    name: 'tracker-entities',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    // Vitest drops the types without checking them, and the schema spec relies on them.
    typecheck: {
      enabled: true,
      tsconfig: 'tsconfig.spec.json',
      include: ['src/**/*.spec.ts'],
    },
    setupFiles: ['src/test-setup.ts', '../../../vitest-setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../../coverage/libs/tracker/entities',
      provider: 'v8' as const,
      reporter: ['text', 'json-summary'],
    },
  },
}));

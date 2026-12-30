/// <reference types='vitest' />
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

// CI runs in UTC, where a day read in the wrong zone still passes: use one with clock changes.
process.env['TZ'] = 'Europe/Madrid';

export default defineConfig(() => ({
  resolve: {
    tsconfigPaths: true,
  },
  root: import.meta.dirname,
  cacheDir: '../../../../node_modules/.vite/libs/eco-admin/requests/data-access',
  plugins: [angular({ tsconfig: 'tsconfig.spec.json' })],
  test: {
    name: 'eco-admin-requests-data-access',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/test-setup.ts', '../../../../vitest-setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../../../coverage/libs/eco-admin/requests/data-access',
      provider: 'v8' as const,
      reporter: ['text', 'json-summary'],
    },
  },
}));

/// <reference types='vitest' />
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig(() => ({
  resolve: {
    tsconfigPaths: true,
  },
  root: import.meta.dirname,
  cacheDir: '../../../../../node_modules/.vite/libs/eco-store/auth/feature/forgot-password-sent',
  plugins: [angular({ tsconfig: 'tsconfig.spec.json' })],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  test: {
    name: 'eco-store-auth-feature-forgot-password-sent',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/test-setup.ts', '../../../../../vitest-setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../../../../coverage/libs/eco-store/auth/feature/forgot-password-sent',
      provider: 'v8' as const,
    },
  },
}));

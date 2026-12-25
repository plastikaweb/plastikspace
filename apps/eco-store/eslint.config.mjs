import baseConfig from '../../eslint.config.mjs';
import nx from '@nx/eslint-plugin';
import * as espree from 'espree';
import globals from 'globals';

export default [
  ...baseConfig,
  // From the former root .eslintignore. basePath keeps the patterns on this folder whichever way
  // ESLint is run: the lint target passes this file as its config from the workspace root, and a
  // root `eslint` looks it up from each file. pocketbase/ holds only links to the local state of the
  // backend, which moved to apps/eco-pocketbase (META-42).
  { basePath: import.meta.dirname, ignores: ['pocketbase'] },
  ...nx.configs['flat/angular'],
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'eco',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'eco',
          style: 'kebab-case',
        },
      ],
    },
  },
  ...nx.configs['flat/angular-template'],
  {
    files: ['**/tailwind.config.js'],
    languageOptions: {
      parserOptions: {
        project: null,
      },
    },
  },
  // The build scripts run on Node, outside the Angular build.
  {
    files: ['**/*.cjs'],
    languageOptions: {
      parser: espree,
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      'no-undef': 'error',
    },
  },
  {
    ignores: ['**/vitest.config.*.timestamp*'],
  },
];

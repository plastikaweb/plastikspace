import * as espree from 'espree';
import globals from 'globals';
import baseConfig from '../../../eslint.config.mjs';

// These scripts run on Node, outside any Angular build: the lint target of eco-pocketbase-scripts
// reads them from here, with the block below.
const scriptRules = {
  '@typescript-eslint/no-unused-vars': 'off',
  '@typescript-eslint/no-empty-function': 'off',
  'no-undef': 'error',
};

export default [
  ...baseConfig,
  {
    files: ['**/*.js'],
    languageOptions: {
      parser: espree,
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      'no-undef': 'error',
    },
  },
];

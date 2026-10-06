// @ts-check
const { defineConfig } = require('eslint/config');
const rootConfig = require('../../eslint.config.js');

module.exports = defineConfig([
  ...rootConfig,
  {
    files: ['**/*.ts'],
    rules: {
      // Directives: `prTextInput`. Components: `pr-banner` on their own element,
      // `button[prButton]` on a native element (ADR 0002).
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'pr', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        [
          { type: 'element', prefix: 'pr', style: 'kebab-case' },
          { type: 'attribute', prefix: 'pr', style: 'camelCase' },
        ],
      ],
      '@angular-eslint/directive-class-suffix': 'off',
      '@angular-eslint/component-class-suffix': 'off',
    },
  },
  {
    // Seam 1: tests use the library the way an app does, through public entry points.
    files: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['./*', '../*'],
              message: 'Seam 1 tests import through public entry points, e.g. ngx-primer/button.',
            },
          ],
        },
      ],
    },
  },
]);

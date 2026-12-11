// @ts-check
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  // src/utils/marks.ts, src/utils/highlights.ts and src/constants/tags.ts are
  // shared with react-skeletonix and linted there; keep them identical to it.
  { ignores: ['dist', 'node_modules', 'out-tsc', 'src/utils/marks.ts', 'src/utils/highlights.ts', 'src/constants/tags.ts'] },
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, ...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    rules: {
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'skx', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'skx', style: 'kebab-case' }],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended],
  },
  {
    files: ['scripts/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
);

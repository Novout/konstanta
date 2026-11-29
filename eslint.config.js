// @ts-check
const js = require('@eslint/js');
const globals = require('globals');
const tseslint = require('typescript-eslint');

module.exports = tseslint.config(
  { ignores: ['build/**', 'docs/**', 'node_modules/**', 'obs/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      'no-constant-condition': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-expressions': [
        'error',
        { allowTernary: true, allowShortCircuit: true }
      ]
    }
  },
  {
    // Código de colisão que declara as variáveis antes e atribui depois.
    // Collision math that declares variables up front and assigns later.
    files: ['src/core/pixi/plugins/**/*.ts', 'src/core/event/sprite.ts'],
    rules: { 'prefer-const': 'off', 'no-useless-assignment': 'off' }
  },
  {
    files: ['**/*.js', '**/*.cjs'],
    rules: { '@typescript-eslint/no-require-imports': 'off' }
  }
);

// Flat config ESLint 9 — Expo SDK 54 + prettier.
// Aturan yang bentrok dengan prettier dimatikan di entri terakhir.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/**', '.expo/**', 'node_modules/**', '_scratch/**', 'assets/**'],
  },
]);

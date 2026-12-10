// Jest config — preset jest-expo (babel-preset-expo menangani TS/TSX + mock modul native).
module.exports = {
    preset: 'jest-expo',
    testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
    collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/__tests__/**'],
};

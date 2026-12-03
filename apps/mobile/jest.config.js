module.exports = {
  preset: 'jest-expo',
  resolver: undefined,
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  setupFilesAfterEnv: ['<rootDir>/test-utils/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  // transformIgnorePatterns is provided by jest-expo and already understands
  // pnpm's node_modules/.pnpm layout. Do not override it here.
  collectCoverageFrom: ['services/cloudflare.ts'],
};

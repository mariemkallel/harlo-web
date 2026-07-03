/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/*.test.ts'],
  clearMocks: true,
  setupFiles: ['./jest.env.js'],
  // Run test files sequentially — they all hit the same local Postgres instance
  // and parallel execution causes FK violations when one file's beforeEach
  // deletes rows that another file's in-flight request depends on.
  maxWorkers: 1,
  // Prisma keeps the connection pool open; force-exit rather than hang.
  forceExit: true,
};

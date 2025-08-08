// jest.config.js
module.exports = {
    testEnvironment: 'jsdom',
    transform: {
      '^.+\\.[t|j]sx?$': 'babel-jest', // Use Babel to transform JS and JSX files
    },
    moduleFileExtensions: ['js', 'jsx', 'ts', 'tsx', 'json', 'node'],
    transformIgnorePatterns: [
      '/node_modules/(?!axios)', // Allow axios to be transformed
    ],
    setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'], // This is optional, adjust if needed
  };
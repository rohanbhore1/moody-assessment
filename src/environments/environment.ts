export const environment = {
  production: false,
  apiBaseUrl: '/api',
  jwtSecret: 'moody-dev-secret',
  simulateApiDelay: 800,
  simulateFailureRate: 0.1,
  workerEnabled: typeof Worker !== 'undefined',
};

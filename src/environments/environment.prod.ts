export const environment = {
  production: true,
  apiBaseUrl: '/api',
  jwtSecret: '',
  simulateApiDelay: 0,
  simulateFailureRate: 0,
  workerEnabled: typeof Worker !== 'undefined',
};

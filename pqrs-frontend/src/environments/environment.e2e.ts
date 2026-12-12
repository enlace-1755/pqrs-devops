const apiHost = typeof window === 'undefined' ? '127.0.0.1' : window.location.hostname;

export const environment = {
  production: true,
  apiUrl: `http://${apiHost}:13000/api`,
};

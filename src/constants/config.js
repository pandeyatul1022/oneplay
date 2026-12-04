export const APP_CONFIG = {
  appName: 'OnePlay',
  version: '1.0.0',
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  videoUploadUrl: import.meta.env.VITE_VIDEO_UPLOAD_URL || '',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
  demoAuthEnabled: import.meta.env.VITE_DEMO_AUTH === 'true',
  itemsPerPage: 12,
  supportEmail: 'support@oneplay.com',
};

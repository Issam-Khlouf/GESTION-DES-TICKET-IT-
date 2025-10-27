const config = {
  development: {
    API_URL: 'http://localhost:3000/api',
    WS_URL: 'ws://localhost:3000',
  },
  production: {
    API_URL: process.env.REACT_APP_API_URL || 'https://votre-api-production.com/api',
    WS_URL: process.env.REACT_APP_WS_URL || 'wss://votre-api-production.com',
  }
};

const environment = process.env.NODE_ENV || 'development';
export default config[environment]; 
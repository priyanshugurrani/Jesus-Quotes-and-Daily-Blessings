import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jesusquotes.dailyblessings',
  appName: 'Jesus Quotes and Daily Blessings',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;

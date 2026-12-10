import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lolmbuilds.ios',
  appName: '峡谷出装圣典',
  webDir: 'dist',
  server: {
    iosScheme: 'https',
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#070B12',
    allowsLinkPreview: false,
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#070B12',
      overlaysWebView: false,
    },
  },
};

export default config;

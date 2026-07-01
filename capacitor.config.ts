import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pastpapers.pk',
  appName: 'PastPapers.pk',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    hostname: 'app.pastpapers.pk'
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ["google.com"]
    }
  }
};

export default config;

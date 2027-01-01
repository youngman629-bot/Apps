import type { ExpoConfig } from 'expo/config';
// Store builds must never ship with sample data or a placeholder contact address.
if (process.env.EAS_BUILD_PROFILE === 'production') {
  const missing = ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY', 'EXPO_PUBLIC_SUPPORT_EMAIL'].filter((k) => !process.env[k]);
  if (missing.length) throw new Error(`Production build stopped. Set these first: ${missing.join(', ')}`);
}
const projectId = process.env.EAS_PROJECT_ID;
const config: ExpoConfig = {
  name: 'New You Tattoo', slug: 'new-you-tattoo', scheme: 'newyoutattoo', version: '1.0.0',
  orientation: 'default', icon: './assets/icon.png', userInterfaceStyle: 'dark', backgroundColor: '#0D0D0D',
  ios: {
    bundleIdentifier: 'com.newyoutattoo.app', supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: 'com.newyoutattoo.app', allowBackup: false,
    adaptiveIcon: { backgroundColor: '#0D0D0D', foregroundImage: './assets/android-icon-foreground.png', backgroundImage: './assets/android-icon-background.png', monochromeImage: './assets/android-icon-monochrome.png' },
  },
  web: { output: 'static', favicon: './assets/favicon.png' },
  plugins: ['expo-router', 'expo-font', 'expo-web-browser', ['expo-splash-screen', { image: './assets/logo.png', imageWidth: 260, backgroundColor: '#0D0D0D' }]],
  experiments: { typedRoutes: false },
  extra: projectId ? { eas: { projectId } } : {},
};
export default config;

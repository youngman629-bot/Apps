import { LibreFranklin_400Regular } from '@expo-google-fonts/libre-franklin/400Regular';
import { LibreFranklin_600SemiBold } from '@expo-google-fonts/libre-franklin/600SemiBold';
import { Marcellus_400Regular } from '@expo-google-fonts/marcellus/400Regular';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SessionProvider } from '../lib/session';
import { C, F } from '../ui';

void SplashScreen.preventAutoHideAsync();
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.ink, card: C.ink, border: C.line, primary: C.gold, text: C.bone } };
export const unstable_settings = { initialRouteName: '(tabs)' };
export default function Root() {
  const [loaded, error] = useFonts({ ...Ionicons.font, LibreFranklin_400Regular, LibreFranklin_600SemiBold, Marcellus_400Regular });
  const ready = loaded || !!error;
  useEffect(() => { if (ready) void SplashScreen.hideAsync(); }, [ready]);
  if (!ready) return null;
  return (
    <ThemeProvider value={theme}>
      <SessionProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerStyle: { backgroundColor: C.ink }, headerTintColor: C.gold, headerTitleStyle: { fontFamily: F.display, color: C.bone }, headerBackButtonDisplayMode: 'minimal', headerShadowVisible: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
          <Stack.Screen name="article/[id]" options={{ title: 'Missouri guide' }} />
          <Stack.Screen name="tip/[id]" options={{ title: 'Studio notes' }} />
          <Stack.Screen name="mentor/[id]" options={{ title: 'Mentor' }} />
          <Stack.Screen name="member/[id]" options={{ title: 'Member' }} />
          <Stack.Screen name="post/[id]" options={{ title: 'Discussion' }} />
          <Stack.Screen name="checklist/[id]" options={{ title: 'Checklist' }} />
          <Stack.Screen name="new-post" options={{ title: 'Start a discussion' }} />
          <Stack.Screen name="listing" options={{ title: 'Your mentor listing' }} />
          <Stack.Screen name="intros" options={{ title: 'Introductions' }} />
          <Stack.Screen name="join" options={{ title: 'Join' }} />
          <Stack.Screen name="account" options={{ title: 'Account' }} />
          <Stack.Screen name="edit-profile" options={{ title: 'Edit profile' }} />
          <Stack.Screen name="verify" options={{ title: 'Get verified' }} />
          <Stack.Screen name="report" options={{ title: 'Report' }} />
          <Stack.Screen name="staff" options={{ title: 'Review desk' }} />
          <Stack.Screen name="log" options={{ title: 'Practice log' }} />
          <Stack.Screen name="needles" options={{ title: 'Needle decoder' }} />
          <Stack.Screen name="deadline" options={{ title: 'Affidavit deadline' }} />
          <Stack.Screen name="privacy" options={{ title: 'Privacy policy' }} />
          <Stack.Screen name="terms" options={{ title: 'Terms of use' }} />
          <Stack.Screen name="rules" options={{ title: 'Community rules' }} />
          <Stack.Screen name="delete-account" options={{ title: 'Delete account' }} />
          <Stack.Screen name="support" options={{ title: 'Help and contact' }} />
        </Stack>
      </SessionProvider>
    </ThemeProvider>
  );
}

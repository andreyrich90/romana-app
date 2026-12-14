import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PhraseProvider } from '../components/PhraseSheet';
import { RefTracker } from '../components/RefTracker';
import { RouteSeo } from '../components/RouteSeo';
import { usePalette } from '../lib/theme';
import { startWebAnalytics } from '../lib/webAnalytics';
import { AuthProvider } from '../state/auth';
import { PremiumProvider } from '../state/premium';
import { ProgressProvider } from '../state/progress';

export default function RootLayout() {
  const c = usePalette();
  useEffect(startWebAnalytics, []);
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProgressProvider>
          <PremiumProvider>
            <PhraseProvider>
              <StatusBar style="auto" />
              <RefTracker />
              <RouteSeo />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="lesson/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
                <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
                <Stack.Screen name="profile" />
                <Stack.Screen name="words" />
                <Stack.Screen name="cards" />
                <Stack.Screen name="premium" />
                <Stack.Screen name="citizenship" />
                <Stack.Screen name="partner" />
                <Stack.Screen name="r/[code]" options={{ animation: 'none' }} />
                <Stack.Screen name="card/[id]" />
                <Stack.Screen name="blog/index" />
                <Stack.Screen name="blog/[slug]" />
                <Stack.Screen name="course/index" />
                <Stack.Screen name="course/[id]" />
                <Stack.Screen name="account" />
                <Stack.Screen name="privacy" />
                <Stack.Screen name="delete-account" />
                <Stack.Screen name="auth-callback" options={{ animation: 'none' }} />
              </Stack>
            </PhraseProvider>
          </PremiumProvider>
        </ProgressProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

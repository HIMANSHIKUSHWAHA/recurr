import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors } from '@/constants/theme';
import { useStore } from '@/store/useStore';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: Colors.background, primary: Colors.primary, text: Colors.ink },
};

export default function RootLayout() {
  const hydrated = useStore((s) => s.hydrated);
  const signedIn = useStore((s) => !!s.account);
  const hasProfile = useStore((s) => !!s.me);

  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync();
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ThemeProvider value={theme}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
          {/* Signed out: sign-up / log-in screens only. */}
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          {/* Signed in. The app is listed first so a returning user lands on it after logging in;
              a new user has no profile yet, so the first screen open to them is onboarding. */}
          <Stack.Protected guard={signedIn} redirectTo="/welcome">
            <Stack.Protected guard={hasProfile} redirectTo="/onboarding">
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="match" options={{ presentation: 'transparentModal', animation: 'fade' }} />
              <Stack.Screen
                name="chat/[id]"
                options={{ headerShown: true, headerBackTitle: 'Matches', headerTintColor: Colors.ink }}
              />
            </Stack.Protected>
            <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

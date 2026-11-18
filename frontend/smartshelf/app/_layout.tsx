import { DarkTheme, DefaultTheme, type Theme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';
import { useEffect } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePhonePortraitLock } from '@/src/hooks/usePhonePortraitLock';
import { AuthBootstrap } from '@/src/components/AuthBootstrap';
import { NavTutorial } from '@/src/components/NavTutorial';
import { DesktopShell } from '@/src/components/DesktopShell';
import { WebAppShell } from '@/src/components/WebAppShell';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { installGlobalErrorHandlers } from '@/src/lib/errorReporter';

const SmartLightTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#00C832',
    background: '#ffffff',
    card: '#ffffff',
    text: '#11181C',
    border: '#E5E5E5',
    notification: '#00FF41',
  },
};

const SmartDarkTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#ffffff',
    background: '#151718',
    card: '#151718',
    text: '#ECEDEE',
    border: '#2A2A2A',
    notification: '#00FF41',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  usePhonePortraitLock();

  useEffect(() => {
    installGlobalErrorHandlers();
  }, []);

  return (
    <ErrorBoundary>
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? SmartDarkTheme : SmartLightTheme}>
        <WebAppShell />
        <DesktopShell>
        <AuthBootstrap>
        <Stack initialRouteName="index">
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="account-select" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
          <Stack.Screen name="change-password" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
          <Stack.Screen name="register-parent" options={{ headerShown: false }} />
          <Stack.Screen name="parent-sign-in" options={{ headerShown: false }} />
          <Stack.Screen name="teacher-sign-in" options={{ headerShown: false }} />
          <Stack.Screen name="parent" options={{ headerShown: false }} />
          <Stack.Screen name="teacher" options={{ headerShown: false }} />
          <Stack.Screen name="staff" options={{ headerShown: false }} />
          <Stack.Screen name="school" options={{ headerShown: false }} />
          <Stack.Screen name="assignments" options={{ headerShown: false }} />
          <Stack.Screen name="feedback" options={{ headerShown: false }} />
          <Stack.Screen name="messages" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="book/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="subject-textbooks" options={{ headerShown: false }} />
          <Stack.Screen name="shelf/[shelfId]" options={{ headerShown: false }} />
          <Stack.Screen name="igcse" options={{ headerShown: false }} />
          <Stack.Screen name="practice" options={{ headerShown: false }} />
          <Stack.Screen
            name="pdf-viewer"
            options={{ headerShown: false, gestureEnabled: true }}
          />
          <Stack.Screen name="downloads" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <NavTutorial />
        </AuthBootstrap>
        </DesktopShell>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      </ThemeProvider>
    </SafeAreaProvider>
    </ErrorBoundary>
  );
}

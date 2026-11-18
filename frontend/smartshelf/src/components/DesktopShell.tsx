import { useEffect, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { usePathname, useSegments } from 'expo-router';

import { DesktopSearchOverlay } from '@/src/components/desktop/DesktopSearchOverlay';
import { DesktopSidebar } from '@/src/components/desktop/DesktopSidebar';
import { NowReadingBar } from '@/src/components/desktop/NowReadingBar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useDesktopShortcuts } from '@/src/hooks/useDesktopShortcuts';
import {
  isAuthPath,
  isAuthSegments,
  isReaderPath,
  isReaderSegments,
  useIsDesktopLayout,
} from '@/src/lib/desktop';
import { useAuthStore } from '@/src/store/auth';

const SCROLLBAR_STYLE_ID = 'smartshelf-always-visible-scrollbars';

function scrollbarCss(isDark: boolean) {
  const thumb = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.35)';
  const thumbHover = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)';
  const track = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(0, 0, 0, 0.08)';
  return `
  html {
    scrollbar-gutter: stable;
  }

  * {
    scrollbar-width: thin;
    scrollbar-color: ${thumb} ${track};
  }

  *::-webkit-scrollbar {
    -webkit-appearance: none;
    width: 12px;
    height: 12px;
  }

  *::-webkit-scrollbar-track {
    background: ${track};
  }

  *::-webkit-scrollbar-thumb {
    background-color: ${thumb};
    border-radius: 8px;
    border: 2px solid ${track};
  }

  *::-webkit-scrollbar-thumb:hover {
    background-color: ${thumbHover};
  }
`;
}

function ensureDesktopScrollbarStyles(isDark: boolean) {
  if (typeof document === 'undefined') return;
  let style = document.getElementById(SCROLLBAR_STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = SCROLLBAR_STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = scrollbarCss(isDark);
}

/**
 * Electron / wide-web: sidebar + Now Reading bar (SoundCloud-style chrome).
 * Phone-width web and native: unchanged full-screen layouts.
 */
export function DesktopShell({ children }: { children: ReactNode }) {
  const isWeb = Platform.OS === 'web';
  const desktop = useIsDesktopLayout();
  const pathname = usePathname();
  const segments = useSegments() as string[];
  const authenticated = useAuthStore((s) => s.isAuthenticated);
  const readerFocus = isReaderSegments(segments) || isReaderPath(pathname);
  const authRoute = isAuthSegments(segments) || isAuthPath(pathname);
  const showChrome = isWeb && desktop && authenticated && !authRoute;
  const isDark = useColorScheme() !== 'light';

  useDesktopShortcuts(showChrome);

  useEffect(() => {
    if (!isWeb) return;
    ensureDesktopScrollbarStyles(isDark);
  }, [isWeb, isDark]);

  if (!isWeb) {
    return <>{children}</>;
  }

  if (!showChrome) {
    return <View style={styles.webRoot}>{children}</View>;
  }

  return (
    <View style={[styles.app, { backgroundColor: isDark ? '#121212' : '#ffffff' }]}>
      <View style={styles.row}>
        {readerFocus ? null : <DesktopSidebar />}
        <View style={styles.main}>{children}</View>
      </View>
      {readerFocus ? null : <NowReadingBar />}
      <DesktopSearchOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  webRoot: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  app: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 0,
  },
  main: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
  },
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance, Platform } from 'react-native';
import { create } from 'zustand';

export type AppColorScheme = 'light' | 'dark';

const STORAGE_KEY = 'smartshelf.colorScheme';

const PAGE_BACKGROUND: Record<AppColorScheme, string> = {
  light: '#ffffff',
  dark: '#151718',
};

const PAGE_FOREGROUND: Record<AppColorScheme, string> = {
  light: '#11181C',
  dark: '#ECEDEE',
};

function systemScheme(): AppColorScheme {
  try {
    return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

async function readPreference(): Promise<AppColorScheme | null> {
  try {
    const value =
      Platform.OS === 'web'
        ? typeof localStorage === 'undefined'
          ? null
          : localStorage.getItem(STORAGE_KEY)
        : await AsyncStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

async function writePreference(scheme: AppColorScheme): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, scheme);
      return;
    }
    await AsyncStorage.setItem(STORAGE_KEY, scheme);
  } catch {
    // The choice still applies for this session.
  }
}

export function applyDocumentScheme(scheme: AppColorScheme) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const background = PAGE_BACKGROUND[scheme];
  const foreground = PAGE_FOREGROUND[scheme];
  const root = document.documentElement;
  root.style.colorScheme = scheme;
  root.dataset.colorScheme = scheme;
  root.style.backgroundColor = background;
  document.body.style.backgroundColor = background;
  document.body.style.color = foreground;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', background);
}

type ColorSchemeState = {
  /** Effective scheme painted by the app. */
  scheme: AppColorScheme;
  /** Saved choice. Null until the user picks one, in which case the system scheme is used. */
  preference: AppColorScheme | null;
  ready: boolean;
  hydrate: () => Promise<void>;
  setScheme: (scheme: AppColorScheme) => void;
};

let hydratePromise: Promise<void> | null = null;
let listening = false;

function ensureSystemListener() {
  if (listening) return;
  listening = true;
  Appearance.addChangeListener(({ colorScheme }) => {
    if (useColorSchemeStore.getState().preference) return;
    const scheme: AppColorScheme = colorScheme === 'dark' ? 'dark' : 'light';
    useColorSchemeStore.setState({ scheme });
    applyDocumentScheme(scheme);
  });
}

export const useColorSchemeStore = create<ColorSchemeState>((set, get) => ({
  scheme: 'light',
  preference: null,
  ready: false,
  hydrate: () => {
    if (get().ready) return Promise.resolve();
    if (!hydratePromise) {
      hydratePromise = (async () => {
        const saved = await readPreference();
        // A tap during startup wins over the stored value.
        if (get().preference) {
          set({ ready: true });
          applyDocumentScheme(get().scheme);
          ensureSystemListener();
          return;
        }
        const scheme = saved ?? systemScheme();
        set({ preference: saved, scheme, ready: true });
        applyDocumentScheme(scheme);
        ensureSystemListener();
      })().catch(() => {
        hydratePromise = null;
        const scheme = systemScheme();
        set({ scheme, ready: true });
        applyDocumentScheme(scheme);
        ensureSystemListener();
      });
    }
    return hydratePromise;
  },
  setScheme: (scheme) => {
    set({ preference: scheme, scheme, ready: true });
    applyDocumentScheme(scheme);
    void writePreference(scheme);
  },
}));

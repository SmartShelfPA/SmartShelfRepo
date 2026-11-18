import { useEffect } from 'react';

import { useColorSchemeStore } from '@/src/store/colorScheme';

/** Saved light/dark choice, falling back to the system scheme until the user picks one. */
export function useColorScheme(): 'light' | 'dark' {
  const scheme = useColorSchemeStore((s) => s.scheme);

  useEffect(() => {
    void useColorSchemeStore.getState().hydrate();
  }, []);

  return scheme;
}

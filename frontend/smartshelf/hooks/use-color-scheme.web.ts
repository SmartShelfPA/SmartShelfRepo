import { useEffect, useState } from 'react';

import { useColorSchemeStore } from '@/src/store/colorScheme';

/**
 * Static rendering has to paint a known scheme first. After mount, this returns
 * the saved choice (or the system scheme when the user has not picked one).
 */
export function useColorScheme(): 'light' | 'dark' {
  const scheme = useColorSchemeStore((s) => s.scheme);
  const ready = useColorSchemeStore((s) => s.ready);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    void useColorSchemeStore.getState().hydrate();
  }, []);

  if (!mounted || !ready) {
    return 'light';
  }

  return scheme;
}

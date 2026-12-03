import { useSyncExternalStore } from 'react';

// Without matchMedia (tests, very old browsers) the query is reported as matching, i.e. the desktop layout
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener('change', notify);
      return () => list?.removeEventListener('change', notify);
    },
    () => window.matchMedia?.(query).matches ?? true,
    () => true,
  );
}

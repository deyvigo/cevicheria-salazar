import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import type { router as appRouter } from '@/router';

const positions = new Map<string, number>();

// The browser applies a back navigation's saved scroll to the page still on screen, before the router swaps it, so the
// view transition captured the dish detail scrolled to the menu's position. The scroll is restored after the swap instead.
export function trackScrollPositions(router: typeof appRouter) {
  window.history.scrollRestoration = 'manual';
  let currentKey = router.state.location.key;
  return router.subscribe((state) => {
    if (state.location.key === currentKey) return;
    positions.set(currentKey, window.scrollY);
    currentKey = state.location.key;
  });
}

export function useRestoreScrollOnBack() {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  useLayoutEffect(() => {
    if (navigationType !== 'POP') return;
    const y = positions.get(key);
    if (y !== undefined) window.scrollTo({ top: y });
  }, [key, navigationType]);
}

import { useEffect } from 'react';

// The router keeps the window scroll between screens, and the checkout's continue buttons sit at the bottom on mobile
export function useScrollToTop() {
  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, []);
}

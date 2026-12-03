import { useEffect } from 'react';

export function scrollToTop() {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

// The router keeps the window scroll between screens, so a screen reached from a button or link at the bottom would open scrolled down
export function useScrollToTop() {
  useEffect(scrollToTop, []);
}

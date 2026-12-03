import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScrollToTop } from '@/features/checkout/use-scroll-to-top';

describe('useScrollToTop', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sube suavemente al inicio de la página al entrar a un paso, una sola vez', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    const { rerender } = renderHook(() => useScrollToTop());
    rerender();

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('sube sin animación si el sistema pide reducir el movimiento', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;

    renderHook(() => useScrollToTop());

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
    // @ts-expect-error restoring the jsdom default, which has no matchMedia
    delete window.matchMedia;
  });
});

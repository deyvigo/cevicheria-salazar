import { act, render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackScrollPositions, useRestoreScrollOnBack } from '@/lib/back-scroll';
import type { router as appRouter } from '@/router';

function Page() {
  useRestoreScrollOnBack();
  return null;
}

describe('restauración del scroll al volver', () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup());
    vi.restoreAllMocks();
  });

  function setup() {
    const router = createMemoryRouter([{ path: '*', element: <Page /> }], { initialEntries: ['/menu'] });
    cleanups.push(trackScrollPositions(router as unknown as typeof appRouter));
    render(<RouterProvider router={router} />);
    return router;
  }

  function scrollWindowTo(y: number) {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  }

  it('desactiva la restauración automática del navegador', () => {
    setup();

    expect(window.history.scrollRestoration).toBe('manual');
  });

  it('al volver deja la página donde estaba antes de salir', async () => {
    const router = setup();
    scrollWindowTo(1200);
    await act(() => router.navigate('/products/7'));
    scrollWindowTo(0);
    const scrollTo = vi.spyOn(window, 'scrollTo');

    await act(() => router.navigate(-1));

    expect(scrollTo).toHaveBeenCalledWith({ top: 1200 });
  });

  it('al avanzar a una página nueva no restaura nada', async () => {
    const router = setup();
    scrollWindowTo(1200);
    const scrollTo = vi.spyOn(window, 'scrollTo');

    await act(() => router.navigate('/products/7'));

    expect(scrollTo).not.toHaveBeenCalled();
  });
});

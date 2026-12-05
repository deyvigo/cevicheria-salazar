import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom doesn't implement window scrolling and logs an error on every call; screens that scroll on entry would flood the output
window.scrollTo = () => {};

// The footer and the complaint receipt read the business details on every screen; tests that care override this
vi.mock('@/lib/business-api', () => ({
  getBusinessInfo: vi.fn(() =>
    Promise.resolve({ about: null, legalName: null, ruc: null, address: null, phone: null, hours: null }),
  ),
}));

// Every home page render loads the carousel photos; tests that care override this
vi.mock('@/features/home/hero-api', () => ({ getHeroSlides: vi.fn(() => Promise.resolve([])) }));

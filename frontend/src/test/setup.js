import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// No backend during unit tests: every API call fails, so the bundled catalogue is used.
globalThis.fetch = vi.fn(() => Promise.reject(new Error('offline')));
window.scrollTo = () => {};
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

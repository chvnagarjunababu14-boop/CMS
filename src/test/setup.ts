import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Polyfill window.scrollTo for JSDOM
Object.defineProperty(window, 'scrollTo', {
  value: () => {},
  writable: true,
});

// Polyfill canvas getContext for WebGL feature detection in JSDOM
HTMLCanvasElement.prototype.getContext = () => null;

// Polyfill IntersectionObserver for JSDOM
class MockIntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
  constructor(public callback: (entries: Array<{ isIntersecting: boolean }>, observer: unknown) => void) {
    setTimeout(() => {
      callback([{ isIntersecting: true }], this);
    }, 0);
  }
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

// Mock fetch for local asset checks in JSDOM
global.fetch = vi.fn().mockImplementation((url: string) => {
  return Promise.resolve({
    ok: false,
    status: 404,
    url,
  });
});

import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import React from 'react';

// Clean global matchMedia helper controllable per test
export function mockMatchMedia({
  reducedMotion = false,
  desktop = true,
}: {
  reducedMotion?: boolean;
  desktop?: boolean;
} = {}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => {
      let matches = false;
      if (query.includes('prefers-reduced-motion')) {
        matches = reducedMotion;
      } else if (query.includes('min-width: 1024px')) {
        matches = desktop;
      }
      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    }),
  });
}

mockMatchMedia({ reducedMotion: false, desktop: true });

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: MockIntersectionObserver,
});

// Mock ResizeObserver
class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: MockResizeObserver,
});

// Mock next/navigation
export const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

// Mock next/dynamic for Three.js HeroScene in JSDOM environment (WebGL-less unit tests)
vi.mock('next/dynamic', () => ({
  default: () => {
    const DynamicMock = () =>
      React.createElement('div', { 'data-testid': 'hero-three-canvas-mock' });
    return DynamicMock;
  },
}));

// Ensure scrollTo works cleanly in JSDOM
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

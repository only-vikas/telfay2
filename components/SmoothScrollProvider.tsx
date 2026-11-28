'use client';

import React, { createContext, useContext, useCallback } from 'react';
import type Lenis from 'lenis';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

interface SmoothScrollContextValue {
  scrollTo: (target: string | HTMLElement | number, offset?: number) => void;
  stop: () => void;
  start: () => void;
  getLenis: () => Lenis | null;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => { },
  stop: () => { },
  start: () => { },
  getLenis: () => null,
});

export function useSmoothScrollContext() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useSmoothScroll();

  const scrollTo = useCallback(
    (target: string | HTMLElement | number, offset = -72) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, { offset });
        return;
      }

      if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top, behavior: 'auto' });
        }
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: 'auto' });
      }
    },
    [lenisRef]
  );

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, [lenisRef]);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, [lenisRef]);

  const getLenis = useCallback(() => lenisRef.current, [lenisRef]);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, stop, start, getLenis }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

'use client';

import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface CtaBannerProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

export function CtaBanner({ onOpenAuth }: CtaBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion || !sectionRef.current || !bannerRef.current) return;
      if (sectionRef.current.offsetHeight === 0) return;

      // Subtle scroll-linked inner parallax (y: -12 -> 12) on the #181816 banner typography
      gsap.fromTo(
        '.cta-inner-copy',
        { y: -12 },
        {
          y: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      // Content entrance (240ms critically damped)
      gsap.fromTo(
        '.cta-content',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.24,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="max-w-7xl mx-auto px-6 sm:px-8 py-8 pb-16 sm:pb-20 overflow-hidden"
      data-purpose="call-to-action"
    >
      <div
        ref={bannerRef}
        className="rounded-panel bg-charcoal text-white p-8 sm:p-12 lg:p-14 border border-[#2B2B28] overflow-hidden"
      >
        <div className="cta-content flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="cta-inner-copy space-y-2.5 max-w-xl">
            <div className="text-[11px] font-medium tracking-eyebrow text-vermilion uppercase">
              YOUR TELFAY WORKSPACE
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-white leading-tight heading-balanced">
              Bring your fleet into clearer view.
            </h2>
            <p className="text-[#D4D4CE] text-sm sm:text-base leading-relaxed">
              Get started with Telfay and organize your operations in one place.
            </p>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="btn-swiss-primary inline-flex items-center justify-center px-6 py-3 text-sm sm:text-base font-semibold gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
            >
              <span>Get Started</span>
              <span className="transform group-hover:translate-x-1 transition-transform duration-[120ms] ease-out">→</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="inline-flex items-center justify-center px-4 py-3 rounded-tag text-sm sm:text-base font-medium text-white border border-transparent hover:border-[#3F3F3A] hover:text-[#F7F7F5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HowItWorksProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

export function HowItWorks({ onOpenAuth }: HowItWorksProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion || !sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      tl.from('.hiw-text', {
        opacity: 0,
        y: 18,
        duration: 0.24,
        ease: 'power3.out',
      })
        .from(
          '.step-card',
          {
            opacity: 0,
            y: 20,
            duration: 0.24,
            stagger: 0.1,
            ease: 'power3.out',
          },
          '-=0.14'
        )
        .from(
          '.step-number',
          {
            opacity: 0,
            scale: 0.94,
            duration: 0.18,
            stagger: 0.08,
            ease: 'power3.out',
          },
          '-=0.2'
        );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20 border-t border-hairline"
      data-purpose="how-it-works"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Info Column */}
        <div className="hiw-text lg:col-span-5 space-y-5">
          <div className="text-[11px] font-medium tracking-eyebrow text-muted uppercase">
            GET STARTED AT YOUR PACE
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-charcoal leading-tight heading-balanced">
            Simple to start. Ready for the day-to-day.
          </h2>
          <p className="text-sm sm:text-base text-secondary leading-relaxed">
            Bring your fleet into one place and build a routine that works for your team.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center text-sm sm:text-base font-semibold text-cobalt hover:text-cobalt-hover gap-1.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion rounded-[4px]"
            >
              <span>Create your Telfay workspace</span>
              <span className="transform group-hover:translate-x-1 transition-transform duration-150">→</span>
            </button>
          </div>
        </div>

        {/* Right 3-Step Process */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="step-card p-5 sm:p-6 rounded-panel bg-surface border border-hairline flex items-start gap-4 sm:gap-5 hover:bg-hover transition-colors duration-150">
            <div className="step-number w-9 h-9 rounded-tag bg-vermilion-light border border-vermilion-border flex items-center justify-center text-xs font-bold tabular-data text-vermilion flex-shrink-0">
              01
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-display font-semibold text-charcoal">
                Set up your workspace
              </h3>
              <p className="text-xs sm:text-sm text-secondary mt-1 leading-relaxed">
                Create an account and import or register your fleet inventory in minutes.
              </p>
            </div>
          </div>

          <div className="step-card p-5 sm:p-6 rounded-panel bg-surface border border-hairline flex items-start gap-4 sm:gap-5 hover:bg-hover transition-colors duration-150">
            <div className="step-number w-9 h-9 rounded-tag bg-healthy-bg border border-healthy-border flex items-center justify-center text-xs font-bold tabular-data text-healthy-text flex-shrink-0">
              02
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-display font-semibold text-charcoal">
                See the full picture
              </h3>
              <p className="text-xs sm:text-sm text-secondary mt-1 leading-relaxed">
                Review live CAN telemetry, active DTC diagnostic alerts, and maintenance cadence.
              </p>
            </div>
          </div>

          <div className="step-card p-5 sm:p-6 rounded-panel bg-surface border border-hairline flex items-start gap-4 sm:gap-5 hover:bg-hover transition-colors duration-150">
            <div className="step-number w-9 h-9 rounded-tag bg-hover border border-borderStrong flex items-center justify-center text-xs font-bold tabular-data text-charcoal flex-shrink-0">
              03
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-display font-semibold text-charcoal">
                Keep work moving
              </h3>
              <p className="text-xs sm:text-sm text-secondary mt-1 leading-relaxed">
                Auto-generate work orders, dispatch shop technicians, and seal compliance audit logs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function MetricsStrip() {
  const sectionRef = useRef<HTMLElement>(null);
  const metric1Ref = useRef<HTMLSpanElement>(null);
  const metric2Ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion || !sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          // Stagger fade-in for the 3 metric cards (<= 240ms critically damped)
          gsap.fromTo(
            '.metric-card',
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.24,
              stagger: 0.12,
              ease: 'power3.out',
            }
          );

          // Roll-up / countdown gauge for "< 30" (60 -> 30)
          const counter1 = { value: 60 };
          gsap.to(counter1, {
            value: 30,
            duration: 1.0,
            ease: 'power3.out',
            snap: { value: 1 },
            onUpdate: () => {
              if (metric1Ref.current) {
                metric1Ref.current.textContent = `< ${Math.round(counter1.value)}`;
              }
            },
          });

          // Roll-up gauge for "100%" (0 -> 100)
          const counter2 = { value: 0 };
          gsap.to(counter2, {
            value: 100,
            duration: 1.0,
            delay: 0.12,
            ease: 'power3.out',
            snap: { value: 1 },
            onUpdate: () => {
              if (metric2Ref.current) {
                metric2Ref.current.textContent = `${Math.round(counter2.value)}%`;
              }
            },
          });
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="max-w-7xl mx-auto px-6 sm:px-8 -mt-2 sm:-mt-4 mb-16"
      data-purpose="metrics-strip"
    >
      <div className="bg-surface rounded-panel border border-hairline p-6 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 divide-y md:divide-y-0 md:divide-x divide-hairline">
        {/* Metric 01 */}
        <div className="metric-card flex flex-col justify-center space-y-2 pt-2 md:pt-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-eyebrow text-muted font-medium">
              Incident Intake
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[10px] font-medium bg-vermilion-light text-vermilion border border-vermilion-border">
              <span className="w-1.5 h-1.5 rounded-full bg-vermilion"></span>
              <span>
                <span className="tabular-data">98%</span> Faster
              </span>
            </span>
          </div>
          <div className="text-3xl font-display font-bold tracking-tight text-charcoal">
            <span ref={metric1Ref} className="tabular-data">
              &lt; 30
            </span>{' '}
            <span>sec</span>
          </div>
          <p className="text-xs sm:text-[13px] text-secondary leading-relaxed">
            Issue reporting with <span className="tabular-data">1</span>-tap telemetry autofill vs{' '}
            <span className="tabular-data">45 min</span> paper inspection logs.
          </p>
        </div>

        {/* Metric 02 */}
        <div className="metric-card flex flex-col justify-center space-y-2 pt-6 md:pt-0 md:pl-8">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-eyebrow text-muted font-medium">
              Compliance Record
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[10px] font-medium bg-healthy-bg text-healthy-text border border-healthy-border">
              <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
              <span>Verifiable</span>
            </span>
          </div>
          <div className="text-3xl font-display font-bold tracking-tight text-charcoal">
            <span ref={metric2Ref} className="tabular-data">
              100%
            </span>{' '}
            <span>Audit Trail</span>
          </div>
          <p className="text-xs sm:text-[13px] text-secondary leading-relaxed">
            Automated telemetry sync from CAN bus alert directly to warranty claims &amp; shop sign-off.
          </p>
        </div>

        {/* Metric 03 */}
        <div className="metric-card flex flex-col justify-center space-y-2 pt-6 md:pt-0 md:pl-8">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-eyebrow text-muted font-medium">
              Operations Workflow
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[10px] font-medium bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]"></span>
              <span>Synchronized</span>
            </span>
          </div>
          <div className="text-3xl font-display font-bold tracking-tight text-charcoal">
            Zero Silos
          </div>
          <p className="text-xs sm:text-[13px] text-secondary leading-relaxed">
            Unified dispatchers, certified mechanics, and fleet managers in a shared live workspace.
          </p>
        </div>
      </div>
    </section>
  );
}

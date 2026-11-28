'use client';

import React, { useRef, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion } from 'framer-motion';
import { useSmoothScrollContext } from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface Chapter {
  id: number;
  shortLabel: string;
  time: string;
  location: string;
  headline: string;
  body: string;
  badge: string;
  badgeType: 'vermilion' | 'cobalt' | 'amber' | 'healthy';
}

const chapters: Chapter[] = [
  {
    id: 1,
    shortLabel: 'Detect',
    time: '06:12 AM',
    location: 'Depot North',
    headline: 'The 6 AM Breakdown Detection',
    body: 'Overnight sensor drift triggers a pre-dawn telemetry alert on KA-01-MX-3434 before drivers arrive.',
    badge: 'CAN alert: Hydraulic pressure -14%',
    badgeType: 'vermilion',
  },
  {
    id: 2,
    shortLabel: 'Triage',
    time: '06:18 AM',
    location: 'Telemetry Cloud',
    headline: 'Instant Diagnostic Triage',
    body: 'Engine control unit streams raw DTC codes. Telfay decodes telemetry without physical OBD cables.',
    badge: 'Decoded: DTC P0552 · Fluid sensor low',
    badgeType: 'cobalt',
  },
  {
    id: 3,
    shortLabel: 'Dispatch',
    time: '06:35 AM',
    location: 'Workshop Auto',
    headline: 'Zero-Friction Work Orders',
    body: 'Telfay auto-initiates #WO-8821, verifies depot parts, and reserves primary technician bay.',
    badge: 'Part reserved: OEM Caliper [Shelf B-12]',
    badgeType: 'amber',
  },
  {
    id: 4,
    shortLabel: 'Audit',
    time: '09:10 AM',
    location: 'Compliance Ledger',
    headline: 'Complete Asset History',
    body: 'Digital sign-off locks full lifecycle audit log and syncs insurer warranty claim automatically.',
    badge: '100% Road Ready · Warranty Auto-Filed',
    badgeType: 'healthy',
  },
];

export function EditorialStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [hasChapterChanged, setHasChapterChanged] = useState(false);
  // Per-chapter continuous scroll scrub progress [0..1] (defaults to 1 on manual jump or reduced-motion)
  const [chapterProgress, setChapterProgress] = useState<[number, number, number, number]>([
    1, 1, 1, 1,
  ]);
  const [railProgress, setRailProgress] = useState<number>(1);
  const { scrollTo } = useSmoothScrollContext();

  const updateChapterScrub = (index: number, value: number) => {
    const quantized = Math.round(Math.min(1, Math.max(0, value)) * 50) / 50;
    setChapterProgress((prev) => {
      if (prev[index] === quantized) return prev;
      const next: [number, number, number, number] = [...prev] as [
        number,
        number,
        number,
        number,
      ];
      next[index] = quantized;
      return next;
    });
  };

  const updateActiveChapter = (nextChapter: number) => {
    setActiveChapter((prev) => {
      if (prev !== nextChapter) setHasChapterChanged(true);
      return nextChapter;
    });
  };

  // Initialize scrub states to 0 on desktop/animated runtime once mounted so scroll draws them in,
  // while keeping static/SSR/reduced-motion/JSDOM tests at complete state (1).
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setChapterProgress([1, 1, 1, 1]);
      setRailProgress(1);
    } else if (leftColRef.current && leftColRef.current.offsetHeight > 0) {
      setChapterProgress([0.2, 0, 0, 0]);
      setRailProgress(0);
    }
  }, []);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion || !splitContainerRef.current) return;

      // Refresh ScrollTrigger measurements once Google Fonts finish loading so pin bounds never drift
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          ScrollTrigger.refresh();
        });
      }

      const mm = gsap.matchMedia();

      // Desktop (>= 1024px): True Linear-style pinned right frame + continuous scrubbed 2px vertical rail
      mm.add('(min-width: 1024px)', () => {
        if (!pinnedRef.current || !leftColRef.current) return;
        // Skip ScrollTrigger pinning/chapter sync if layout geometry is zero (e.g. JSDOM/unmeasured)
        if (leftColRef.current.offsetHeight === 0) return;

        // Pin right instrument panel cleanly over the height of the split container
        ScrollTrigger.create({
          trigger: splitContainerRef.current,
          start: 'top 96px',
          end: () => {
            const leftH = leftColRef.current?.offsetHeight || 900;
            const rightH = pinnedRef.current?.offsetHeight || 440;
            const distance = Math.max(200, leftH - rightH);
            return `+=${distance}`;
          },
          pin: pinnedRef.current,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });

        // Continuous scrubbed timeline rail fill (scaleY 0 -> 1 without React style clashes)
        if (railRef.current) {
          gsap.fromTo(
            railRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: leftColRef.current,
                start: 'top 52%',
                end: 'bottom 52%',
                scrub: 0.4,
                onUpdate: (self) => {
                  const q = Math.round(self.progress * 50) / 50;
                  setRailProgress((prev) => (prev !== q ? q : prev));
                },
              },
            }
          );
        }

        // Individual chapter highlight & continuous internal visual scrub triggers
        chapterRefs.current.forEach((el, idx) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 60%',
            end: 'bottom 42%',
            scrub: 0.4,
            onEnter: () => updateActiveChapter(idx + 1),
            onEnterBack: () => updateActiveChapter(idx + 1),
            onUpdate: (self) => updateChapterScrub(idx, self.progress),
          });
        });
      });

      // Mobile & Tablet (< 1024px): Sticky top visual frame, scroll below scrubs active chapter
      mm.add('(max-width: 1023px)', () => {
        if (!leftColRef.current || leftColRef.current.offsetHeight === 0) return;
        chapterRefs.current.forEach((el, idx) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 65%',
            end: 'bottom 40%',
            scrub: 0.4,
            onEnter: () => updateActiveChapter(idx + 1),
            onEnterBack: () => updateActiveChapter(idx + 1),
            onUpdate: (self) => updateChapterScrub(idx, self.progress),
          });
        });
      });
    },
    { scope: sectionRef }
  );

  const handleSelectChapter = (chapterId: number) => {
    updateActiveChapter(chapterId);
    updateChapterScrub(chapterId - 1, 1);
    if (chapterId === 4) {
      setRailProgress(1);
    }
    const el = chapterRefs.current[chapterId - 1];
    if (el && window.innerWidth >= 1024) {
      scrollTo(el, -140);
    }
  };

  // Derived scrubbed metrics per chapter
  const p1 = chapterProgress[0];
  const pressureKpa = Math.round(940 - p1 * 120); // 940 kPa -> 820 kPa
  const pressureOffset = 360 * (1 - p1);

  const p2 = chapterProgress[1];
  const confidencePct = (p2 * 99.4).toFixed(1);
  const dtcStep1 = p2 >= 0.12;
  const dtcStep2 = p2 >= 0.42;
  const dtcStep3 = p2 >= 0.72;

  const p3 = chapterProgress[2];
  const dispatchOffset = 320 * (1 - p3);

  const p4 = chapterProgress[3];
  const auditLocked = p4 >= 0.65 || railProgress >= 0.92;

  return (
    <section
      ref={sectionRef}
      id="story"
      className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20 border-t border-hairline"
      data-purpose="editorial-scrollytelling"
    >
      {/* Section Header */}
      <div className="max-w-3xl mb-10 sm:mb-14 space-y-2.5">
        <div className="text-[11px] font-medium tracking-eyebrow text-vermilion uppercase">
          LIVE INCIDENT TO AUDIT TRAIL
        </div>
        <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-charcoal leading-tight heading-balanced">
          Your fleet, connected — The Day-in-the-Life Story.
        </h2>
        <p className="text-sm sm:text-base text-secondary leading-relaxed">
          Follow a vehicle event from initial dawn telemetry trigger to complete workshop sign-off.
        </p>
      </div>

      {/* Split-Screen Scrollytelling Grid
          - Desktop >= 1024px: Left editorial column (order-1), Right GSAP-pinned workspace panel (order-2)
          - Mobile < 1024px: Sticky visual card + swipeable pill bar on TOP (order-1), chapters below (order-2) */}
      <div
        ref={splitContainerRef}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start relative"
      >
        {/* Right Desktop / Sticky-Top Mobile Visual Instrument Frame Wrapper (Grid cell stays unpinned so GSAP pin-spacer preserves 6-col span) */}
        <div
          className="order-1 lg:order-2 lg:col-span-6 sticky top-[58px] sm:top-[64px] lg:static z-20 bg-canvas lg:bg-transparent pt-2 pb-3 lg:p-0"
          data-testid="story-visual-frame"
        >
          <div ref={pinnedRef}>
            <div
              id="workspace-frame"
              className="bg-surface rounded-panel border border-hairline overflow-hidden"
            >
              {/* Panel Header */}
              <div className="px-4 sm:px-5 py-3 bg-canvas border-b border-hairline flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-secondary min-w-0">
                  <span className="w-2 h-2 rounded-full bg-vermilion flex-shrink-0"></span>
                  <span className="font-semibold text-charcoal truncate">
                    <span className="tabular-data mr-1">0{activeChapter}</span>
                    <span>· {chapters[activeChapter - 1].headline}</span>
                  </span>
                </div>
                <span className="tabular-data text-muted bg-hover px-2 py-0.5 rounded-[4px] border border-hairline flex-shrink-0">
                  VIN 9F200XLA89
                </span>
              </div>

              {/* Dynamic Panel Body (180ms critically damped entrance, no mode="wait" scrub lockup) */}
              <div className="p-4 sm:p-7 min-h-[290px] sm:min-h-[340px] flex flex-col justify-between">
                {activeChapter === 1 && (
                  <motion.div
                    key="view-1"
                    initial={hasChapterChanged ? { opacity: 0, y: 5 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-vermilion font-semibold uppercase tracking-eyebrow">
                          Early Warning Signal
                        </span>
                        <h4 className="text-lg font-display font-bold text-charcoal mt-0.5">
                          Vehicle <span className="tabular-data">KA-01-MX-3434</span>
                        </h4>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[11px] font-semibold bg-vermilion text-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                        <span>Critical Alert</span>
                      </span>
                    </div>

                    {/* Scrubbed SVG Hydraulic Pressure Waveform (940 kPa -> 820 kPa) */}
                    <div className="p-3.5 rounded-tag border border-vermilion-border bg-vermilion-light space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-vermilion">
                          Hydraulic Line Pressure Trace
                        </span>
                        <span
                          className="tabular-data font-bold text-charcoal bg-surface px-2 py-0.5 rounded-[4px] border border-vermilion-border"
                          data-testid="ch1-pressure-value"
                        >
                          {pressureKpa} kPa
                        </span>
                      </div>

                      <svg
                        viewBox="0 0 320 56"
                        fill="none"
                        className="w-full h-14 overflow-visible"
                        aria-hidden="true"
                      >
                        {/* Baseline grid */}
                        <line x1="0" y1="12" x2="320" y2="12" stroke="#E4E3DD" strokeWidth="1" />
                        {/* 820 kPa Threshold Line */}
                        <line
                          x1="0"
                          y1="44"
                          x2="320"
                          y2="44"
                          stroke="#D9481E"
                          strokeOpacity="0.4"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                        {/* Static Ghost Waveform */}
                        <path
                          d="M 4 14 L 58 15 L 88 22 L 132 18 L 168 32 L 214 38 L 260 47 L 316 50"
                          stroke="#F5C7B8"
                          strokeWidth="2"
                        />
                        {/* Scroll-Scrubbed Active Waveform */}
                        <path
                          d="M 4 14 L 58 15 L 88 22 L 132 18 L 168 32 L 214 38 L 260 47 L 316 50"
                          stroke="#D9481E"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={360}
                          strokeDashoffset={pressureOffset}
                        />
                      </svg>

                      <div className="flex items-center justify-between text-[11px] text-secondary">
                        <span>
                          Triggered at <span className="tabular-data">06:12:04 AM</span>
                        </span>
                        <span className="tabular-data font-medium text-vermilion">
                          Limit: 820 kPa
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-canvas rounded-tag border border-hairline">
                        <div className="text-muted">Depot Location</div>
                        <div className="font-semibold text-charcoal mt-1">
                          Bay <span className="tabular-data">B-04</span> (North)
                        </div>
                      </div>
                      <div className="p-3 bg-canvas rounded-tag border border-hairline">
                        <div className="text-muted">Odometer Reading</div>
                        <div className="font-bold text-charcoal mt-1 tabular-data">42,890 KM</div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeChapter === 2 && (
                  <motion.div
                    key="view-2"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-cobalt font-semibold uppercase tracking-eyebrow">
                          CAN Bus Deep Diagnostic
                        </span>
                        <h4 className="text-lg font-display font-bold text-charcoal mt-0.5">
                          DTC Code: <span className="tabular-data">P0552</span> Decoded
                        </h4>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[11px] font-semibold bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]"></span>
                        <span>Diagnostic Pass</span>
                      </span>
                    </div>

                    <div className="p-3.5 rounded-tag border border-hairline bg-canvas space-y-2.5">
                      <div className="text-xs font-semibold text-cobalt">
                        Sequential DTC Bit-Flags
                      </div>
                      {/* Sequential DTC Bit-Flags scrubbed along scroll */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                        <span
                          className={`px-2 py-1 rounded-[4px] border tabular-data transition-colors duration-150 ${
                            dtcStep1
                              ? 'bg-[#EFF6FF] text-cobalt border-[#BFDBFE] font-semibold'
                              : 'bg-hover text-muted border-hairline'
                          }`}
                        >
                          P0552
                        </span>
                        <span className="text-muted">→</span>
                        <span
                          className={`px-2 py-1 rounded-[4px] border transition-colors duration-150 ${
                            dtcStep2
                              ? 'bg-[#EFF6FF] text-cobalt border-[#BFDBFE] font-semibold'
                              : 'bg-hover text-muted border-hairline'
                          }`}
                        >
                          Circuit Low
                        </span>
                        <span className="text-muted">→</span>
                        <span
                          className={`px-2 py-1 rounded-[4px] border transition-colors duration-150 ${
                            dtcStep3
                              ? 'bg-vermilion-light text-vermilion border-vermilion-border font-semibold'
                              : 'bg-hover text-muted border-hairline'
                          }`}
                        >
                          Bay <span className="tabular-data">2</span> Required
                        </span>
                      </div>
                      <div className="text-[11px] text-secondary">
                        Power Steering / Brake Fluid Sensor — OBD Severity Level{' '}
                        <span className="tabular-data font-semibold">2</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted">Diagnostic Confidence Score</span>
                        <span className="font-bold text-charcoal">
                          <span className="tabular-data" data-testid="ch2-confidence-value">
                            {confidencePct}%
                          </span>{' '}
                          Match
                        </span>
                      </div>
                      <div className="w-full bg-[#EAEAE5] rounded-[2px] h-2 overflow-hidden">
                        <div
                          className="bg-cobalt h-2 rounded-[2px] transition-[width] duration-75"
                          style={{ width: `${confidencePct}%` }}
                        ></div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeChapter === 3 && (
                  <motion.div
                    key="view-3"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-attention-text font-semibold uppercase tracking-eyebrow">
                          Automated Dispatch
                        </span>
                        <h4 className="text-lg font-display font-bold text-charcoal mt-0.5">
                          Work Order <span className="tabular-data">#WO-8821</span>
                        </h4>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[11px] font-semibold bg-attention-bg text-attention-text border border-attention-border">
                        <span className="w-1.5 h-1.5 rounded-full bg-attention-dot"></span>
                        <span>Auto-Assigned</span>
                      </span>
                    </div>

                    {/* Animated SVG Dispatch Routing Schematic */}
                    <div className="p-3.5 rounded-tag border border-attention-border bg-attention-bg space-y-2.5">
                      <div className="text-xs font-semibold text-attention-text">
                        Lead Technician &amp; Parts Routing
                      </div>

                      <div className="relative pt-1 pb-2">
                        <svg
                          viewBox="0 0 360 18"
                          fill="none"
                          className="w-full h-4 mb-1.5"
                          aria-hidden="true"
                        >
                          <line
                            x1="28"
                            y1="9"
                            x2="332"
                            y2="9"
                            stroke="#FDE68A"
                            strokeWidth="2"
                          />
                          <line
                            x1="28"
                            y1="9"
                            x2="332"
                            y2="9"
                            stroke="#D97706"
                            strokeWidth="2.5"
                            strokeDasharray={320}
                            strokeDashoffset={dispatchOffset}
                          />
                          <circle cx="28" cy="9" r="3.5" fill="#D97706" />
                          <circle
                            cx="180"
                            cy="9"
                            r="3.5"
                            fill={p3 >= 0.45 ? '#D97706' : '#FDE68A'}
                          />
                          <circle
                            cx="332"
                            cy="9"
                            r="3.5"
                            fill={p3 >= 0.85 ? '#D9481E' : '#FDE68A'}
                          />
                        </svg>

                        <div className="grid grid-cols-3 gap-1.5 text-[10px] sm:text-[11px] text-center">
                          <div className="px-1.5 py-1 rounded-[4px] bg-surface border border-hairline font-semibold text-charcoal tabular-data">
                            KA-01-MX-3434
                          </div>
                          <div
                            className={`px-1.5 py-1 rounded-[4px] border font-medium transition-colors ${
                              p3 >= 0.45
                                ? 'bg-surface border-attention-border text-charcoal'
                                : 'bg-canvas border-hairline text-muted'
                            }`}
                          >
                            Shelf B-12 Caliper
                          </div>
                          <div
                            className={`px-1.5 py-1 rounded-[4px] border font-medium transition-colors ${
                              p3 >= 0.85
                                ? 'bg-vermilion-light border-vermilion-border text-vermilion font-semibold'
                                : 'bg-canvas border-hairline text-muted'
                            }`}
                          >
                            Bay 2 Tech
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-secondary">
                        Marco Rossi assigned to Bay <span className="tabular-data font-semibold">2</span> · Est.{' '}
                        <span className="tabular-data">45 min</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-canvas rounded-tag border border-hairline">
                        <div className="text-muted">Driver Replacement</div>
                        <div className="font-semibold text-charcoal mt-1">
                          Vehicle <span className="tabular-data">#MH-02</span> Rerouted
                        </div>
                      </div>
                      <div className="p-3 bg-canvas rounded-tag border border-hairline">
                        <div className="text-muted">Delivery Impact</div>
                        <div className="font-semibold text-healthy-text mt-1">
                          <span className="tabular-data">0 min</span> Delay
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeChapter === 4 && (
                  <motion.div
                    key="view-4"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-healthy-text font-semibold uppercase tracking-eyebrow">
                          Asset Audit &amp; Sign-off
                        </span>
                        <h4 className="text-lg font-display font-bold text-charcoal mt-0.5">
                          Certified Road Ready
                        </h4>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-tag text-[11px] font-semibold bg-healthy-bg text-healthy-text border border-healthy-border">
                        <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                        <span>{auditLocked ? 'Verified Active' : 'Sealing Ledger...'}</span>
                      </span>
                    </div>

                    {/* Stamped 1px-bordered VERIFIED ROAD READY hash seal */}
                    <div
                      className={`p-3.5 rounded-tag border transition-all duration-150 space-y-2 ${
                        auditLocked
                          ? 'border-healthy-border bg-healthy-bg'
                          : 'border-hairline bg-canvas'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold text-healthy-text">
                          Digital Compliance Pass
                        </div>
                        <span
                          data-testid="ch4-hash-seal"
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border text-[10px] font-bold tracking-eyebrow uppercase transition-transform duration-150 ${
                            auditLocked
                              ? 'border-healthy-dot bg-surface text-healthy-text scale-100'
                              : 'border-borderStrong bg-hover text-muted scale-95'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                          <span>VERIFIED ROAD READY</span>
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-charcoal font-medium">
                        Work Order Closed · <span className="tabular-data font-semibold">100%</span> Telemetry Pass · Audit trail locked.
                      </div>
                      <div className="text-[11px] text-secondary">
                        Hash: <span className="tabular-data font-semibold text-charcoal">8bfa92...ec41</span> · Synced with insurer warranty ledger
                      </div>
                    </div>

                    <div className="p-3 bg-canvas rounded-tag border border-hairline flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-healthy-dot"></span>
                        <span className="font-semibold text-charcoal">Vehicle Health Index</span>
                      </div>
                      <span className="font-bold text-healthy-text text-sm">
                        <span className="tabular-data">99.8%</span> Perfect
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Bottom Step Indicator */}
                <div className="pt-4 mt-4 border-t border-hairline flex items-center justify-between text-xs">
                  <span className="text-muted">Chapter step:</span>
                  <div className="flex items-center gap-2 font-semibold">
                    {chapters.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSelectChapter(ch.id)}
                        aria-label={`Jump to chapter ${ch.id}: ${ch.shortLabel}`}
                        className={`w-6 h-6 rounded-tag flex items-center justify-center text-[11px] tabular-data transition-colors ${
                          activeChapter === ch.id
                            ? 'bg-charcoal text-white font-bold'
                            : 'bg-hover text-secondary hover:bg-hairline'
                        }`}
                      >
                        {ch.id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet (< 1024px) Horizontal Swipeable Chapter Pills directly beneath Sticky Top Card */}
          <div
            className="lg:hidden mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 snap-x snap-mandatory"
            role="tablist"
            aria-label="Mobile chapter selector"
            data-testid="mobile-chapter-pills"
          >
            {chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={activeChapter === ch.id}
                onClick={() => handleSelectChapter(ch.id)}
                className={`snap-start px-3 py-1.5 rounded-tag text-xs whitespace-nowrap font-medium transition-colors border flex items-center gap-1.5 ${
                  activeChapter === ch.id
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-surface text-secondary border-hairline hover:border-charcoal'
                }`}
              >
                <span className="tabular-data font-semibold">0{ch.id}</span>
                <span>{ch.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Left Editorial Column (borderless prose anchored to 2px scrubbed timeline rail) */}
        <div
          ref={leftColRef}
          className="order-2 lg:order-1 lg:col-span-6 relative pl-6 sm:pl-8 space-y-12 sm:space-y-16 lg:space-y-28 lg:pb-16"
        >
          {/* Continuous 2px Vertical Timeline Rail */}
          <div className="absolute left-0 top-2 bottom-4 w-[2px] bg-hairline hidden lg:block" aria-hidden="true">
            <div
              ref={railRef}
              className="w-full h-full bg-vermilion origin-top"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>

          {chapters.map((ch, idx) => {
            const isActive = activeChapter === ch.id;
            return (
              <div
                key={ch.id}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                onClick={() => handleSelectChapter(ch.id)}
                className={`cursor-pointer relative transition-opacity duration-[180ms] group ${
                  isActive ? 'opacity-100' : 'opacity-65 lg:opacity-35 hover:opacity-80'
                }`}
              >
                {/* Rail Anchor Dot */}
                <span
                  className={`hidden lg:block absolute -left-[27px] sm:-left-[35px] top-1.5 w-3 h-3 rounded-full border-2 transition-colors ${
                    isActive
                      ? 'bg-vermilion border-surface ring-2 ring-vermilion'
                      : 'bg-canvas border-borderStrong'
                  }`}
                />

                {/* Eyebrow & Location */}
                <div className="flex items-center gap-2.5 text-xs mb-1.5">
                  <span className="tabular-data font-semibold text-vermilion">
                    0{ch.id} · {ch.time}
                  </span>
                  <span className="text-borderStrong">·</span>
                  <span className="text-muted font-medium">{ch.location}</span>
                </div>

                {/* 5-Word Headline */}
                <h3 className="text-xl sm:text-2xl font-display font-bold text-charcoal mb-2 group-hover:text-vermilion transition-colors heading-balanced">
                  {ch.headline}
                </h3>

                {/* Crisp Two-Line Body Copy */}
                <p className="text-sm sm:text-[15px] text-secondary leading-relaxed mb-3 max-w-lg">
                  {ch.body}
                </p>

                {/* Micro Telemetry Status Tag (4px radius, 6px dot) */}
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-tag bg-surface border border-hairline text-xs text-secondary">
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      ch.badgeType === 'vermilion'
                        ? 'bg-vermilion'
                        : ch.badgeType === 'cobalt'
                        ? 'bg-cobalt'
                        : ch.badgeType === 'amber'
                        ? 'bg-attention-dot'
                        : 'bg-healthy-dot'
                    }`}
                  ></span>
                  <span>{ch.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

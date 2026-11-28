'use client';

import React, { useState, useRef, useEffect, Component } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { HeroSvgBackdrop } from './HeroSvgBackdrop';
import { useSmoothScrollContext } from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Lazy-load Three.js / React Three Fiber ONLY on the desktop hero section (never blocks LCP)
const DynamicHeroScene = dynamic(
  () => import('./HeroScene').then((mod) => mod.HeroScene),
  { ssr: false }
);

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface HeroSandboxProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

/**
 * Isolated corner telemetry coordinate ticker and scroll-stage camera badge.
 * Subscribes to quantized ScrollTrigger updates so HeroSandbox & WebGL Canvas never re-render on scroll.
 */
function TelemetryStageOverlay({
  tickerUpdateRef,
}: {
  tickerUpdateRef: React.MutableRefObject<((progress: number) => void) | null>;
}) {
  const [quantizedProgress, setQuantizedProgress] = useState(0);

  useEffect(() => {
    tickerUpdateRef.current = (progress: number) => {
      const next = Math.round(Math.min(1, Math.max(0, progress)) * 40) / 40;
      setQuantizedProgress((prev) => (prev !== next ? next : prev));
    };
    return () => {
      tickerUpdateRef.current = null;
    };
  }, [tickerUpdateRef]);

  const lat = (12.9716 + quantizedProgress * 0.0142).toFixed(4);
  const lon = (77.5946 + quantizedProgress * 0.0218).toFixed(4);
  const cameraStage =
    quantizedProgress < 0.33
      ? 'CAM 01 · FRONT QUARTER'
      : quantizedProgress < 0.72
      ? 'CAM 02 · TELEMETRY SWEEP'
      : 'CAM 03 · ROUTE OVERHEAD';

  return (
    <div className="pointer-events-none absolute top-2.5 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
      <div
        className="inline-flex items-center gap-1.5 bg-surface/95 border border-hairline rounded-tag px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-charcoal tabular-data"
        data-testid="hero-coordinate-ticker"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-vermilion flex-shrink-0"></span>
        <span>
          LAT {lat}° N · LON {lon}° E · 18 UNITS ONLINE
        </span>
      </div>

      <div className="hidden sm:inline-flex items-center bg-surface/95 border border-hairline rounded-tag px-2 py-1 text-[10px] font-medium text-secondary tabular-data">
        {cameraStage}
      </div>
    </div>
  );
}

const HERO_HEADLINE_LINES = [
  'Keep your fleet',
  'moving, with',
  'everything in view.',
];

export function HeroSandbox({ onOpenAuth }: HeroSandboxProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const tickerUpdateRef = useRef<((progress: number) => void) | null>(null);
  const { scrollTo } = useSmoothScrollContext();

  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsDesktop(mqDesktop.matches);
    setPrefersReducedMotion(mqReduced.matches);

    const onDesktopChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    const onReducedChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mqDesktop.addEventListener('change', onDesktopChange);
    mqReduced.addEventListener('change', onReducedChange);
    return () => {
      mqDesktop.removeEventListener('change', onDesktopChange);
      mqReduced.removeEventListener('change', onReducedChange);
    };
  }, []);

  // GSAP ScrollTrigger drives hero 3D rotation progress and subtle kinetic depth on copy
  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          tickerUpdateRef.current?.(self.progress);
        },
      });

      if (!reduced && heroCopyRef.current) {
        gsap.to(heroCopyRef.current, {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    },
    { scope: sectionRef }
  );

  const [role, setRole] = useState<'manager' | 'driver'>('manager');
  const [managerTab, setManagerTab] = useState<'vehicles' | 'diagnostics' | 'requests'>('vehicles');
  const [hasSwitchedView, setHasSwitchedView] = useState(false);

  const selectRole = (nextRole: 'manager' | 'driver') => {
    setHasSwitchedView(true);
    setRole(nextRole);
  };

  const selectManagerTab = (nextTab: 'vehicles' | 'diagnostics' | 'requests') => {
    setHasSwitchedView(true);
    setManagerTab(nextTab);
  };

  // Shared interactive state between Driver Report & Fleet Manager
  const [selectedTag, setSelectedTag] = useState<string>('Brake Wear / Vibration');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [latestWoCode, setLatestWoCode] = useState<string | null>(null);
  const [workOrderCount, setWorkOrderCount] = useState<number>(3);
  const [submissionSeq, setSubmissionSeq] = useState<number>(0);

  const [incidents, setIncidents] = useState<
    Array<{ id: string; plate: string; title: string; tag: string; tagType: 'vermilion' | 'healthy' | 'neutral' }>
  >([
    {
      id: 'inc-1',
      plate: 'KA-01-MX-3434',
      title: 'Brake Pad Wear Alert',
      tag: 'In Progress',
      tagType: 'vermilion',
    },
    {
      id: 'inc-2',
      plate: 'MH-02-EA-9081',
      title: 'Freightline Express · Speed 64 km/h',
      tag: 'Depot 4',
      tagType: 'neutral',
    },
  ]);

  const [workOrders, setWorkOrders] = useState<
    Array<{ id: string; code: string; title: string; detail: string; status: string; statusType: 'attention' | 'healthy' }>
  >([
    {
      id: 'wo-1',
      code: 'WO-8821',
      title: 'Front Rotor Replacement',
      detail: 'Assigned: Lead Tech Marco · Bay 2',
      status: 'In Bay',
      statusType: 'attention',
    },
    {
      id: 'wo-2',
      code: 'WO-8820',
      title: '30,000 km Scheduled Service',
      detail: 'Fluid replacement & battery diagnostics',
      status: 'Completed',
      statusType: 'healthy',
    },
  ]);

  const handleDriverSubmit = () => {
    const nextSeq = submissionSeq + 1;
    const nextCode = `WO-${8821 + nextSeq}`;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmissionSeq(nextSeq);
      setLatestWoCode(nextCode);
      setWorkOrderCount((prev) => prev + 1);

      setIncidents((prev) => [
        {
          id: `inc-sub-${nextSeq}`,
          plate: 'KA-01-MX-3434',
          title: `Driver Report: ${selectedTag} Dispatched`,
          tag: 'Just Now',
          tagType: 'vermilion',
        },
        ...prev,
      ]);

      setWorkOrders((prev) => [
        {
          id: `wo-sub-${nextSeq}`,
          code: nextCode,
          title: `Emergency Triage: ${selectedTag}`,
          detail: 'Auto-Dispatched to Bay 2 · Parts Reserved',
          status: 'In Queue',
          statusType: 'attention',
        },
        ...prev,
      ]);
    }, 550);
  };

  return (
    <section
      ref={sectionRef}
      id="hero-section"
      className="relative max-w-7xl mx-auto px-6 sm:px-8 pt-8 md:pt-12 pb-12 md:pb-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Hero Content Column */}
        <div ref={heroCopyRef} className="lg:col-span-6 space-y-6 pr-0 lg:pr-4">
          <div className="inline-block text-[11px] font-medium tracking-eyebrow text-muted uppercase">
            A CLEARER WAY TO RUN YOUR FLEET
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[2.85rem] xl:text-[3.25rem] font-display font-bold tracking-tight text-charcoal leading-[1.12] heading-balanced">
            {HERO_HEADLINE_LINES.map((line, index) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={prefersReducedMotion ? false : { y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{
                    duration: 0.45,
                    ease: [0.16, 1, 0.3, 1],
                    delay: prefersReducedMotion ? 0 : index * 0.06,
                  }}
                >
                  {line}
                  {index < HERO_HEADLINE_LINES.length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            ))}
          </h1>

          <p className="text-base sm:text-lg text-secondary leading-relaxed max-w-xl">
            Telfay brings vehicle management, diagnostics, maintenance, and service requests together in one straightforward workspace.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              onClick={() => onOpenAuth('signup')}
              className="btn-swiss-primary inline-flex items-center justify-center px-6 py-3.5 text-sm sm:text-base font-semibold gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
            >
              <span>Get Started</span>
              <svg
                className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-150"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
              </svg>
            </button>

            <a
              href="#story"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#story', -72);
              }}
              className="btn-swiss-secondary inline-flex items-center justify-center px-6 py-3.5 text-sm sm:text-base font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
            >
              Explore Live Story
            </a>
          </div>

          <p className="text-xs text-muted font-normal pt-0.5">
            A practical workspace for the people who keep vehicles on the road.
          </p>
        </div>

        {/* Right Hero Column: Dedicated 3D Telemetry Stage + Compact Workspace Panel */}
        <div className="lg:col-span-6 space-y-3.5">
          {/* Un-buried 3D Telemetry Stage (100% visible on load) */}
          <div
            className="relative h-[240px] lg:h-[280px] rounded-panel border border-hairline bg-[#F1F0EC] overflow-hidden"
            data-testid="hero-telemetry-stage"
          >
            {isDesktop ? (
              <WebGLErrorBoundary fallback={<HeroSvgBackdrop />}>
                <DynamicHeroScene
                  scrollProgressRef={scrollProgressRef}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </WebGLErrorBoundary>
            ) : (
              <HeroSvgBackdrop />
            )}

            <TelemetryStageOverlay tickerUpdateRef={tickerUpdateRef} />

            <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between text-[10px] text-secondary">
              <span className="tabular-data bg-surface/95 border border-hairline rounded-tag px-2 py-0.5">
                UNIT KA-01-MX-3434 · ROUTE 14A
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 tabular-data bg-surface/95 border border-hairline rounded-tag px-2 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                <span>CAN STREAM 60Hz</span>
              </span>
            </div>
          </div>

          {/* Compact Workspace Panel (1px solid #E4E3DD hairline, 6px radius, zero box shadow) */}
          <div className="relative z-10 bg-surface rounded-panel border border-hairline overflow-hidden">
            {/* Window Header Bar with Sandbox Role Toggle */}
            <div className="px-4 sm:px-5 py-3 bg-canvas border-b border-hairline flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E0]"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E0]"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E0]"></span>
                <span className="hidden sm:inline-block ml-1 font-medium text-secondary">
                  Interactive Workspace
                </span>
              </div>

              {/* Sandbox Role Switcher with Framer Motion Sliding Indicator */}
              <div
                className="relative inline-flex p-0.5 bg-[#EFEFEA] rounded-tag border border-hairline text-[11px] font-medium"
                role="tablist"
                aria-label="Workspace role switcher"
              >
                <button
                  type="button"
                  onClick={() => selectRole('manager')}
                  className={`relative z-10 px-2.5 sm:px-3 py-1 rounded-[3px] transition-colors flex items-center gap-1.5 ${
                    role === 'manager' ? 'text-charcoal font-semibold' : 'text-secondary hover:text-charcoal'
                  }`}
                  role="tab"
                  aria-selected={role === 'manager'}
                >
                  {role === 'manager' && (
                    <motion.div
                      layoutId="sandboxRoleIndicator"
                      className="absolute inset-0 bg-surface rounded-[3px] border border-hairline"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <span className="relative z-20 w-1.5 h-1.5 rounded-full bg-vermilion"></span>
                  <span className="relative z-20">Fleet Manager View</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectRole('driver')}
                  className={`relative z-10 px-2.5 sm:px-3 py-1 rounded-[3px] transition-colors flex items-center gap-1.5 ${
                    role === 'driver' ? 'text-charcoal font-semibold' : 'text-secondary hover:text-charcoal'
                  }`}
                  role="tab"
                  aria-selected={role === 'driver'}
                >
                  {role === 'driver' && (
                    <motion.div
                      layoutId="sandboxRoleIndicator"
                      className="absolute inset-0 bg-surface rounded-[3px] border border-hairline"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <span className="relative z-20 w-1.5 h-1.5 rounded-full bg-cobalt"></span>
                  <span className="relative z-20">
                    Driver Report (<span className="tabular-data">10s</span>)
                  </span>
                </button>
              </div>
            </div>

            {/* Panel Body: Instant initial SSR/LCP visibility, 180ms critically damped switches */}
            {role === 'manager' && (
              <motion.div
                key="manager-view"
                initial={hasSwitchedView ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="p-4 sm:p-5 space-y-4"
              >
                {/* Manager Subheader & Live Tabs */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-hairline">
                  <div>
                    <div className="text-[11px] font-medium tracking-eyebrow text-muted uppercase">
                      LIVE TELEMATICS
                    </div>
                    <h3 className="text-lg font-display font-semibold text-charcoal mt-0.5">
                      Fleet Operations Hub
                    </h3>
                  </div>

                  {/* Interactive Tab Switcher */}
                  <div
                    className="relative inline-flex p-0.5 bg-[#F1F0EC] rounded-tag border border-hairline text-xs font-medium"
                    role="tablist"
                    aria-label="Fleet hub tabs"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={managerTab === 'vehicles'}
                      onClick={() => selectManagerTab('vehicles')}
                      className={`relative z-10 px-2.5 py-1 rounded-[3px] transition-colors ${
                        managerTab === 'vehicles' ? 'text-charcoal font-semibold' : 'text-secondary hover:text-charcoal'
                      }`}
                    >
                      {managerTab === 'vehicles' && (
                        <motion.div
                          layoutId="managerTabIndicator"
                          className="absolute inset-0 bg-surface rounded-[3px] border border-hairline"
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <span className="relative z-20">Vehicles</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={managerTab === 'diagnostics'}
                      onClick={() => selectManagerTab('diagnostics')}
                      className={`relative z-10 px-2.5 py-1 rounded-[3px] transition-colors ${
                        managerTab === 'diagnostics' ? 'text-charcoal font-semibold' : 'text-secondary hover:text-charcoal'
                      }`}
                    >
                      {managerTab === 'diagnostics' && (
                        <motion.div
                          layoutId="managerTabIndicator"
                          className="absolute inset-0 bg-surface rounded-[3px] border border-hairline"
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <span className="relative z-20">Diagnostics</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={managerTab === 'requests'}
                      onClick={() => selectManagerTab('requests')}
                      className={`relative z-10 px-2.5 py-1 rounded-[3px] transition-colors ${
                        managerTab === 'requests' ? 'text-charcoal font-semibold' : 'text-secondary hover:text-charcoal'
                      }`}
                    >
                      {managerTab === 'requests' && (
                        <motion.div
                          layoutId="managerTabIndicator"
                          className="absolute inset-0 bg-surface rounded-[3px] border border-hairline"
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <span className="relative z-20 flex items-center gap-1">
                        <span>Service Requests</span>
                        <span
                          className="tabular-data px-1 py-0.2 bg-vermilion text-white text-[10px] rounded-[3px]"
                          data-testid="sandbox-wo-count"
                        >
                          {workOrderCount}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* TAB CONTENT: VEHICLES */}
                {managerTab === 'vehicles' && (
                  <motion.div
                    key="tab-vehicles"
                    initial={hasSwitchedView ? { opacity: 0, y: 4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="p-3.5 rounded-panel border border-hairline bg-[#FAFAF9] flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-secondary mb-1">
                            <span className="w-5 h-5 rounded-[4px] bg-vermilion-light text-vermilion flex items-center justify-center">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                                <circle cx="7" cy="17" r="2" />
                                <circle cx="17" cy="17" r="2" />
                              </svg>
                            </span>
                            <span>Active Status</span>
                          </div>
                          <div className="text-lg font-display font-bold text-charcoal">
                            <span className="tabular-data">18</span> Active Vehicles
                          </div>
                        </div>

                        {/* 3-Column Tabular Mini-Bar: Single-Line Balanced */}
                        <div className="mt-2.5 pt-2 border-t border-hairline grid grid-cols-3 gap-1 text-[11px]">
                          <div className="flex items-center gap-1 text-healthy-text font-medium whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot flex-shrink-0"></span>
                            <span>
                              <span className="tabular-data font-semibold">15</span> Healthy
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-attention-text font-medium whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-attention-dot flex-shrink-0"></span>
                            <span>
                              <span className="tabular-data font-semibold">2</span> Due
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-critical-text font-medium whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-critical-dot flex-shrink-0"></span>
                            <span>
                              <span className="tabular-data font-semibold">1</span> Alert
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-panel border border-hairline bg-[#FAFAF9] flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-secondary mb-1">
                            <span className="w-5 h-5 rounded-[4px] bg-healthy-bg text-healthy-text flex items-center justify-center">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path d="M5 13l4 4L19 7" />
                              </svg>
                            </span>
                            <span>Route Availability</span>
                          </div>
                          <div className="text-lg font-display font-bold text-charcoal">
                            <span className="tabular-data">83.3%</span> Dispatched
                          </div>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-hairline space-y-1">
                          <div className="w-full bg-[#EAEAE5] rounded-[2px] h-1.5 overflow-hidden">
                            <div className="bg-healthy-dot h-1.5 rounded-[2px]" style={{ width: '83.3%' }}></div>
                          </div>
                          <div className="flex justify-between text-[11px] text-muted">
                            <span>
                              <span className="tabular-data">3</span> idle at depot
                            </span>
                            <span className="text-charcoal font-medium">
                              <span className="tabular-data">15/18</span> on road
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Live Dispatch & Alerts Feed */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-charcoal">Live Dispatch &amp; Alerts</span>
                        <span className="text-muted text-[11px] flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                          <span>Continuous Sync</span>
                        </span>
                      </div>

                      <div className="space-y-2">
                        {incidents.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            className={`p-2.5 rounded-tag border text-xs flex items-center justify-between gap-3 transition-colors ${
                              item.tagType === 'vermilion'
                                ? 'border-vermilion-border bg-vermilion-light'
                                : 'border-hairline bg-surface hover:bg-hover'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                  item.tagType === 'vermilion' ? 'bg-vermilion' : 'bg-healthy-dot'
                                }`}
                              ></span>
                              <span className="tabular-data font-semibold text-charcoal">{item.plate}</span>
                              <span className="text-secondary truncate text-[11px]">· {item.title}</span>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-[4px] text-[11px] font-medium whitespace-nowrap ${
                                item.tagType === 'vermilion'
                                  ? 'bg-vermilion text-white'
                                  : 'bg-[#EDEDE8] text-secondary'
                              }`}
                            >
                              {item.tag}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB CONTENT: DIAGNOSTICS */}
                {managerTab === 'diagnostics' && (
                  <motion.div
                    key="tab-diagnostics"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="p-3.5 rounded-panel border border-hairline bg-[#FAFAF9]">
                        <div className="text-xs text-secondary mb-1">Fleet Telemetry Health</div>
                        <div className="text-lg font-display font-bold text-charcoal">
                          <span className="tabular-data">94.8%</span> Operational
                        </div>
                        <div className="mt-2 text-xs text-healthy-text flex items-center gap-1 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                          <span>
                            <span className="tabular-data">0</span> Critical DTC faults pending
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-panel border border-hairline bg-[#FAFAF9]">
                        <div className="text-xs text-secondary mb-1">CAN Bus Stream Latency</div>
                        <div className="text-lg font-display font-bold text-charcoal">
                          <span className="tabular-data">124 ms</span> Latency
                        </div>
                        <div className="mt-2 text-xs text-muted flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                          <span>
                            Continuous Stream · <span className="tabular-data">60 FPS</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-panel border border-hairline bg-surface space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-charcoal">OBD-II / J1939 Telematics Stream</span>
                        <span className="text-healthy-text text-[11px] font-medium">Nominal Baseline</span>
                      </div>
                      <div className="h-14 flex items-end gap-1.5 pt-2 pb-1 border-b border-hairline">
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[65%] rounded-t-[2px]"></div>
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[80%] rounded-t-[2px]"></div>
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[72%] rounded-t-[2px]"></div>
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[90%] rounded-t-[2px]"></div>
                        <div className="flex-1 bg-vermilion-light border border-vermilion-border h-[96%] rounded-t-[2px]" title="Telemetry threshold ping"></div>
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[75%] rounded-t-[2px]"></div>
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[60%] rounded-t-[2px]"></div>
                        <div className="flex-1 bg-healthy-bg border border-healthy-border h-[85%] rounded-t-[2px]"></div>
                      </div>
                      <div className="flex justify-between text-[10px] text-muted">
                        <span className="tabular-data">04:00 AM</span>
                        <span className="tabular-data">05:30 AM</span>
                        <span className="tabular-data">07:00 AM</span>
                        <span className="text-charcoal font-medium">Current Live</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB CONTENT: SERVICE REQUESTS */}
                {managerTab === 'requests' && (
                  <motion.div
                    key="tab-requests"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="p-3.5 rounded-panel border border-hairline bg-[#FAFAF9]">
                        <div className="text-xs text-secondary mb-1">Open Work Orders</div>
                        <div className="text-lg font-display font-bold text-charcoal">
                          <span className="tabular-data">{workOrderCount}</span> In Maintenance
                        </div>
                        <div className="mt-2 text-xs text-muted">
                          Est. turnaround: <span className="tabular-data">2.4 hrs</span> avg
                        </div>
                      </div>

                      <div className="p-3.5 rounded-panel border border-hairline bg-[#FAFAF9]">
                        <div className="text-xs text-secondary mb-1">Part Auto-Dispatched</div>
                        <div className="text-lg font-display font-bold text-charcoal">
                          <span className="tabular-data">100%</span> SLA Met
                        </div>
                        <div className="mt-2 text-xs text-healthy-text font-medium">
                          Bays <span className="tabular-data">2</span> &amp; <span className="tabular-data">4</span> Allocated
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {workOrders.slice(0, 3).map((wo) => (
                        <div
                          key={wo.id}
                          className="p-3 rounded-tag border border-hairline bg-surface flex items-center justify-between text-xs hover:bg-hover transition-colors"
                        >
                          <div>
                            <div className="font-semibold text-charcoal">
                              <span className="tabular-data text-vermilion mr-1.5">#{wo.code}:</span>
                              <span>{wo.title}</span>
                            </div>
                            <div className="text-[11px] text-secondary mt-0.5">{wo.detail}</div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-[4px] text-[11px] font-medium whitespace-nowrap ${
                              wo.statusType === 'attention'
                                ? 'bg-attention-bg text-attention-text border border-attention-border'
                                : 'bg-healthy-bg text-healthy-text border border-healthy-border'
                            }`}
                          >
                            {wo.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* VIEW B: INTERACTIVE 10-SECOND DRIVER REPORT SIMULATOR */}
            {role === 'driver' && (
              <motion.div
                key="driver-view"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="p-5 sm:p-6 space-y-4 bg-canvas/40"
                data-testid="driver-report-view"
              >
                <div className="flex items-center justify-between pb-3 border-b border-hairline">
                  <div>
                    <span className="text-[10px] font-medium tracking-eyebrow text-cobalt uppercase">
                      DRIVER MOBILE SIMULATOR
                    </span>
                    <h3 className="text-base sm:text-lg font-display font-bold text-charcoal mt-0.5">
                      Quick Incident Dispatch (&lt; <span className="tabular-data">10s</span>)
                    </h3>
                  </div>
                  <div className="text-[11px] bg-hover px-2.5 py-1 rounded-[4px] text-secondary border border-hairline">
                    GPS Lock: <span className="tabular-data font-medium text-charcoal">Active</span>
                  </div>
                </div>

                {/* Autofilled VIN & Plate */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 bg-surface rounded-tag border border-hairline">
                    <div className="text-[10px] text-muted uppercase tracking-eyebrow">Assigned Vehicle</div>
                    <div className="tabular-data font-bold text-charcoal mt-0.5 text-sm">KA-01-MX-3434</div>
                  </div>
                  <div className="p-2.5 bg-surface rounded-tag border border-hairline">
                    <div className="text-[10px] text-muted uppercase tracking-eyebrow">Route Check-In</div>
                    <div className="font-medium text-healthy-text mt-0.5 text-xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                      <span>
                        Route <span className="tabular-data">14A</span> · Depot North
                      </span>
                    </div>
                  </div>
                </div>

                {/* 1-Tap Issue Tag Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-charcoal flex justify-between">
                    <span>1-Tap Issue Quick Tag</span>
                    <span className="text-[11px] text-muted font-normal">Select one to dispatch</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { label: 'Brake Wear', value: 'Brake Wear / Vibration' },
                      { label: 'Low Tire PSI', value: 'Low Tire PSI' },
                      { label: 'Oil Temp', value: 'Oil Warning Light' },
                    ].map((tag) => (
                      <button
                        key={tag.value}
                        type="button"
                        onClick={() => setSelectedTag(tag.value)}
                        className={`px-2 py-2 rounded-tag border text-center transition-colors text-[11px] font-medium ${
                          selectedTag === tag.value
                            ? 'border-vermilion-border bg-vermilion-light text-vermilion font-semibold'
                            : 'border-hairline bg-surface text-secondary hover:border-charcoal'
                        }`}
                      >
                        {tag.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Media Attachments Preview */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-tag border border-dashed border-borderStrong bg-surface flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[4px] bg-hover flex items-center justify-center text-charcoal">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-charcoal truncate tabular-data text-[11px]">photo_rotor.jpg</div>
                      <div className="text-[10px] text-healthy-text font-medium">
                        Attached (<span className="tabular-data">1.2 MB</span>)
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-tag border border-dashed border-borderStrong bg-surface flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[4px] bg-[#EFF6FF] text-cobalt flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-charcoal truncate">
                        Voice note (<span className="tabular-data">0:07</span>)
                      </div>
                      <div className="text-[10px] text-cobalt truncate">&ldquo;Grinding noise at stops&rdquo;</div>
                    </div>
                  </div>
                </div>

                {/* Connected Dispatch Submit Action */}
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleDriverSubmit}
                    className="w-full py-2.5 px-4 bg-charcoal hover:bg-black text-white text-xs font-semibold rounded-tag flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
                  >
                    <span>{isSubmitting ? 'Transmitting CAN Telematics...' : 'Transmit Ticket to Dispatcher'}</span>
                    <span className="text-[#F5C7B8] font-medium">
                      (&lt; <span className="tabular-data">10s</span>)
                    </span>
                  </button>

                  {latestWoCode && (
                    <motion.div
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-2.5 p-2.5 rounded-tag bg-healthy-bg border border-healthy-border text-center text-xs text-healthy-text font-medium space-y-1"
                    >
                      <div>
                        Synced to Bay <span className="tabular-data">2</span> Tech &amp;{' '}
                        <span className="tabular-data font-bold">#{latestWoCode}</span> in{' '}
                        <span className="tabular-data">2.1s</span>.
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRole('manager');
                          setManagerTab('requests');
                        }}
                        className="text-cobalt hover:underline text-[11px] font-semibold"
                      >
                        View updated work order in Fleet Manager →
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

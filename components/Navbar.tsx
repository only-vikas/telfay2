'use client';

import React, { useState, useEffect } from 'react';
import { useSmoothScrollContext } from './SmoothScrollProvider';

interface NavbarProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

export function Navbar({ onOpenAuth }: NavbarProps) {
  const { scrollTo } = useSmoothScrollContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 16);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(1, Math.max(0, y / docHeight)));
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollTo(target, -72);
  };

  return (
    <header
      className={`w-full sticky top-0 z-50 transition-colors duration-[180ms] border-b ${
        isScrolled
          ? 'bg-surface/95 backdrop-blur-sm border-hairline'
          : 'bg-canvas/90 border-hairline/70'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between transition-[height] duration-[180ms] ${
          isScrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-20'
        }`}
      >
        {/* Brand Logo & Interlocking Shield-and-Arrow Emblem */}
        <a
          href="#hero-section"
          onClick={(e) => handleNavClick(e, '#hero-section')}
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion rounded-tag"
          aria-label="Telfay Homepage"
        >
          {/* Logo container with 12px radius (the ONLY 12px brand exception in FLEETCARE_DESIGN.md) */}
          <div className="w-9 h-9 rounded-logo border border-hairline bg-surface flex items-center justify-center p-2 group-hover:border-vermilion transition-colors">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 2L4 5.5V11.5C4 16.5 7.5 20.8 12 22C16.5 20.8 20 16.5 20 11.5V5.5L12 2Z"
                stroke="#181816"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 12.5L12 9M12 9L15.5 12.5M12 9V17"
                stroke="#D9481E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-charcoal">
            Telfay
          </span>
        </a>

        {/* Desktop & Mobile Navigation Controls */}
        <nav aria-label="Main Navigation" className="flex items-center gap-3 sm:gap-8">
          <div className="hidden md:flex items-center gap-7 text-[13px] font-medium text-secondary">
            <a
              href="#story"
              onClick={(e) => handleNavClick(e, '#story')}
              className="hover:text-charcoal transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion rounded-[4px]"
            >
              Scrollytelling
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => handleNavClick(e, '#how-it-works')}
              className="hover:text-charcoal transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion rounded-[4px]"
            >
              How it works
            </a>
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="hover:text-charcoal transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion rounded-[4px]"
            >
              Sign In
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="btn-swiss-primary px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-semibold tracking-normal inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
          >
            Get Started
          </button>

          {/* Mobile Menu Toggle Button (< 768px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-8 h-8 rounded-tag border border-hairline bg-surface flex items-center justify-center text-charcoal hover:bg-hover transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </button>
        </nav>
      </div>

      {/* Mobile Dropdown Drawer (< 768px) */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface border-t border-hairline px-6 py-4 space-y-2.5 text-sm font-medium text-secondary">
          <a
            href="#story"
            onClick={(e) => handleNavClick(e, '#story')}
            className="block py-1.5 hover:text-charcoal"
          >
            Scrollytelling
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => handleNavClick(e, '#how-it-works')}
            className="block py-1.5 hover:text-charcoal"
          >
            How it works
          </a>
          <div className="pt-2 border-t border-hairline">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth('signin');
              }}
              className="btn-swiss-secondary w-full py-2 text-xs font-semibold text-charcoal"
            >
              Sign In
            </button>
          </div>
        </div>
      )}

      {/* Precision 2px Hairline Scroll Progress Telemetry Bar */}
      <div
        className="h-[2px] w-full bg-transparent overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full bg-vermilion origin-left transition-none"
          style={{
            transform: `scaleX(${scrollProgress})`,
          }}
        />
      </div>
    </header>
  );
}

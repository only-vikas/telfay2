'use client';

import React from 'react';

export function Footer() {
  return (
    <footer className="w-full border-t border-hairline bg-canvas py-8 sm:py-10" data-purpose="footer">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-secondary">
        {/* Brand & Interlocking Emblem */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-tag border border-hairline bg-surface flex items-center justify-center p-1.5 text-vermilion">
            <svg
              className="w-full h-full"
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
          <span className="font-display font-bold text-sm text-charcoal">Telfay</span>
        </div>

        {/* Tagline */}
        <div className="text-center text-secondary">
          Clearer fleet operations, all in one place.
        </div>

        {/* Copyright */}
        <div className="tabular-data text-muted">
          © 2026 Telfay. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

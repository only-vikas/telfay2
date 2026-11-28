'use client';

import React from 'react';

/**
 * Lightweight (< 5KB) Swiss vector silhouette fallback of fleet vehicle + telemetry routes.
 * Used automatically on viewports < 1024px (mobile/tablet), reduced-motion fallback,
 * or if a browser environment cannot initialize WebGL.
 */
export function HeroSvgBackdrop() {
  return (
    <div
      className="absolute inset-0 w-full h-full pointer-events-none opacity-95 z-0 overflow-hidden select-none"
      aria-hidden="true"
      data-testid="hero-svg-backdrop"
    >
      <svg
        viewBox="0 0 600 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover"
      >
        {/* Subtle Telemetry Coordinate Grid */}
        <defs>
          <pattern id="telfay-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill="#181816" fillOpacity="0.24" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="600" height="280" fill="url(#telfay-dot-grid)" />

        {/* Route Vector Trajectories */}
        <path
          d="M 10 218 Q 180 185 300 155 T 590 95"
          stroke="#D9481E"
          strokeWidth="2.5"
          strokeDasharray="6 5"
        />
        <path
          d="M 30 245 Q 220 215 340 175 T 575 135"
          stroke="#6E6B63"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path
          d="M 80 80 Q 240 120 340 165 T 540 240"
          stroke="#6E6B63"
          strokeOpacity="0.32"
          strokeWidth="1.25"
        />

        {/* Active Telemetry Nodes along Routes */}
        <circle cx="170" cy="182" r="4" fill="#D9481E" />
        <circle cx="430" cy="126" r="4" fill="#D9481E" />
        <circle cx="300" cy="155" r="5" fill="#181816" />

        {/* Architectural Commercial Fleet Van Silhouette */}
        <g transform="translate(205, 88)">
          <path
            d="M 10 88 L 10 26 L 148 26 L 184 56 L 194 88 Z"
            fill="#181816"
          />
          <rect x="10" y="62" width="182" height="7" fill="#D9481E" />
          <polygon points="148,32 175,56 148,56" fill="#F7F7F5" fillOpacity="0.82" />
          <circle cx="48" cy="92" r="14" fill="#181816" stroke="#F7F7F5" strokeWidth="3" />
          <circle cx="156" cy="92" r="14" fill="#181816" stroke="#F7F7F5" strokeWidth="3" />
          <circle cx="48" cy="92" r="5" fill="#CFCBC2" />
          <circle cx="156" cy="92" r="5" fill="#CFCBC2" />
          <rect x="128" y="20" width="14" height="6" fill="#D9481E" />
        </g>
      </svg>
    </div>
  );
}

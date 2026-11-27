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
      className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.16] z-0 overflow-hidden select-none"
      aria-hidden="true"
      data-testid="hero-svg-backdrop"
    >
      <svg
        viewBox="0 0 600 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover"
      >
        {/* Subtle Telemetry Coordinate Grid */}
        <defs>
          <pattern id="telfay-dot-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#181816" fillOpacity="0.45" />
          </pattern>
        </defs>
        <rect x="20" y="60" width="560" height="440" fill="url(#telfay-dot-grid)" />

        {/* Route Vector Trajectories */}
        <path
          d="M 24 410 Q 190 365 310 300 T 575 210"
          stroke="#D9481E"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
        <path
          d="M 40 455 Q 240 420 350 340 T 560 275"
          stroke="#181816"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path
          d="M 90 190 Q 250 230 340 295 T 520 420"
          stroke="#181816"
          strokeOpacity="0.35"
          strokeWidth="1.25"
        />

        {/* Active Telemetry Nodes along Routes */}
        <circle cx="195" cy="348" r="4" fill="#D9481E" />
        <circle cx="430" cy="245" r="4" fill="#D9481E" />
        <circle cx="310" cy="300" r="6" fill="#181816" />

        {/* Architectural Commercial Fleet Van Silhouette */}
        <g transform="translate(215, 220)">
          <path
            d="M 10 88 L 10 30 L 145 30 L 178 58 L 188 88 Z"
            fill="#181816"
            fillOpacity="0.85"
          />
          <rect x="10" y="66" width="176" height="6" fill="#D9481E" />
          <polygon points="145,35 170,58 145,58" fill="#F7F7F5" fillOpacity="0.7" />
          <circle cx="46" cy="92" r="14" fill="#181816" stroke="#F7F7F5" strokeWidth="3" />
          <circle cx="152" cy="92" r="14" fill="#181816" stroke="#F7F7F5" strokeWidth="3" />
          <rect x="128" y="24" width="12" height="5" fill="#D9481E" />
        </g>
      </svg>
    </div>
  );
}

# Telfay — Swiss-Precision Fleet Operations & Telemetry Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-black?style=flat-square&logo=three.js)](https://docs.pmnd.rs/react-three-fiber)
[![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?style=flat-square&logo=greensock)](https://greensock.com/)
[![Vitest](https://img.shields.io/badge/Tests-Passing%20(14%2F14)-success?style=flat-square&logo=vitest)](https://vitest.dev/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)](LICENSE)

> **Telfay** brings vehicle telemetry, real-time diagnostics, maintenance work-orders, and automated compliance auditing together in one unified, high-density operations workspace. Designed according to the **Swiss Triage / Braun Instrument Panel** aesthetic: flat planes, zero drop shadows, strict hairline borders, and data-dense typography.

---

## 📐 Design Philosophy & System Tokens

Built strictly against the [FLEETCARE_DESIGN.md](./FLEETCARE_DESIGN.md) design standard:

* **No Faux Elevation:** Replaces fluffy box-shadows with razor-sharp `1px solid #E4E3DD` structural hairline grids and `#F1F0EC` surface tints.
* **Strict Geometric Rhythm:**
  * `4px` radius: Inputs, action buttons, filter tags, interactive pills.
  * `6px` radius: Workspace frames, data cards, notification alerts.
  * `50%` radius: Exclusively for `6px` pulse status indicators.
* **Typography Discipline:**
  * Proportional Sans-Serif (`Plus Jakarta Sans` for display headings, `Inter` for interface prose) with tight `-0.02em` tracking.
  * Monospaced (`JetBrains Mono` with `tabular-nums`) strictly restricted to **machine tokens** (`KA-01-MX-3434`, `DTC P0552`, `83.3%`, `18/24`, `06:12:04 AM`).
* **Instrument Color Palette:**
  * **Canvas:** `#F7F7F5` (Warm Alabaster)
  * **Panels / Surfaces:** `#FFFFFF` (Instrument White)
  * **Dividers & Borders:** `#E4E3DD` (Machined Hairline)
  * **Primary Signal:** `#D9481E` (Signal Vermilion / International Safety Orange)
  * **Body Ink:** `#181816` (Warm Charcoal)
  * **Muted Copy:** `#57554E` & `#6E6B63` (WCAG AAA compliant contrast)
  * **Status Accents:** `#059669` (Nominal Emerald), `#D97706` (Advisory Amber), `#DC2626` (Critical Crimson), `#1D4ED8` (Technical Cobalt)

---

## ⚡ Key Architectural Features

### 1. 3D Telemetry Mesh & Procedural Fleet Asset
* **Interactive Three.js Scene (`components/HeroScene.tsx`):** Powered by React Three Fiber (`@react-three/fiber` + `@react-three/drei`).
* Procedural low-poly commercial van with functioning chassis, illuminated headlights, animated route waypoints, and an instanced 200-node particle mesh reacting to mouse movement.
* Full accessibility and battery performance: includes an automatic 2D SVG fallback (`components/HeroSvgBackdrop.tsx`) when WebGL is unavailable or when `prefers-reduced-motion` is active.

### 2. Inertial Scrollytelling & Editorial Progress Rail
* **Lenis Smooth Scroll Engine (`components/SmoothScrollProvider.tsx`):** Normalizes cross-browser momentum scrolling.
* **GSAP ScrollTrigger (`components/EditorialStory.tsx`):** Pins the interactive workspace preview cleanly at the center of the viewport while cross-fading through 4 operational milestones:
  1. *The 6 AM Breakdown Detection (DTC telemetry triggers alert)*
  2. *Instant Diagnostic Triage (Severity rating & parts allocation)*
  3. *Zero-Friction Work Orders (Technician assignment & bay scheduling)*
  4. *Complete Asset History (Digital compliance ledger & warranty claim)*
* Features a real-time `2px` vertical progress rail (`#E4E3DD` inactive, `#D9481E` active) and mobile-responsive horizontal chapter pills.

### 3. Connected Operational Sandbox
* **Bidirectional State Simulator (`components/HeroSandbox.tsx`):** Allows visitors to toggle between:
  * **Driver Incident Report:** Pre-trip walkaround inspection logger, dynamic DTC picker, odometer logging, and priority selector.
  * **Fleet Operations Hub:** Real-time dispatch metrics, health index, route availability gauge, and live work order tracking.
* Submitting a simulated driver report immediately dispatches a ticket into the live Fleet Operations Hub view.

### 4. Enterprise Control Room Dashboard (`/dashboard`)
* Dedicated 8-section operations interface featuring:
  * **Fleet Health Summary & Fleet Roster Table**
  * **Interactive Telemetry Map Canvas**
  * **Real-Time Diagnostics & DTC Error Log**
  * **Work Orders & Maintenance Board**
  * **Preventative Maintenance Schedule**
  * **Cryptographic Compliance Ledger**
  * **Drivers & Technician Crew Roster**
  * **Fleet Workspace Settings**
* Includes keyword search filtering, live state metrics, and breadcrumb navigation.

### 5. Production Micro-Interactions & Auth Modal
* Smooth sliding tab indicators with Framer Motion `layoutId`.
* Eased animated roll-up numeric counters (`components/MetricsStrip.tsx`).
* Accessible, fully-keyboard-navigable Authentication Dialog (`components/AuthModal.tsx`).

---

## 🗂️ Project Structure

```text
telfay-workspace/
├── app/
│   ├── dashboard/
│   │   └── page.tsx              # Full 8-section enterprise operations dashboard
│   ├── favicon.ico
│   ├── globals.css               # Swiss hairline styles, font tokens, animations
│   ├── layout.tsx                # Root layout with Google Fonts & SmoothScroll
│   └── page.tsx                  # High-conversion Swiss homepage
├── components/
│   ├── AuthModal.tsx             # Tabbed Sign In / Get Started dialog
│   ├── CtaBanner.tsx             # Machined bottom conversion module
│   ├── EditorialStory.tsx        # GSAP ScrollTrigger scrollytelling with progress rail
│   ├── Footer.tsx                # Instrument panel footer with Telfay lockup
│   ├── HeroSandbox.tsx           # Interactive Driver Report / Fleet Hub simulator
│   ├── HeroScene.tsx             # React Three Fiber 3D van & 200-node telemetry mesh
│   ├── HeroSvgBackdrop.tsx       # Accessible lightweight 2D fallback mesh
│   ├── HowItWorks.tsx            # 3-step numbered workflow cards
│   ├── MetricsStrip.tsx          # Roll-up telemetry counters (< 30s, 100%, Zero Silos)
│   ├── Navbar.tsx                # Machined navigation bar with status indicator
│   └── SmoothScrollProvider.tsx  # Lenis + GSAP synchronization wrapper
├── hooks/
│   ├── useAnimatedCounter.ts     # RequestAnimationFrame numeric counter hook
│   └── useSmoothScroll.ts        # Lenis scroll coordination hook
├── tests/
│   ├── dashboard.test.tsx        # Unit & integration tests for /dashboard
│   ├── design-system.test.ts     # Automated CSS token & design system compliance tests
│   ├── homepage.test.tsx         # Comprehensive homepage interaction tests
│   └── setup.ts                 # Vitest jsdom mocks (ResizeObserver, matchMedia, R3F)
├── tailwind.config.ts            # Custom design tokens, colors, and typography
├── vitest.config.ts              # Vitest test runner configuration
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: v18.17.0 or higher (Node v20+ recommended)
* **npm**: v9 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/only-vikas/telfay2.git
cd telfay2

# Install dependencies (flag required for R3F / React 18 compatibility)
npm install --legacy-peer-deps
```

### Local Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Quality Assurance

The codebase includes an automated test suite verifying strict design-system token adherence, interactive tabs, sandbox state syncing, and dashboard functionality.

```bash
# Run all unit and integration tests
npm test

# Run TypeScript typecheck
npx tsc --noEmit

# Run ESLint
npm run lint

# Run production build validation
npm run build
```

---

## 🌐 Deploying to Vercel

The project is fully pre-configured for zero-configuration deployment to [Vercel](https://vercel.com).

1. Push your changes to GitHub.
2. In the Vercel Dashboard, click **Add New Project** and import the `telfay2` repository.
3. In **Build & Development Settings**:
   * **Framework Preset:** `Next.js`
   * **Install Command:** `npm install --legacy-peer-deps`
   * **Build Command:** `npm run build`
4. Click **Deploy**.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

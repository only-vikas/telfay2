'use client';

import React, { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { Navbar } from '@/components/Navbar';
import { HeroSandbox } from '@/components/HeroSandbox';
import { MetricsStrip } from '@/components/MetricsStrip';
import { EditorialStory } from '@/components/EditorialStory';
import { HowItWorks } from '@/components/HowItWorks';
import { CtaBanner } from '@/components/CtaBanner';
import { Footer } from '@/components/Footer';
import { AuthModal } from '@/components/AuthModal';

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <div className="min-h-screen bg-canvas text-charcoal flex flex-col">
        {/* 1. Global Scroll-Aware Navigation Bar */}
        <Navbar onOpenAuth={handleOpenAuth} />

        <main className="flex-grow">
          {/* 2. Hero Section with Interactive Sandbox & Scoped 3D Fleet Telemetry */}
          <HeroSandbox onOpenAuth={handleOpenAuth} />

          {/* 3. Pilot Proof / Metrics Strip with Roll-Up Counters */}
          <MetricsStrip />

          {/* 4. Split-Screen Editorial Scrollytelling ("Day-in-the-Life Story") */}
          <EditorialStory />

          {/* 5. How It Works 3-Step Process */}
          <HowItWorks onOpenAuth={handleOpenAuth} />

          {/* 6. Dark CTA Banner */}
          <CtaBanner onOpenAuth={handleOpenAuth} />
        </main>

        {/* 7. Footer */}
        <Footer />

        {/* 8. Interactive Swiss Authentication / Onboarding Modal */}
        <AuthModal
          isOpen={authOpen}
          initialMode={authMode}
          onClose={() => setAuthOpen(false)}
        />
      </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

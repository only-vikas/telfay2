import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import Home from '@/app/page';
import { HeroSandbox } from '@/components/HeroSandbox';
import { EditorialStory } from '@/components/EditorialStory';
import { HowItWorks } from '@/components/HowItWorks';
import { AuthModal } from '@/components/AuthModal';
import { Navbar } from '@/components/Navbar';
import { mockMatchMedia, mockPush } from './setup';

describe('Telfay Homepage Interactive & Accessibility Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMatchMedia({ reducedMotion: false, desktop: true });
  });

  it('renders full homepage structure cleanly under prefers-reduced-motion: reduce without invisible sections', async () => {
    mockMatchMedia({ reducedMotion: true, desktop: true });
    render(<Home />);

    // Hero copy, 3D stage, coordinate ticker, and interactive sandbox immediately visible
    expect(screen.getByRole('heading', { name: /Keep your fleet moving, with everything in view/i })).toBeVisible();
    expect(screen.getByTestId('hero-telemetry-stage')).toBeVisible();
    expect(screen.getByTestId('hero-coordinate-ticker')).toHaveTextContent(
      /LAT 12\.9716° N · LON 77\.5946° E · 18 UNITS ONLINE/
    );
    await waitFor(() => {
      expect(screen.getByText(/Fleet Operations Hub/i)).toBeVisible();
    });

    // Metrics strip final values visible immediately (not stuck at 60 sec or 0% or opacity:0)
    expect(screen.getByText('< 30')).toBeVisible();
    expect(screen.getByText('100%')).toBeVisible();
    expect(screen.getByText('Zero Silos')).toBeVisible();

    // Scrollytelling chapters
    expect(screen.getByRole('heading', { name: /The 6 AM Breakdown Detection/i })).toBeVisible();
    expect(screen.getByRole('heading', { name: /Complete Asset History/i })).toBeVisible();

    // How It Works steps visible immediately
    expect(screen.getByText(/Set up your workspace/i)).toBeVisible();
    expect(screen.getByText(/See the full picture/i)).toBeVisible();
    expect(screen.getByText(/Keep work moving/i)).toBeVisible();

    // CTA & Footer
    expect(screen.getByText(/Bring your fleet into clearer view/i)).toBeVisible();
    expect(screen.getByText(/© 2026 Telfay/i)).toBeVisible();
  });

  it('uses static SVG backdrop instead of Three.js WebGL on mobile viewports (< 1024px)', () => {
    mockMatchMedia({ reducedMotion: false, desktop: false });
    render(<HeroSandbox onOpenAuth={vi.fn()} />);

    expect(screen.getByTestId('hero-svg-backdrop')).toBeInTheDocument();
    expect(screen.queryByTestId('hero-three-canvas-mock')).not.toBeInTheDocument();
  });

  it('mounts dynamic Three.js HeroScene on desktop viewports (>= 1024px)', () => {
    mockMatchMedia({ reducedMotion: false, desktop: true });
    render(<HeroSandbox onOpenAuth={vi.fn()} />);

    expect(screen.getByTestId('hero-three-canvas-mock')).toBeInTheDocument();
    expect(screen.queryByTestId('hero-svg-backdrop')).not.toBeInTheDocument();
  });

  it('switches Manager tabs cleanly and syncs multiple Driver submissions to Fleet Manager state', async () => {
    render(<HeroSandbox onOpenAuth={vi.fn()} />);

    // Switch through manager tabs
    fireEvent.click(screen.getByRole('tab', { name: 'Diagnostics' }));
    await waitFor(() => {
      expect(screen.getByText(/OBD-II \/ J1939 Telematics Stream/i)).toBeVisible();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Service Requests/i }));
    await waitFor(() => {
      expect(screen.getByText(/Front Rotor Replacement/i)).toBeVisible();
    });
    expect(screen.getByTestId('sandbox-wo-count')).toHaveTextContent('3');

    // Switch to Driver Report View
    fireEvent.click(screen.getByRole('tab', { name: /Driver Report/i }));
    await waitFor(() => {
      expect(screen.getByTestId('driver-report-view')).toBeVisible();
    });
    expect(screen.getByText(/Quick Incident Dispatch/i)).toBeVisible();

    // Select "Low Tire PSI" and transmit ticket #1
    fireEvent.click(screen.getByRole('button', { name: 'Low Tire PSI' }));
    fireEvent.click(screen.getByRole('button', { name: /Transmit Ticket to Dispatcher/i }));

    await waitFor(() => {
      expect(screen.getByText(/#WO-8822/i)).toBeVisible();
    });

    // Submit a second ticket cleanly with different tag (tests unique IDs/keys)
    fireEvent.click(screen.getByRole('button', { name: 'Oil Temp' }));
    fireEvent.click(screen.getByRole('button', { name: /Transmit Ticket to Dispatcher/i }));

    await waitFor(() => {
      expect(screen.getByText(/#WO-8823/i)).toBeVisible();
    });

    // Click deep-link back into Fleet Manager Service Requests tab
    fireEvent.click(screen.getByRole('button', { name: /View updated work order in Fleet Manager/i }));
    expect(screen.getByTestId('sandbox-wo-count')).toHaveTextContent('5');
    await waitFor(() => {
      expect(screen.getByText(/Emergency Triage: Oil Warning Light/i)).toBeVisible();
      expect(screen.getByText(/Emergency Triage: Low Tire PSI/i)).toBeVisible();
    });
  });

  it('updates EditorialStory workspace frame via step controls and mobile horizontal chapter pills', async () => {
    render(<EditorialStory />);

    // Starts on Chapter 01
    expect(screen.getByText(/Early Warning Signal/i)).toBeVisible();
    expect(screen.getByTestId('ch1-pressure-value')).toHaveTextContent(/820 kPa/i);

    // Click mobile horizontal pill for Chapter 02 Triage
    fireEvent.click(screen.getByRole('tab', { name: /02/i }));
    await waitFor(() => {
      expect(screen.getByText(/CAN Bus Deep Diagnostic/i)).toBeVisible();
      expect(screen.getByTestId('ch2-confidence-value')).toHaveTextContent(/99\.4%/);
      expect(screen.getByText(/Circuit Low/i)).toBeVisible();
    });

    // Click desktop/stepper button for Chapter 03 Dispatch
    fireEvent.click(screen.getByRole('button', { name: /Jump to chapter 3/i }));
    await waitFor(() => {
      expect(screen.getByText(/Automated Dispatch/i)).toBeVisible();
      expect(screen.getByText(/Shelf B-12 Caliper/i)).toBeVisible();
      expect(screen.getByText(/Marco Rossi assigned/i)).toBeVisible();
    });

    // Click mobile pill for Chapter 04 Audit
    fireEvent.click(screen.getByRole('tab', { name: /04/i }));
    await waitFor(() => {
      expect(screen.getByText(/Certified Road Ready/i)).toBeVisible();
      expect(screen.getByTestId('ch4-hash-seal')).toHaveTextContent(/VERIFIED ROAD READY/i);
      expect(screen.getByText(/8bfa92\.\.\.ec41/i)).toBeVisible();
    });
  });

  it('provides working mobile menu drawer & auth triggers in Navbar', () => {
    const onOpenAuth = vi.fn();
    render(<Navbar onOpenAuth={onOpenAuth} />);

    // Open mobile navigation drawer
    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    fireEvent.click(menuBtn);

    const signInButtons = screen.getAllByRole('button', { name: 'Sign In' });
    fireEvent.click(signInButtons[signInButtons.length - 1]);
    expect(onOpenAuth).toHaveBeenCalledWith('signin');

    fireEvent.click(screen.getByRole('button', { name: 'Get Started' }));
    expect(onOpenAuth).toHaveBeenCalledWith('signup');
  });

  it('supports AuthModal mode toggling, inline password recovery note, Escape close, and /dashboard routing', async () => {
    mockMatchMedia({ reducedMotion: true, desktop: true });
    const onClose = vi.fn();
    render(<AuthModal isOpen={true} initialMode="signup" onClose={onClose} />);

    await waitFor(() => {
      expect(screen.getByLabelText(/Fleet Organization Name/i)).toBeVisible();
    });

    // Switch to Sign In mode
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.queryByLabelText(/Fleet Organization Name/i)).not.toBeInTheDocument();

    // Inline forgot-password notice works without dead anchor navigation
    fireEvent.click(screen.getByRole('button', { name: /Forgot password/i }));
    expect(screen.getByText(/single-use recovery key/i)).toBeVisible();

    // Submit redirects to /dashboard
    fireEvent.change(screen.getByLabelText(/Work Email/i), {
      target: { value: 'ops@apexfleet.io' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'secure-pass-123' },
    });
    const signInButtons = screen.getAllByRole('button', { name: 'Sign In' });
    fireEvent.click(signInButtons[signInButtons.length - 1]);

    expect(screen.getByText(/Access Granted/i)).toBeVisible();
    await waitFor(
      () => {
        expect(mockPush).toHaveBeenCalledWith('/dashboard');
      },
      { timeout: 1500 }
    );

    // Escape closes dialog
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('wires HowItWorks CTA button properly', () => {
    const onOpenAuth = vi.fn();
    render(<HowItWorks onOpenAuth={onOpenAuth} />);
    fireEvent.click(screen.getByRole('button', { name: /Create your Telfay workspace/i }));
    expect(onOpenAuth).toHaveBeenCalledWith('signup');
  });
});

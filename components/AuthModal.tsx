'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useSmoothScrollContext } from './SmoothScrollProvider';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
}

export function AuthModal({ isOpen, initialMode = 'signup', onClose }: AuthModalProps) {
  const router = useRouter();
  const { stop, start } = useSmoothScrollContext();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [resetNoteVisible, setResetNoteVisible] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setSubmitted(false);
    setResetNoteVisible(false);
  }, [initialMode, isOpen]);

  // Handle ESC key & pause smooth scroll while modal is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      stop();
    } else {
      start();
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      start();
    };
  }, [isOpen, onClose, stop, start]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      onClose();
      router.push('/dashboard');
    }, 550);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop (rgba(24, 24, 22, 0.40)) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 bg-[#181816]/40 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
            data-testid="auth-modal-backdrop"
          />

          {/* Modal Container (480px max width, 6px radius, 1px solid borderStrong, zero shadow) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            className="relative z-10 w-full max-w-[480px] bg-surface rounded-panel border border-borderStrong overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-canvas border-b border-hairline flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-tag border border-hairline bg-surface flex items-center justify-center p-1 text-vermilion">
                  <svg className="w-full h-full" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2L4 5.5V11.5C4 16.5 7.5 20.8 12 22C16.5 20.8 20 16.5 20 11.5V5.5L12 2Z"
                      stroke="#181816"
                      strokeWidth="2"
                    />
                    <path d="M8.5 12.5L12 9M12 9L15.5 12.5M12 9V17" stroke="#D9481E" strokeWidth="2" />
                  </svg>
                </div>
                <span id="auth-modal-title" className="font-display font-semibold text-sm text-charcoal">
                  Telfay Fleet Workspace
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-tag flex items-center justify-center text-muted hover:text-charcoal hover:bg-hover transition-colors"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 sm:p-7 space-y-5">
              {/* Mode Toggle */}
              <div className="grid grid-cols-2 p-1 bg-[#F1F0EC] rounded-tag border border-hairline text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setResetNoteVisible(false);
                  }}
                  className={`py-1.5 rounded-[3px] transition-colors ${
                    mode === 'signup'
                      ? 'bg-surface text-charcoal border border-hairline'
                      : 'text-secondary hover:text-charcoal border border-transparent'
                  }`}
                >
                  Create Workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setResetNoteVisible(false);
                  }}
                  className={`py-1.5 rounded-[3px] transition-colors ${
                    mode === 'signin'
                      ? 'bg-surface text-charcoal border border-hairline'
                      : 'text-secondary hover:text-charcoal border border-transparent'
                  }`}
                >
                  Sign In
                </button>
              </div>

              {submitted ? (
                <div className="p-4 rounded-tag bg-healthy-bg border border-healthy-border text-center space-y-1">
                  <div className="text-sm font-semibold text-healthy-text">Access Granted</div>
                  <div className="text-xs text-secondary">
                    Redirecting to your active fleet control room...
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' && (
                    <div className="space-y-1.5">
                      <label htmlFor="auth-workspace" className="text-xs font-semibold text-charcoal flex justify-between">
                        <span>
                          Fleet Organization Name <span className="text-[#B91C1C]">*</span>
                        </span>
                      </label>
                      <input
                        id="auth-workspace"
                        type="text"
                        required
                        value={workspaceName}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                        placeholder="e.g. Apex Logistics North"
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAFAF9] border border-borderStrong rounded-tag text-charcoal placeholder:text-muted focus:outline-none focus:border-vermilion focus:ring-2 focus:ring-vermilion/20"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="auth-email" className="text-xs font-semibold text-charcoal flex justify-between">
                      <span>
                        Work Email <span className="text-[#B91C1C]">*</span>
                      </span>
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="dispatcher@company.com"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAFAF9] border border-borderStrong rounded-tag text-charcoal placeholder:text-muted focus:outline-none focus:border-vermilion focus:ring-2 focus:ring-vermilion/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-charcoal flex items-center justify-between">
                      <label htmlFor="auth-password">
                        Password <span className="text-[#B91C1C]">*</span>
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => setResetNoteVisible((prev) => !prev)}
                          className="text-cobalt text-[11px] hover:underline font-medium"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAFAF9] border border-borderStrong rounded-tag text-charcoal placeholder:text-muted focus:outline-none focus:border-vermilion focus:ring-2 focus:ring-vermilion/20"
                    />
                  </div>

                  {resetNoteVisible && (
                    <div className="p-2.5 rounded-tag bg-vermilion-light border border-vermilion-border text-[11px] text-secondary">
                      Enter your work email above and contact your fleet workspace administrator to issue a single-use recovery key.
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-swiss-secondary px-4 py-2 text-xs sm:text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-swiss-primary px-5 py-2 text-xs sm:text-sm font-semibold"
                    >
                      {mode === 'signup' ? 'Launch Workspace' : 'Sign In'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>
    </MotionConfig>
  );
}

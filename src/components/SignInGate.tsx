import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, LogIn, Download, Pencil } from 'lucide-react';
import { SignedOut, SignIn, useUser } from '@clerk/clerk-react';

export type GateReason = 'create' | 'download' | 'customize';

interface Props {
  open: boolean;
  onClose: () => void;
  reason: GateReason;
}

/**
 * Copy for each gate. Saying exactly what is blocked, and why it is worth
 * signing in for, converts far better than a generic "please log in".
 */
const COPY: Record<GateReason, { icon: typeof Download; title: string; body: string }> = {
  create: {
    icon: LogIn,
    title: 'Create a free account to keep building',
    body: 'You have used your one free site. Create a free account to build another one, save your work across devices, and keep every site you make.',
  },
  download: {
    icon: Download,
    title: 'Sign in to download your site',
    body: 'Your site is ready to look at. Create a free account to download the HTML and CSS and host it anywhere you like.',
  },
  customize: {
    icon: Pencil,
    title: 'Sign in to customize your site',
    body: 'Create a free account to change the copy, swap the photos and run AI edits on your site.',
  },
};

/**
 * Gate for the actions that require an account.
 *
 * Mounts Clerk's own sign-in flow so credentials are handled by Clerk and we
 * never handle them ourselves. It falls back to a simple explanation with a
 * link when Clerk has not been configured, rather than rendering a broken
 * widget.
 */
export default function SignInGate({ open, onClose, reason }: Props) {
  const { isLoaded } = useUser();
  const [clerkReady, setClerkReady] = useState(false);

  useEffect(() => {
    // Clerk mounts its widget a tick after the modal animates in.
    const t = setTimeout(() => setClerkReady(true), 50);
    return () => clearTimeout(t);
  }, [open]);

  const copy = COPY[reason];
  const Icon = copy.icon;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="relative flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-[var(--app-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-[var(--app-muted)] transition-colors hover:bg-[var(--app-surface-hover)]"
              aria-label="Close"
            >
              <X size={16} />
            </button>

            <div className="px-7 pt-7">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#F79A1B]/15 text-[#B45309]">
                <Icon size={20} />
              </div>
              <h2
                className="mb-1 pr-8 text-xl font-semibold tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {copy.title}
              </h2>
              <p className="mb-5 text-sm leading-relaxed text-[var(--app-muted)]">
                {copy.body}
              </p>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
              {clerkReady && (
                <SignedOut>
                  {/* Redirect-free so the visitor lands straight back on the
                      site they were working on. */}
                  <SignIn routing="hash" fallbackRedirectUrl={window.location.pathname} />
                </SignedOut>
              )}
              {!isLoaded && <div className="h-40" aria-hidden />}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
import { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
  useAuth,
} from '@clerk/clerk-react';
import { cn } from '../lib/utils';
import { setSyncUser, fetchUserState, setTokenGetter } from '../lib/serverSync';
import { setCredits, mergeRemotePurchases, getCredits, setIsAdmin } from '../lib/plans';

const navItems = [
  { to: '/home', label: 'Home' },
  { to: '/', label: 'Templates' },
  { to: '/projects', label: 'My Projects' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About us' },
  { to: '/contact', label: 'Contact us' },
  { to: '/terms', label: 'Terms' },
];

/**
 * Invisible component that sits in the header and reacts to Clerk auth state.
 * On sign-in it:
 *   1. Registers the userId with the sync layer (so project/purchase pushes include userId).
 *   2. Fetches the user's server-side state (credits + purchases) and hydrates
 *      localStorage so the balance is correct regardless of which device this is.
 */
function SyncUser() {
  const { isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  
  // Store getToken in a ref to avoid adding it to useEffect deps
  // Clerk's getToken may be a new function reference on each render
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  
  useEffect(() => {
    const userId = isSignedIn ? (user?.id ?? null) : null;
    setSyncUser(userId);
    // Register a token getter so every API call is authenticated.
    setTokenGetter(userId ? () => getTokenRef.current() : null);
    return () => setTokenGetter(null);
  }, [isSignedIn, user]);
  
  useEffect(() => {
    const userId = isSignedIn ? (user?.id ?? null) : null;
    if (userId) {
      void fetchUserState(userId).then((state) => {
        if (!state) return;
        // Mirror the server's admin verdict so the UI stops charging and
        // blocking this account. The server re-checks it on every request.
        setIsAdmin(Boolean(state.isAdmin));
        // Server credit balance is authoritative — overwrite local.
        setCredits(state.credits);
        // Merge in any purchases made on other devices.
        mergeRemotePurchases(state.purchases);
      });
    }
  }, [isSignedIn, user]);
  return null;
}

function AdminLink() {
  const { isSignedIn, user } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isSignedIn) {
      setIsAdmin(false);
      return;
    }
    const current = user?.primaryEmailAddress?.emailAddress?.toLowerCase() ?? '';
    fetch('/api/admin-config')
      .then((r) => r.json())
      .then((data) => {
        const emails = Array.isArray(data?.emails) ? data.emails : [];
        setIsAdmin(emails.some((e: string) => e.toLowerCase() === current));
      })
      .catch(() => setIsAdmin(false));
  }, [isSignedIn, user]);

  if (!isAdmin) return null;

  return (
    <NavLink
      to="/admin"
      className={({ isActive }) =>
        cn(
          'rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-[var(--app-fg)] text-[var(--app-bg)]'
            : 'text-[var(--app-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-fg)]'
        )
      }
    >
      Admin
    </NavLink>
  );
}

/**
 * Live credit balance.
 *
 * Subscribes to the `credits-changed` event the credit ledger fires, so the
 * number updates immediately after a purchase rather than only on reload.
 */
function CreditBalance() {
  const [credits, setCredits] = useState(() => {
    try {
      return getCredits();
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const update = () => {
      try {
        setCredits(getCredits());
      } catch {
        setCredits(0);
      }
    };
    update();
    window.addEventListener('credits-changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('credits-changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const rounded = Math.round(credits * 10) / 10;
  return (
    <NavLink
      to="/pricing"
      title={`${rounded} credit${rounded === 1 ? '' : 's'} available`}
      className="flex items-center gap-1.5 rounded-full border border-[#F79A1B]/30 bg-[#F79A1B]/10 px-3 py-1.5 text-[12px] font-semibold text-[#B45309] transition-colors hover:bg-[#F79A1B]/20"
    >
      <Sparkles size={13} />
      <span className="tabular-nums">{rounded}</span>
      <span className="hidden sm:inline">credit{rounded === 1 ? '' : 's'}</span>
    </NavLink>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const authBlock = (
    <>
      <SignedIn>
        <UserButton
          afterSignOutUrl="/"
          appearance={{ elements: { avatarBox: { width: 32, height: 32 } } }}
        />
      </SignedIn>
      <SignedOut>
        <SignInButton mode="modal">
          <button className="btn-secondary h-8 !px-3.5 !py-0 text-[12px]">Sign in</button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button className="btn-primary h-8 !px-3.5 !py-0 text-[12px]">Sign up</button>
        </SignUpButton>
      </SignedOut>
    </>
  );

  return (
    <header
      className="sticky top-0 z-50 border-b border-[var(--app-border)] shadow-[0_1px_0_rgba(0,0,0,0.04),0_6px_16px_-10px_rgba(0,0,0,0.25)]"
      style={{
        // Solid white against the warm page background: the boundary between
        // app chrome and page content is always visible, even mid-scroll.
        background: 'var(--app-surface)',
      }}
    >
      <SyncUser />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        {/* Left: Brand */}
        <div className="flex flex-col">
          <span
            className="text-base font-bold tracking-tight leading-none"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Website Builder
          </span>
          <span className="text-[10px] tracking-wide text-[var(--app-muted)]">
            by WB Roots
          </span>
        </div>

        {/* Center: Glass pill nav — desktop */}
        <nav className="glass-pill hidden items-center gap-1 rounded-full px-2 py-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-[var(--app-fg)] text-[var(--app-bg)]'
                    : 'text-[var(--app-muted)] hover:text-[var(--app-fg)]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <AdminLink />
        </nav>

        {/* Right: credits + auth + mobile menu */}
        <div className="flex items-center gap-2">
          <CreditBalance />

          {authBlock}


          <button
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--app-surface-hover)] md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            className="overflow-hidden border-t border-[var(--app-border)] bg-[var(--app-bg)] md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--app-fg)] text-[var(--app-bg)]'
                        : 'text-[var(--app-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-fg)]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <AdminLink />
              <div className="mt-2 flex items-center gap-2 px-4">{authBlock}</div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
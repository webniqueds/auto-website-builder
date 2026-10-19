import { useCallback, useEffect, useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { getProjects } from './storage';

/**
 * Access rules
 * ------------
 * Signing in is not required to try the product, but it is required to keep
 * it. A visitor may build exactly one site and look at it; everything that
 * turns that preview into something they own - downloading the code, or
 * editing the copy and images - needs an account.
 *
 * The guest allowance is counted locally, keyed to nothing more than a
 * localStorage flag. That is deliberately a soft gate: it stops casual use and
 * makes the value obvious, and it is not a security boundary. Anyone can clear
 * it, and the server still owns the real accounting (credits, purchases), so
 * this is a product rule rather than an authorisation mechanism.
 */

const GUEST_SITES_KEY = 'website-builder-guest-sites';

/**
 * Set the first time the guest allowance is evaluated.
 *
 * Projects built before this rule existed carry no `ownerId` at all, so they
 * used to be counted as guest usage and locked a returning visitor out of even
 * their first free site. The epoch lets us ignore everything older: the server
 * is the authority anyway, so this counter is only for a fast, accurate UI.
 */
const GUEST_EPOCH_KEY = 'website-builder-guest-epoch';

function ensureEpoch(): number {
  try {
    const raw = localStorage.getItem(GUEST_EPOCH_KEY);
    if (raw !== null) {
      const value = Number(raw);
      if (Number.isFinite(value) && value > 0) return value;
    }
    const now = Date.now();
    localStorage.setItem(GUEST_EPOCH_KEY, String(now));
    return now;
  } catch {
    return 0;
  }
}

/** How many sites a signed-out visitor may generate. */
export const GUEST_SITE_LIMIT = 1;

/** Projects that were created before an account existed, after the rule began. */
export function countGuestProjects(): number {
  try {
    const raw = localStorage.getItem(GUEST_SITES_KEY);
    if (raw !== null) return Number(raw) || 0;
  } catch {
    // storage unavailable
  }

  // First evaluation since this shipped: infer from projects created under the
  // rule. Anything older predates the allowance and must not consume it.
  const epoch = ensureEpoch();
  let guestProjects = 0;
  try {
    for (const p of getProjects()) {
      if (!p.ownerId && p.createdAt >= epoch) guestProjects += 1;
    }
  } catch {
    // storage unavailable
  }

  try {
    localStorage.setItem(GUEST_SITES_KEY, String(guestProjects));
  } catch {
    // storage unavailable
  }
  return guestProjects;
}

/** Records that a guest used one of their free sites. */
export function recordGuestSite(): number {
  const next = countGuestProjects() + 1;
  try {
    localStorage.setItem(GUEST_SITES_KEY, String(next));
  } catch {
    // storage unavailable
  }
  return next;
}

export interface Access {
  isSignedIn: boolean;
  /** False until Clerk has resolved the session. */
  isReady: boolean;
  /** May start another generation. */
  canCreate: boolean;
  /** Guest sites used so far. */
  guestSitesUsed: number;
  /** Free sites still available to a signed-out visitor. */
  guestRemaining: number;
  /** May download the exported HTML. */
  canDownload: boolean;
  /** May edit copy, images or run AI edits. */
  canCustomize: boolean;
  /** Why creation is blocked, for messaging. */
  createBlockedReason: 'guest-limit' | 'signed-in' | null;
  refresh: () => void;
}

/**
 * Access state for the current visitor.
 *
 * Recomputes when the projects list or the sign-in state changes, so signing
 * in immediately lifts the guest restriction and generating a site updates
 * the remaining allowance immediately.
 */
export function useAccess(hasCredits: boolean): Access {
  const { isSignedIn, isLoaded } = useUser();
  const [guestSitesUsed, setGuestSitesUsed] = useState(0);

  // Clerk reports `undefined` until it has resolved the session, so treat the
  // unknown state as signed out rather than letting it leak into the types.
  const signedIn = isSignedIn === true;

  const refresh = useCallback(() => {
    setGuestSitesUsed(countGuestProjects());
  }, []);

  useEffect(() => {
    refresh();
    // Re-read when the visitor signs in or out, and when projects change.
    window.addEventListener('storage', refresh);
    window.addEventListener('projects-changed', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('projects-changed', refresh);
    };
  }, [refresh, signedIn]);

  const guestRemaining = Math.max(0, GUEST_SITE_LIMIT - guestSitesUsed);

  // Credits are the signed-in economy; the guest allowance is a separate,
  // stricter rule. A signed-out visitor has no credits to draw on at all, so
  // `hasCredits` only ever applies once there is an account.
  return {
    isSignedIn: signedIn,
    // Until Clerk has resolved we cannot know whether this visitor is a guest,
    // so allow the action rather than showing a gate that may be wrong.
    isReady: isLoaded === true,
    canCreate: signedIn ? hasCredits : guestRemaining > 0,
    guestSitesUsed,
    guestRemaining,
    canDownload: signedIn,
    canCustomize: signedIn,
    createBlockedReason: signedIn
      ? hasCredits
        ? null
        : 'signed-in'
      : guestRemaining > 0
        ? null
        : 'guest-limit',
    refresh,
  };
}
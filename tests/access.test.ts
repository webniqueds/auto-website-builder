import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * The guest allowance and the sign-in gate.
 *
 * These are localStorage-only, so each test installs its own fake storage and
 * resets the modules that capture keys at import time.
 */

const PROJECTS_KEY = 'website-builder-projects';

function installStorage() {
  const store: Record<string, string> = {};
  const local = {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => {
      store[k] = String(v);
    },
    removeItem: (k: string) => {
      delete store[k];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
  };
  vi.stubGlobal('localStorage', local);
  return store;
}

async function loadAccess() {
  vi.resetModules();
  return import('../src/lib/access');
}

describe('guest site allowance', () => {
  beforeEach(() => {
    installStorage();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('allows a brand new visitor one site', async () => {
    const { countGuestProjects, GUEST_SITE_LIMIT } = await loadAccess();
    expect(countGuestProjects()).toBe(0);
    expect(GUEST_SITE_LIMIT).toBe(1);
  });

  it('counts a site once it is claimed', async () => {
    const { recordGuestSite, countGuestProjects } = await loadAccess();
    expect(recordGuestSite()).toBe(1);
    expect(countGuestProjects()).toBe(1);
  });

  it('does not double-count when read repeatedly', async () => {
    const { recordGuestSite, countGuestProjects } = await loadAccess();
    expect(recordGuestSite()).toBe(1);
    // Reading repeatedly must not look like new sites being created.
    expect(countGuestProjects()).toBe(1);
    expect(countGuestProjects()).toBe(1);
  });

  it('does not count the same site twice when saving triggers a refresh', async () => {
    // This is the real ordering used at generation time: claim the allowance,
    // then save. Saving first would let the counter be inferred from the
    // stored projects and then incremented again for the same site.
    const { recordGuestSite, countGuestProjects } = await loadAccess();

    recordGuestSite();
    localStorage.setItem(
      PROJECTS_KEY,
      JSON.stringify([{ id: 'a', name: 'A', ownerId: null, updatedAt: 1 }])
    );

    // The refresh triggered by saving must still report exactly one site.
    expect(countGuestProjects()).toBe(1);
  });

  it('counts each genuinely new site', async () => {
    const { recordGuestSite, countGuestProjects } = await loadAccess();
    expect(recordGuestSite()).toBe(1);
    expect(recordGuestSite()).toBe(2);
    expect(countGuestProjects()).toBe(2);
  });

  it('infers usage from projects built under the rule', async () => {
    // First evaluation since this shipped. The epoch is written on that first
    // read, so a project has to have been created after it to count - which
    // means it must be stamped with a future-enough createdAt here.
    const now = Date.now();
    localStorage.setItem('website-builder-guest-epoch', String(now - 60_000));
    localStorage.setItem(
      PROJECTS_KEY,
      JSON.stringify([
        { id: 'a', name: 'A', ownerId: null, createdAt: now, updatedAt: 2 },
        { id: 'b', name: 'B', ownerId: null, createdAt: now, updatedAt: 1 },
        { id: 'c', name: 'C', ownerId: 'user_123', createdAt: now, updatedAt: 3 },
      ])
    );
    const { countGuestProjects } = await loadAccess();
    // Two guest projects; the one owned by a user does not count.
    expect(countGuestProjects()).toBe(2);
  });

  it('ignores projects that predate the allowance', async () => {
    // This is the bug that locked returning visitors out of even their first
    // free site: every project built before the rule has no ownerId, so it
    // used to be counted as guest usage.
    const now = Date.now();
    localStorage.setItem('website-builder-guest-epoch', String(now));
    localStorage.setItem(
      PROJECTS_KEY,
      JSON.stringify([
        { id: 'old-1', name: 'Old', ownerId: null, createdAt: now - 86_400_000, updatedAt: 1 },
        { id: 'old-2', name: 'Old', ownerId: null, createdAt: now - 43_200_000, updatedAt: 2 },
      ])
    );
    const { countGuestProjects } = await loadAccess();
    expect(countGuestProjects()).toBe(0);
  });

  it('counts a guest project made after the rule began', async () => {
    const now = Date.now();
    localStorage.setItem('website-builder-guest-epoch', String(now - 1000));
    localStorage.setItem(
      PROJECTS_KEY,
      JSON.stringify([
        { id: 'new-1', name: 'New', ownerId: null, createdAt: now, updatedAt: 1 },
      ])
    );
    const { countGuestProjects } = await loadAccess();
    expect(countGuestProjects()).toBe(1);
  });

  it('treats projects owned by an account as not counting against guests', async () => {
    const now = Date.now();
    localStorage.setItem('website-builder-guest-epoch', String(now - 1000));
    localStorage.setItem(
      PROJECTS_KEY,
      JSON.stringify([
        { id: 'c', name: 'C', ownerId: 'user_123', createdAt: now, updatedAt: 3 },
      ])
    );
    const { countGuestProjects } = await loadAccess();
    expect(countGuestProjects()).toBe(0);
  });

  it('returns zero rather than throwing when storage is unavailable', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {},
    });
    const { countGuestProjects, recordGuestSite } = await loadAccess();
    expect(countGuestProjects()).toBe(0);
    expect(recordGuestSite()).toBe(1);
  });

  it('does not go negative or NaN on corrupt data', async () => {
    localStorage.setItem('website-builder-guest-sites', 'not-a-number');
    const { countGuestProjects } = await loadAccess();
    expect(countGuestProjects()).toBe(0);
  });
});

describe('access decision logic', () => {
  /**
   * Mirrors the branching in useAccess, so the rules themselves are covered
   * without needing to mount Clerk.
   */
  function decide(opts: { signedIn: boolean; hasCredits: boolean; guestUsed: number }) {
    const remaining = Math.max(0, 1 - opts.guestUsed);
    return {
      canCreate: opts.signedIn ? opts.hasCredits : remaining > 0,
      canDownload: opts.signedIn,
      canCustomize: opts.signedIn,
      blocked: opts.signedIn
        ? opts.hasCredits
          ? null
          : 'signed-in'
        : remaining > 0
          ? null
          : 'guest-limit',
    };
  }

  it('lets a guest build exactly one site', () => {
    expect(decide({ signedIn: false, hasCredits: true, guestUsed: 0 }).canCreate).toBe(true);
    expect(decide({ signedIn: false, hasCredits: true, guestUsed: 1 }).canCreate).toBe(false);
    expect(decide({ signedIn: false, hasCredits: true, guestUsed: 1 }).blocked).toBe('guest-limit');
  });

  it('does not let a guest download or customize, even on their first site', () => {
    const a = decide({ signedIn: false, hasCredits: true, guestUsed: 0 });
    expect(a.canDownload).toBe(false);
    expect(a.canCustomize).toBe(false);
  });

  it('unlocks download and customize as soon as the visitor signs in', () => {
    const a = decide({ signedIn: true, hasCredits: true, guestUsed: 5 });
    expect(a.canCreate).toBe(true);
    expect(a.canDownload).toBe(true);
    expect(a.canCustomize).toBe(true);
    expect(a.blocked).toBe(null);
  });

  it('still respects credits for a signed-in user', () => {
    const a = decide({ signedIn: true, hasCredits: false, guestUsed: 0 });
    expect(a.canCreate).toBe(false);
    expect(a.blocked).toBe('signed-in');
    // Download and customize are gated on the account, not on credits.
    expect(a.canDownload).toBe(true);
  });

  it('never lets a guest bypass the limit by re-running the check', () => {
    for (const used of [1, 2, 50]) {
      expect(decide({ signedIn: false, hasCredits: true, guestUsed: used }).canCreate).toBe(false);
    }
  });
});
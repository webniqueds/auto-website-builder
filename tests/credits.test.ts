// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

function installStorage() {
  const store: Record<string, string> = {};
  vi.stubGlobal('localStorage', {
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
  });
  return store;
}

describe('credit economy', () => {
  beforeEach(() => {
    installStorage();
    vi.resetModules();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('charges 3 credits for a website', async () => {
    const { CREDIT_COST_WEBSITE } = await import('../api/_lib/credits');
    expect(CREDIT_COST_WEBSITE).toBe(3);
  });

  it('starts a new account with exactly one website’s worth of credits', async () => {
    const { FREE_START_CREDITS, CREDIT_COST_WEBSITE } = await import('../api/_lib/credits');
    // 3 starting credits at 3 per site = exactly one free site, which is what
    // the landing page promises.
    expect(FREE_START_CREDITS / CREDIT_COST_WEBSITE).toBe(1);
  });

  it('charges half a credit for an AI edit', async () => {
    const { CREDIT_COST_AI_EDIT } = await import('../api/_lib/credits');
    expect(CREDIT_COST_AI_EDIT).toBe(0.5);
  });

  it('keeps the browser copy identical to the server copy', async () => {
    const server = await import('../api/_lib/credits');
    const client = await import('../src/lib/plans');
    // A mismatch here means the UI blocks work the server would allow, or
    // charges a different amount than the user was told.
    expect(client.FREE_START_CREDITS).toBe(server.FREE_START_CREDITS);
    expect(client.CREDIT_COST_WEBSITE).toBe(server.CREDIT_COST_WEBSITE);
    expect(client.CREDIT_COST_AI_EDIT).toBe(server.CREDIT_COST_AI_EDIT);
  });

  it('gives a new visitor three credits on first read', async () => {
    const { getCredits, FREE_START_CREDITS } = await import('../src/lib/plans');
    expect(getCredits()).toBe(FREE_START_CREDITS);
    expect(getCredits()).toBe(3);
  });

  it('spends 3 credits for a website, not 1', async () => {
    const plans = await import('../src/lib/plans');
    plans.setCredits(10);
    expect(plans.spendCredit()).toBe(7);
    expect(plans.spendCredit()).toBe(4);
    // A third build would need 3 more but only 4 remain, so it is allowed;
    // the fourth is refused.
    expect(plans.spendCredit()).toBe(1);
    expect(plans.spendCredit()).toBe(1); // refused, unchanged
  });

  it('spends 0.5 for an edit', async () => {
    const plans = await import('../src/lib/plans');
    plans.setCredits(3);
    expect(plans.spendHalfCredit()).toBe(2.5);
    expect(plans.spendHalfCredit()).toBe(2);
  });

  it('blocks a website build below 3 credits', async () => {
    const { hasCreditsForWebsite, setCredits } = await import('../src/lib/plans');
    setCredits(3);
    expect(hasCreditsForWebsite()).toBe(true);
    setCredits(2.5);
    expect(hasCreditsForWebsite()).toBe(false);
    setCredits(0);
    expect(hasCreditsForWebsite()).toBe(false);
  });

  it('still allows an edit with a fraction of a credit left', async () => {
    const { hasCreditsForEdit, setCredits } = await import('../src/lib/plans');
    setCredits(0.5);
    expect(hasCreditsForEdit()).toBe(true);
    setCredits(0.2);
    expect(hasCreditsForEdit()).toBe(false);
  });

  it('never charges a superadmin', async () => {
    const plans = await import('../src/lib/plans');
    plans.setCredits(3);
    plans.setIsAdmin(true);
    expect(plans.isAdminUser()).toBe(true);
    // Unlimited builds regardless of balance.
    expect(plans.hasCreditsForWebsite()).toBe(true);
    expect(plans.hasCreditsForWebsite(0)).toBe(true);
    expect(plans.spendCredit()).toBe(3);
    expect(plans.spendCredit()).toBe(3);
    expect(plans.spendHalfCredit()).toBe(3);
  });

  it('stops treating an account as admin once the server says otherwise', async () => {
    const plans = await import('../src/lib/plans');
    plans.setIsAdmin(true);
    plans.setIsAdmin(false);
    expect(plans.isAdminUser()).toBe(false);
    plans.setCredits(1);
    expect(plans.hasCreditsForWebsite()).toBe(false);
  });

  it('announces a balance change so the header updates', async () => {
    const { setCredits } = await import('../src/lib/plans');
    const seen: number[] = [];
    const onChange = (e: Event) => {
      seen.push((e as CustomEvent<number>).detail);
    };
    window.addEventListener('credits-changed', onChange);
    setCredits(12);
    window.removeEventListener('credits-changed', onChange);
    expect(seen).toEqual([12]);
  });
});
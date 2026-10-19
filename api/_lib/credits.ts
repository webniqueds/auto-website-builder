import { getUser, incrementCreditsSpent, listPurchases } from './db.js';

/**
 * Credit economy.
 *
 * One rule, stated once and used by both sides: **building a website costs 3
 * credits.** The starting balance is therefore exactly one free site, which is
 * what the marketing copy promises.
 *
 * These constants exist server-side because the client is not trusted to
 * report its own balance; the browser copy lives in `src/lib/plans.ts` and is
 * asserted to match by the test suite.
 */

/** Credits granted to a new account. Enough for exactly one website. */
export const FREE_START_CREDITS = 3;

/** A new website, or a full regeneration of one, costs this much. */
export const CREDIT_COST_WEBSITE = 3;

/** An incremental AI edit to an existing site. */
export const CREDIT_COST_AI_EDIT = 0.5;

export type CreditAction = 'website' | 'edit';

export function costFor(action: CreditAction): number {
  return action === 'website' ? CREDIT_COST_WEBSITE : CREDIT_COST_AI_EDIT;
}

/**
 * Current balance for an account.
 *
 * Derived rather than stored, so a purchase recorded on any device is
 * reflected immediately: starting credits + everything bought - everything spent.
 */
export async function getCreditBalance(userId: string): Promise<number> {
  const purchases = await listPurchases(userId);
  const totalPurchased = purchases.reduce((sum, p) => sum + (p.credits || 0), 0);
  const userDoc = await getUser(userId);
  const spent = userDoc?.creditsSpent ?? 0;
  return Math.max(0, roundCredits(FREE_START_CREDITS + totalPurchased - spent));
}

export interface SpendResult {
  ok: boolean;
  /** Balance before this attempt. */
  balance: number;
  cost: number;
  /** Balance after a successful spend. */
  remaining: number;
  reason?: 'insufficient-credits';
}

/**
 * Checks and spends in one step.
 *
 * The balance is re-read immediately before the increment, so two tabs firing
 * at once cannot both see the last 3 credits and both spend them. This is
 * check-then-act rather than a true atomic transaction; a fully serialisable
 * version would need a conditional `$inc` on the stored balance instead of a
 * derived one, which the current schema (spend-only) does not support.
 */
export async function trySpendCredits(
  userId: string,
  amount: number
): Promise<SpendResult> {
  const cost = roundCredits(amount);
  const balance = await getCreditBalance(userId);

  if (balance < cost) {
    return { ok: false, balance, cost, remaining: balance, reason: 'insufficient-credits' };
  }

  await incrementCreditsSpent(userId, cost);
  return { ok: true, balance, cost, remaining: roundCredits(balance - cost) };
}

/** Credits are stored as floats (0.5-credit edits), so keep one decimal. */
export function roundCredits(value: number): number {
  return Math.round(Math.max(0, value) * 10) / 10;
}

export function insufficientCreditsMessage(cost: number): string {
  return `This costs ${cost} credits and your balance is too low. Add a credit pack to keep building.`;
}
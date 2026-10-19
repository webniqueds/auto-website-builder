import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getVerifiedUserId } from './auth.js';
import { getGuestUsage, setGuestUsage } from './db.js';

/**
 * Server-side enforcement of the "try it once" rule.
 *
 * The browser already hides the buttons from signed-out visitors, but a
 * client-side check is a suggestion, not a control: anyone can call the API
 * directly or clear localStorage. This module is the actual limit.
 *
 * How a visitor is identified without an account:
 *   1. A signed, httpOnly cookie (`wb_guest`) is issued on first contact. The
 *      value is HMAC-signed so a guest cannot mint unlimited identities by
 *      editing the cookie.
 *   2. If the cookie is missing or the signature fails, the request is keyed
 *      by its IP address, so clearing cookies does not hand out a fresh
 *      allowance while a request is in flight from the same address.
 *   3. Usage is counted server-side (Mongo when configured, otherwise an
 *      in-process store) so it cannot be reset by clearing browser state.
 *
 * A determined visitor can still clear cookies *and* change IP, which is the
 * limit of anonymous enforcement without accounts. That is precisely why the
 * product's value is placed behind sign-in rather than behind this limit.
 */

const COOKIE_NAME = 'wb_guest';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** Anonymous visitors may generate this many sites, ever. */
export const GUEST_GENERATION_LIMIT = 1;

/**
 * Secret used to sign guest cookies.
 *
 * Falls back to the Clerk secret so a deployment with Clerk configured always
 * has a stable, private value. The literal fallback only exists so local
 * development works without setup, and it is logged loudly.
 */
const SECRET = (() => {
  const explicit = process.env.GUEST_LIMIT_SECRET;
  if (explicit) return explicit;
  if (process.env.CLERK_SECRET_KEY) return process.env.CLERK_SECRET_KEY;
  console.warn(
    '[guestLimit] No GUEST_LIMIT_SECRET or CLERK_SECRET_KEY set. ' +
      'Using a development-only secret; set GUEST_LIMIT_SECRET in production.'
  );
  return 'wb-roots-dev-only-insecure-secret';
})();

function sign(value: string): string {
  return createHmac('sha256', SECRET).update(value).digest('base64url');
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  }
  return out;
}

function clientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (raw) return String(raw).split(',')[0]!.trim();
  const real = req.headers['x-real-ip'];
  return (Array.isArray(real) ? real[0] : real) || 'unknown';
}

/**
 * Resolves the keys this request's usage is accounted against.
 *
 * Two keys are used together and the higher count wins:
 *   - the IP address, and
 *   - the signed guest cookie id.
 *
 * Using only the cookie would let a visitor mint a new one by clearing it;
 * using only the IP would let anyone share a single allowance by moving
 * address. Counting against both means neither trick hands out more work.
 */
export function resolveGuestKeys(req: VercelRequest, res: VercelResponse): string[] {
  const cookies = parseCookies(req.headers.cookie);
  const cookie = cookies[COOKIE_NAME];

  if (cookie) {
    const [id, signature] = cookie.split('.');
    if (id && signature) {
      const expected = sign(id);
      // Constant-time compare so a signature cannot be brute-forced.
      const a = Buffer.from(signature);
      const b = Buffer.from(expected);
      if (a.length === b.length && timingSafeEqual(a, b)) {
        return [`ip:${clientIp(req)}`, id];
      }
    }
    // Present but not ours: someone edited it. Fall through to the IP key.
    console.warn('[guestLimit] Rejected an unsigned/forged guest cookie');
  }

  const id = randomBytes(16).toString('base64url');
  const value = `${id}.${sign(id)}`;
  try {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; HttpOnly; SameSite=Lax`
    );
  } catch {
    // Headers already sent; the IP key still applies.
  }
  // The freshly minted id is not yet associated with this request's usage, so
  // only the IP is counted until the cookie comes back.
  return [`ip:${clientIp(req)}`];
}

// ---------------------------------------------------------------------------
// Usage store
//
// Counters live in the shared db module, which persists them to Mongo when it
// is configured and transparently falls back to an in-process map otherwise.
// ---------------------------------------------------------------------------

interface UsageRecord {
  /** Generations consumed. */
  generations: number;
  updatedAt: number;
}

async function readUsage(key: string): Promise<UsageRecord> {
  const doc = await getGuestUsage(key);
  return { generations: doc?.generations ?? 0, updatedAt: doc?.updatedAt ?? 0 };
}

async function writeUsage(key: string, record: UsageRecord): Promise<void> {
  await setGuestUsage({ _id: key, generations: record.generations, updatedAt: record.updatedAt });
}

export interface Allowance {
  allowed: boolean;
  /** True when the request carried a valid Clerk session. */
  authenticated: boolean;
  used: number;
  limit: number;
  reason?: 'sign-in-required' | 'guest-limit-reached';
}

/**
 * Checks whether this request may perform a gated action, consuming one unit
 * when `consume` is set.
 *
 * Authenticated users are always allowed here; their credit accounting is
 * handled by the existing credit ledger. Anonymous visitors are held to
 * `GUEST_GENERATION_LIMIT`.
 */
export async function checkAllowance(
  req: VercelRequest,
  res: VercelResponse,
  opts: { consume?: boolean; requireAuth?: boolean; limit?: number } = {}
): Promise<Allowance> {
  const limit = opts.limit ?? GUEST_GENERATION_LIMIT;

  const userId = await getVerifiedUserId(req);
  if (userId) {
    return { allowed: true, authenticated: true, used: 0, limit };
  }

  const keys = resolveGuestKeys(req, res);

  // The highest count across this visitor's keys is their real usage.
  let used = 0;
  for (const key of keys) {
    const record = await readUsage(key);
    if (record.generations > used) used = record.generations;
  }

  if (opts.requireAuth) {
    return { allowed: false, authenticated: false, used, limit, reason: 'sign-in-required' };
  }

  if (used >= limit) {
    return { allowed: false, authenticated: false, used, limit, reason: 'guest-limit-reached' };
  }

  if (opts.consume) {
    // Increment every key so the allowance stays spent whichever one is used
    // next.
    for (const key of keys) {
      const record = await readUsage(key);
      await writeUsage(key, {
        generations: Math.max(record.generations, used) + 1,
        updatedAt: Date.now(),
      });
    }
    return { allowed: true, authenticated: false, used: used + 1, limit };
  }

  return { allowed: true, authenticated: false, used, limit };
}

/** Human-readable message for the client. */
export function allowanceMessage(alliance: Allowance): string {
  if (alliance.reason === 'sign-in-required') {
    return 'Please sign in to use this feature. It is free, and it keeps your work saved.';
  }
  return 'You have used your one free site. Sign in to create a free account and build another one.';
}
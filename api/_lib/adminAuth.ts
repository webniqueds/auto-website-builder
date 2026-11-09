import type { VercelRequest } from '@vercel/node';
import { getClerkUserEmail, getVerifiedUserId } from './auth.js';

/**
 * Authorised superadmin e-mails, sourced from the SUPERADMIN_EMAILS env var.
 * Multiple addresses can be comma-separated:
 *   SUPERADMIN_EMAILS=alice@example.com,bob@example.com
 */
const SUPERADMIN_EMAILS: Set<string> = new Set(
  (process.env.SUPERADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

/**
 * Authorised domains that should be treated as admin access.
 * Sourced from ADMIN_DOMAINS env var (comma-separated).
 * Example: ADMIN_DOMAINS=apughati.dev,localhost:5173
 */
const ADMIN_DOMAINS: Set<string> = new Set(
  (process.env.ADMIN_DOMAINS || '')
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean)
);

/**
 * Returns true when the incoming request comes from a verified superadmin.
 *
 * Preferred path: the client sends a Clerk session token (`Authorization:
 * Bearer ...`); we verify it server-side and look up the user's primary e-mail
 * via the Clerk Backend API. A verified user is an admin only if their e-mail
 * is listed in SUPERADMIN_EMAILS — a valid session from someone else is denied.
 *
 * Legacy path: the frontend may send the e-mail in an `x-admin-email` header.
 * That is unverified, so it is only trusted when it matches the configured
 * list, and when no list is configured we only allow non-production (local
 * dev) requests.
 *
 * Domain path: if the request's Origin or Referer header matches a domain in
 * ADMIN_DOMAINS, and SUPERADMIN_EMAILS is configured, allow access. This is
 * useful for development deployments on specific domains.
 */
export async function isAdminRequest(req: VercelRequest): Promise<boolean> {
  // Nothing configured: allow only outside production (local dev mode).
  if (SUPERADMIN_EMAILS.size === 0) return process.env.NODE_ENV !== 'production';

  const verifiedUserId = await getVerifiedUserId(req);
  if (verifiedUserId) {
    const email = await getClerkUserEmail(verifiedUserId);
    return Boolean(email && SUPERADMIN_EMAILS.has(email));
  }

  // Check for admin domain via Origin/Referer headers
  if (ADMIN_DOMAINS.size > 0) {
    const origin = req.headers['origin'] || req.headers['referer'];
    const originStr = Array.isArray(origin) ? origin[0] : origin || '';
    try {
      const url = new URL(originStr);
      const hostname = url.hostname.toLowerCase();
      // Check exact match or subdomain match
      for (const domain of ADMIN_DOMAINS) {
        if (hostname === domain || hostname.endsWith('.' + domain)) {
          return true;
        }
      }
    } catch {
      // Invalid URL, ignore
    }
  }

  // Check for superadmin cookie (set by frontend when on authorized domain)
  const cookies = parseCookies(req.headers.cookie);
  const adminCookie = cookies['wb_admin'];
  if (adminCookie) {
    const [email, signature] = adminCookie.split('.');
    if (email && signature) {
      const expected = signAdminCookie(email);
      const a = Buffer.from(signature);
      const b = Buffer.from(expected);
      if (a.length === b.length && timingSafeEqual(a, b)) {
        return SUPERADMIN_EMAILS.has(email.toLowerCase());
      }
    }
    console.warn('[adminAuth] Rejected an unsigned/forged admin cookie');
  }

  const emailHeader = req.headers['x-admin-email'];
  const email = (Array.isArray(emailHeader) ? emailHeader[0] : emailHeader ?? '')
    .toLowerCase()
    .trim();

  return SUPERADMIN_EMAILS.has(email);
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

const ADMIN_COOKIE_SECRET = (() => {
  const explicit = process.env.ADMIN_COOKIE_SECRET;
  if (explicit) return explicit;
  if (process.env.CLERK_SECRET_KEY) return process.env.CLERK_SECRET_KEY;
  console.warn(
    '[adminAuth] No ADMIN_COOKIE_SECRET or CLERK_SECRET_KEY set. ' +
      'Using a development-only secret; set ADMIN_COOKIE_SECRET in production.'
  );
  return 'wb-admin-dev-only-insecure-secret';
})();

function signAdminCookie(email: string): string {
  const crypto = require('crypto');
  return crypto.createHmac('sha256', ADMIN_COOKIE_SECRET).update(email.toLowerCase()).digest('base64url');
}

function timingSafeEqual(a: Buffer, b: Buffer): boolean {
  const crypto = require('crypto');
  return crypto.timingSafeEqual(a, b);
}

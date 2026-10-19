import { describe, it, expect, vi } from 'vitest';

/**
 * Server-side enforcement of "one free site, then sign in".
 *
 * These exercise the limiter the way an attacker would: repeat calls, forged
 * cookies, cleared cookies. The rule must hold because the count lives
 * server-side, not in the browser.
 */

function makeRes() {
  const headers: Record<string, string> = {};
  return {
    headers,
    setHeader(name: string, value: string) {
      headers[name] = value;
    },
    setHeader_: undefined,
    statusCode: 200,
    json() {
      return this;
    },
    end() {
      return this;
    },
  };
}

function makeReq(opts: { cookie?: string; ip?: string } = {}) {
  return {
    method: 'POST',
    headers: {
      cookie: opts.cookie,
      'x-forwarded-for': opts.ip ?? '203.0.113.9',
    },
    body: {},
  } as never;
}

async function load() {
  vi.resetModules();
  return import('../api/_lib/guestLimit');
}

/** Pulls the guest cookie value the limiter set on the response. */
function cookieFrom(res: ReturnType<typeof makeRes>): string | undefined {
  const raw = res.headers['Set-Cookie'];
  return raw ? raw.split(';')[0] : undefined;
}

describe('anonymous generation limit', () => {
  it('allows exactly one generation for a new visitor', async () => {
    const { checkAllowance, GUEST_GENERATION_LIMIT } = await load();
    expect(GUEST_GENERATION_LIMIT).toBe(1);

    const res = makeRes();
    const first = await checkAllowance(makeReq(), res as never, { consume: true });
    expect(first.allowed).toBe(true);

    const second = await checkAllowance(makeReq({ cookie: cookieFrom(res) }), makeRes() as never, {
      consume: true,
    });
    expect(second.allowed).toBe(false);
    expect(second.reason).toBe('guest-limit-reached');
  });

  it('does not consume the allowance merely by checking', async () => {
    const { checkAllowance } = await load();
    const res = makeRes();
    // Two read-only checks must leave the visitor able to build.
    await checkAllowance(makeReq(), res as never, { consume: false });
    await checkAllowance(makeReq({ cookie: cookieFrom(res) }), makeRes() as never, { consume: false });

    const third = await checkAllowance(makeReq({ cookie: cookieFrom(res) }), makeRes() as never, {
      consume: true,
    });
    expect(third.allowed).toBe(true);
  });

  it('resists clearing the cookie from the same address', async () => {
    // The limiter falls back to an IP key when there is no valid cookie, so
    // deleting the cookie does not hand out a fresh allowance.
    const { checkAllowance } = await load();
    const res = makeRes();
    await checkAllowance(makeReq(), res as never, { consume: true });

    const noCookie = await checkAllowance(makeReq({ cookie: undefined }), makeRes() as never, {
      consume: true,
    });
    expect(noCookie.allowed).toBe(false);
    expect(noCookie.reason).toBe('guest-limit-reached');
  });

  it('rejects a forged guest cookie', async () => {
    const { checkAllowance } = await load();
    const res = makeRes();
    await checkAllowance(makeReq(), res as never, { consume: true });

    // Same id, made-up signature.
    const forged = await checkAllowance(
      makeReq({ cookie: 'wb_guest=fakeid.fakesignature' }),
      makeRes() as never,
      { consume: true }
    );
    // Falls back to the IP key, which is already spent.
    expect(forged.allowed).toBe(false);
  });

  it('rejects a truncated or tampered signature', async () => {
    const { resolveGuestKeys } = await load();
    const res = makeRes();
    const [ipKey] = resolveGuestKeys(makeReq(), res as never);
    expect(ipKey).toMatch(/^ip:/);

    const minted = cookieFrom(res)!;
    const rawId = decodeURIComponent(minted.split('=')[1]!).split('.')[0]!;
    const signature = minted.split('.')[1]!;

    // Flip the last character of the signature.
    const tampered = `${rawId}.${signature.slice(0, -1)}${signature.endsWith('A') ? 'B' : 'A'}`;
    const keys = resolveGuestKeys(
      makeReq({ cookie: `wb_guest=${tampered}` }),
      makeRes() as never
    );

    // A rejected cookie must not be accepted as the original identity.
    expect(keys).not.toContain(rawId);
    // Only the IP key applies, so the request cannot dodge the limit.
    expect(keys).toEqual([`ip:203.0.113.9`]);
  });

  it('gives different addresses independent allowances', async () => {
    const { checkAllowance } = await load();
    const a1 = makeRes();
    expect((await checkAllowance(makeReq({ ip: '198.51.100.1' }), a1 as never, { consume: true })).allowed).toBe(true);

    const b1 = makeRes();
    expect((await checkAllowance(makeReq({ ip: '198.51.100.2' }), b1 as never, { consume: true })).allowed).toBe(true);
  });

  it('issues an httpOnly signed cookie on first contact', async () => {
    const { checkAllowance } = await load();
    const res = makeRes();
    await checkAllowance(makeReq(), res as never, {});
    const raw = res.headers['Set-Cookie'];
    expect(raw).toBeTruthy();
    expect(raw).toContain('HttpOnly');
    expect(raw).toContain('SameSite=Lax');
    expect(raw).toMatch(/wb_guest=[^;]+\.[^;]+/);
  });

  it('always blocks anonymous customization', async () => {
    const { checkAllowance } = await load();
    const res = makeRes();
    const result = await checkAllowance(makeReq(), res as never, { requireAuth: true });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe('sign-in-required');
  });

  it('blocks regeneration for a guest even on their first visit', async () => {
    // Regenerating is customizing, so it must never draw on the free site.
    const { checkAllowance } = await load();
    const res = makeRes();
    const first = await checkAllowance(makeReq(), res as never, { consume: true });
    expect(first.allowed).toBe(true);

    const regen = await checkAllowance(makeReq({ cookie: cookieFrom(res) }), makeRes() as never, {
      requireAuth: true,
    });
    expect(regen.allowed).toBe(false);
    expect(regen.reason).toBe('sign-in-required');
  });

  it('explains itself in the message it returns', async () => {
    const { allowanceMessage } = await load();
    expect(allowanceMessage({ allowed: false, authenticated: false, used: 1, limit: 1, reason: 'guest-limit-reached' }))
      .toMatch(/sign in/i);
    expect(allowanceMessage({ allowed: false, authenticated: false, used: 0, limit: 1, reason: 'sign-in-required' }))
      .toMatch(/sign in/i);
  });
});
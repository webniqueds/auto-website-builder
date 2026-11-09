import type { VercelRequest, VercelResponse } from '@vercel/node';
import { runPipeline } from './_lib/pipeline.js';
import { checkAllowance, allowanceMessage } from './_lib/guestLimit.js';
import { isAdminRequest } from './_lib/adminAuth.js';
import { getVerifiedUserId } from './_lib/auth.js';
import {
  trySpendCredits,
  CREDIT_COST_WEBSITE,
  insufficientCreditsMessage,
} from './_lib/credits.js';

function writeEvent(res: VercelResponse, event: Record<string, unknown>): void {
  try {
    if (!res.writableEnded) res.write(`data: ${JSON.stringify(event)}\n\n`);
  } catch {
    // client disconnected
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  if (req.method !== 'POST') {
    writeEvent(res, { type: 'error', message: 'Method not allowed' });
    return res.end();
  }

  const startedAt = Date.now();
  const emit = (type: string, payload: Record<string, unknown> = {}) => {
    writeEvent(res, { type, ...payload });
  };

  try {
    const { templateId, niche, palette, description, additionalInstructions } = req.body;
    const variation = typeof req.body.variation === 'number' ? Math.floor(req.body.variation) : 0;
    const priority = Boolean(req.body.priority);

    const templateDef = await import('./_lib/templates.js').then(m => m.getApiTemplate(templateId));
    if (!templateDef || !templateDef.metadata || !templateDef.defaultContent) {
      emit('error', { message: 'Template not found' });
      return res.end();
    }

    // Server-side enforcement of the one-free-site rule
    const isRegeneration = variation > 0;
    const isAdmin = await isAdminRequest(req);
    const userId = await getVerifiedUserId(req);

    if (isAdmin) {
      console.log('[pipeline] admin request — skipping allowance and credit checks');
    }

    const allowance = isAdmin
      ? { allowed: true, authenticated: true, used: 0, limit: Number.POSITIVE_INFINITY }
      : await checkAllowance(req, res, {
          consume: false,
          requireAuth: isRegeneration,
        });

    if (!allowance.allowed) {
      const message = allowanceMessage(allowance);
      console.log(`[pipeline] Blocked (${allowance.reason}) guest=${allowance.used}/${allowance.limit}`);
      emit('error', {
        message,
        code: allowance.reason,
        requiresAuth: true,
        action: isRegeneration ? 'customize' : 'create',
      });
      return res.end();
    }

    console.log(`[pipeline] Start: niche="${niche}", template="${templateId}", variation=${variation}`);

    let chargedCredits = false;
    let remainingAfterSpend: number | null = null;

    const result = await runPipeline({
      templateId,
      niche,
      palette: (palette?.theme as Record<string, string>) ?? {},
      description: description || '',
      additionalInstructions: additionalInstructions || '',
      variation,
      priority,
      onProgress: (step, message) => {
        emit('step', { step, message });
      },
    });

    // Charge credits
    if (!isAdmin && userId) {
      const spend = await trySpendCredits(userId, CREDIT_COST_WEBSITE);
      if (!spend.ok) {
        console.warn(`[pipeline] Insufficient credits: ${spend.balance} < ${spend.cost}`);
        emit('error', {
          message: insufficientCreditsMessage(CREDIT_COST_WEBSITE),
          code: 'insufficient-credits',
          requiresPayment: true,
        });
        return res.end();
      }
      console.log(`[pipeline] charged ${spend.cost} credits, ${spend.remaining} remaining`);
      chargedCredits = true;
      remainingAfterSpend = spend.remaining;
    } else if (!isAdmin && !allowance.authenticated && !isRegeneration) {
      await checkAllowance(req, res, { consume: true });
    }

    emit('result', {
      config: result.finalConfig,
      source: result.provider,
      elapsedMs: Date.now() - startedAt,
      creditsCharged: chargedCredits ? CREDIT_COST_WEBSITE : 0,
      creditsRemaining: chargedCredits ? remainingAfterSpend : undefined,
    });
    console.log('[pipeline] Done. Sections:', Object.keys((result.finalConfig.sections as Record<string, unknown>) || {}));
    return res.end();
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('[pipeline] Fatal error:', detail);
    emit('error', {
      message: `Generation failed. ${detail.slice(0, 300)}`,
    });
    return res.end();
  }
}
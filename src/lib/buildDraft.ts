/**
 * Keeps the three-step build answers safe across authentication.
 *
 * A visitor fills in niche, palette and description, clicks Build, and - on
 * their second site - is asked to sign in. If that answers lived only in
 * `location.state` or React state, signing in could drop them and force the
 * visitor to type everything again. The draft is therefore mirrored into
 * sessionStorage, and cleared only once a site has actually been built.
 */

const DRAFT_PREFIX = 'website-builder-draft:';

export interface BuildDraft {
  templateId: string;
  niche: string;
  palette: unknown;
  description: string;
  additionalInstructions: string;
  /** Epoch ms, so an abandoned draft can be discarded. */
  savedAt: number;
}

/** Drafts older than this are treated as abandoned. */
const DRAFT_TTL_MS = 1000 * 60 * 60 * 24;

function key(templateId: string): string {
  return `${DRAFT_PREFIX}${templateId}`;
}

export function saveDraft(draft: Omit<BuildDraft, 'savedAt'>): void {
  try {
    sessionStorage.setItem(
      key(draft.templateId),
      JSON.stringify({ ...draft, savedAt: Date.now() })
    );
  } catch {
    // sessionStorage unavailable (private mode, embedded webview).
  }
}

export function loadDraft(templateId: string): BuildDraft | null {
  try {
    const raw = sessionStorage.getItem(key(templateId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BuildDraft;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt > DRAFT_TTL_MS) {
      clearDraft(templateId);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(templateId: string): void {
  try {
    sessionStorage.removeItem(key(templateId));
  } catch {
    // storage unavailable
  }
}
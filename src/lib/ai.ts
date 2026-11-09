import { GenerateRequest, EditRequest, SiteConfig } from '../types';

export type AgentStatus = 'idle' | 'running' | 'complete' | 'error';

/**
 * Thrown when the API refuses a request because the visitor is anonymous.
 *
 * Carries the server's own message and the action that triggered it, so the
 * UI can open the sign-in dialog with the right explanation instead of showing
 * a dead-end error.
 */
export class AuthRequiredError extends Error {
  readonly action: 'create' | 'customize' | 'download';

  constructor(message: string, action: 'create' | 'customize' | 'download' = 'customize') {
    super(message);
    this.name = 'AuthRequiredError';
    this.action = action;
  }
}

/** True when a failure was the server refusing an anonymous request. */
export function isAuthError(err: unknown): err is AuthRequiredError {
  return err instanceof AuthRequiredError;
}

export interface AgentProgress {
  agent: string;
  status: AgentStatus;
  message: string;
}

async function postJSON<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = `Server error: ${res.status}`;
    try {
      const data = (await res.json()) as {
        error?: string;
        requiresAuth?: boolean;
        action?: 'create' | 'customize' | 'download';
      };
      if (data?.error) message = data.error;
      if (data?.requiresAuth) {
        throw new AuthRequiredError(message, data.action ?? 'customize');
      }
    } catch (err) {
      // Re-thrown AuthRequiredError must not be swallowed by this catch.
      if (err instanceof AuthRequiredError) throw err;
      // ignore parse failure, keep status-based message
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

const PIPELINE_AGENTS = ['enhance', 'analysis', 'content', 'images', 'assembly'];

function emitProgress(
  onProgress: (progress: AgentProgress) => void,
  agent: string,
  status: AgentStatus,
  message: string
) {
  onProgress({ agent, status, message });
}

function mapStepToAgent(step: string | undefined): string {
  switch (step) {
    case 'enhance':
      return 'enhance';
    case 'connect':
    case 'writing':
      return 'content';
    case 'images':
      return 'images';
    case 'assembly':
      return 'assembly';
    default:
      return 'analysis';
  }
}

export async function generateSiteV3(
  request: GenerateRequest,
  onProgress: (progress: AgentProgress) => void
): Promise<SiteConfig> {
  const res = await fetch('/api/generate-site-v3', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    let message = `Server error: ${res.status}`;
    try {
      const data = (await res.json()) as { error?: string; requiresAuth?: boolean; action?: 'create' | 'customize' | 'download' };
      if (data?.error) message = data.error;
      if (data?.requiresAuth) {
        throw new AuthRequiredError(message, data.action ?? 'create');
      }
    } catch (err) {
      if (err instanceof AuthRequiredError) throw err;
    }
    throw new Error(message);
  }

  const markAllComplete = () => {
    for (const agent of PIPELINE_AGENTS) {
      emitProgress(onProgress, agent, 'complete', '');
    }
  };

  // Non-streaming fallback (some environments buffer the whole body):
  if (!res.body) {
    const data = (await res.json()) as SiteConfig | { error?: string; creditsRemaining?: number };
    if ((data as { error?: string }).error) throw new Error((data as { error: string }).error);
    markAllComplete();
    return data as SiteConfig;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let result: SiteConfig | null = null;
  let serverError: string | null = null;
  let authAction: 'create' | 'customize' | 'download' | null = null;
  let creditsRemaining: number | null = null;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const blocks = buffer.split('\n\n');
      buffer = blocks.pop() ?? '';

      for (const block of blocks) {
        for (const line of block.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const raw = trimmed.slice(5).trim();
          if (!raw) continue;

          let event: {
            type?: string;
            step?: string;
            message?: string;
            config?: SiteConfig;
            requiresAuth?: boolean;
            action?: 'create' | 'customize' | 'download';
            creditsRemaining?: number;
          };
          try {
            event = JSON.parse(raw);
          } catch {
            continue;
          }

          if (event.type === 'step' || event.type === 'progress') {
            emitProgress(onProgress, mapStepToAgent(event.step), 'running', event.message || '');
          } else if (event.type === 'result' && event.config) {
            result = event.config;
            if (typeof event.creditsRemaining === 'number') {
              creditsRemaining = event.creditsRemaining;
            }
          } else if (event.type === 'error' && event.message) {
            serverError = event.message;
            if (event.requiresAuth) {
              authAction = event.action ?? 'create';
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (serverError) {
    if (authAction) throw new AuthRequiredError(serverError, authAction);
    throw new Error(serverError);
  }
  if (!result) throw new Error('The server closed the connection before the site was ready. Please try again.');

  markAllComplete();
  return creditsRemaining === null
    ? result
    : ({ ...result, creditsRemaining } as SiteConfig & { creditsRemaining: number });
}

// Backward compatibility - use v3
export async function generateSiteV2(
  request: GenerateRequest,
  onProgress: (progress: AgentProgress) => void
): Promise<SiteConfig> {
  return generateSiteV3(request, onProgress);
}

export async function generateSite(request: GenerateRequest): Promise<SiteConfig> {
  return postJSON<SiteConfig>('/api/generate-site', request);
}

export async function editSite(request: EditRequest): Promise<SiteConfig> {
  return postJSON<SiteConfig>('/api/edit-site', request);
}
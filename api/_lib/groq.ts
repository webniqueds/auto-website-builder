const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

// Groq retires hosted models on a rolling basis, so the default is
// overridable via GROQ_MODEL. Verified live: qwen/qwen3.8-27b.
// Earlier defaults that are now retired and return HTTP 404:
//   'llama-3.1-8b-instant', 'gpt-oss-20b'
export const GROQ_MODEL = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';

export async function callGroq(
  systemPrompt: string,
  userMessage: string,
  options?: { temperature?: number; maxTokens?: number; model?: string; signal?: AbortSignal }
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY || '';
  if (!apiKey) {
    throw new Error('No Groq API key configured');
  }

  const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    signal: options?.signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: options?.model || GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: options?.temperature ?? 0.7,
      max_completion_tokens: options?.maxTokens ?? 4096,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Groq API error ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as {
    choices: { message: { content: string } }[];
  };
  return data.choices[0].message.content;
}

function repairJson(s: string): string {
  let open = 0;
  for (const ch of s) {
    if (ch === '{' || ch === '[') open++;
    if (ch === '}' || ch === ']') open--;
  }
  while (open > 0) {
    const last = s[s.length - 1];
    if (last === ',') {
      s = s.slice(0, -1);
    } else {
      s += last === '{' ? '}' : ']';
    }
    open--;
  }
  return s;
}

/**
 * Returns the first balanced `{...}` span, ignoring braces inside strings.
 * Scanning for a balanced pair rather than slicing to the last brace means a
 * truncated tail can never break an object that was already written.
 */
function firstBalancedObject(text: string): string {
  const start = text.indexOf('{');
  if (start === -1) return text;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      if (inString) escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  // Unbalanced: fall back to the tail, which closeDanglingJson can repair.
  return text.slice(start);
}

export function parseJsonResponse(text: string): Record<string, unknown> {
  let cleaned = text.trim();

  // Strip thinking tags (handle any Unicode variation or prefix)
  const thinkMatch = cleaned.match(/<thinking[\s>][\s\S]*?<\/thinking\s*>/i);
  if (thinkMatch) {
    cleaned = cleaned.slice(thinkMatch.index! + thinkMatch[0].length).trim();
  }

  // Strip markdown fences
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }

  // Parse as-is first: slicing to the last brace breaks a response whose tail
  // was truncated after an already-complete object.
  const attempts = (): string[] => [cleaned, firstBalancedObject(cleaned)];

  for (const candidate of attempts()) {
    try {
      return JSON.parse(candidate);
    } catch {
      /* try the next shape */
    }
  }

  const balanced = firstBalancedObject(cleaned);
  for (const candidate of attempts()) {
    try {
      return JSON.parse(repairJson(candidate));
    } catch {
      /* try the next shape */
    }
  }

  // `repairJson` counts braces without regard for strings, so running it first
  // can append a closing brace *inside* a truncated string. The string-aware
  // repair goes first; repairJson is only the fallback for weirder shapes.
  for (const candidate of [closeDanglingJson(balanced), repairJson(balanced)]) {
    try {
      return JSON.parse(candidate);
    } catch {
      /* try the next repair */
    }
  }
  // Nothing recoverable: hand back an empty object so the caller falls back
  // to the seeded baseline rather than crashing the build.
  return {};
}

/**
 * Closes an object that was truncated mid-write.
 *
 * Walks the text tracking string and nesting state, then appends whatever
 * closers are outstanding. Only complete `"key": value` pairs survive, which
 * is exactly what a partial edit needs - anything unwritten simply keeps its
 * baseline value.
 */
function closeDanglingJson(text: string): string {
  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      if (inString) escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') stack.push('}');
    else if (ch === '[') stack.push(']');
    else if (ch === '}' || ch === ']') stack.pop();
  }

  // A dangling string cannot be recovered, so drop it back to the last quote.
  let body = text;
  if (inString) {
    body = body.slice(0, body.lastIndexOf('"'));
  }
  // Drop half-written entries left by the cut-off. Only trailing commas and a
  // colon-terminated fragment are removed; anything else is a complete value
  // and is worth keeping.
  body = body.replace(/,\s*$/, '');
  body = body.replace(/:[^,:{}[\]"]*$/, '');

  return body + stack.reverse().join('');
}
/**
 * Prompt Enhancement Agent
 * 
 * Takes a raw user prompt and enhances it into a comprehensive brief
 * that produces better results from the downstream generation pipeline.
 * 
 * Runs BEFORE the Parser, so the enhanced prompt feeds into the full pipeline.
 * Uses a fast, lightweight approach with a strict timeout.
 */

import { callGroq } from './groq.js';

const ENHANCE_SYSTEM_PROMPT = `You are an expert website strategist. Expand this brief prompt into a rich website brief.

Return ONLY this structured format:

HEADLINE: [Compelling hero headline]
SUBHEADLINE: [Supporting subheadline]
BRAND NAME: [Suggested name if not given]
VALUE PROPOSITION: [One sentence: what makes this special]
TARGET AUDIENCE: [Who this is for]
KEY SECTIONS: [Comma-separated list of needed sections]
TONE: [Professional, friendly, bold, minimal, warm, authoritative, playful]
CTA PRIMARY: [Primary button text]
CTA SECONDARY: [Secondary button text]
FEATURES:
- [Title]: [Description]
- [Title]: [Description]
- [Title]: [Description]
TESTIMONIALS:
- "[Quote]" — [Author, Role]
- "[Quote]" — [Author, Role]
CONTACT:
- Address: [if applicable]
- Phone: [if applicable]
- Email: [if applicable]`;

interface EnhancementResult {
  enhancedPrompt: string;
  extractedFields: {
    headline?: string;
    subheadline?: string;
    brandName?: string;
    valueProposition?: string;
    targetAudience?: string;
    keySections?: string[];
    tone?: string;
    ctaPrimary?: string;
    ctaSecondary?: string;
    features?: Array<{ title: string; description: string }>;
    testimonials?: Array<{ quote: string; author: string }>;
    contact?: { address?: string; phone?: string; email?: string };
  };
}

const ENHANCEMENT_TIMEOUT_MS = 8000;

export async function enhancePrompt(
  userPrompt: string,
  niche: string,
  additionalInstructions: string = ''
): Promise<EnhancementResult> {
  if (!userPrompt || userPrompt.trim().length < 10) {
    return { enhancedPrompt: userPrompt, extractedFields: {} };
  }

  const userMessage = `NICHE: ${niche}
USER PROMPT: ${userPrompt}
EXTRA: ${additionalInstructions || 'none'}

Create a comprehensive brief.`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ENHANCEMENT_TIMEOUT_MS);

  try {
    console.log('[prompt-enhancer] Starting enhancement...');
    const content = await callGroq(ENHANCE_SYSTEM_PROMPT, userMessage, {
      temperature: 0.7,
      maxTokens: 800,
      signal: controller.signal,
    });
    console.log('[prompt-enhancer] Enhancement complete, length:', content.length);
    
    clearTimeout(timeout);
    return parseEnhancementResponse(content);
  } catch (error) {
    clearTimeout(timeout);
    console.warn('[prompt-enhancer] Enhancement failed/timeout, using original:', (error as Error).message);
    return {
      enhancedPrompt: userPrompt,
      extractedFields: {},
    };
  }
}

function parseEnhancementResponse(content: string): EnhancementResult {
  const result: EnhancementResult = {
    enhancedPrompt: content,
    extractedFields: {},
  };

  const fieldMap: Record<string, string> = {};
  const lines = content.split('\n');
  let currentField = '';
  let currentValue = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const headerMatch = trimmed.match(/^([A-Z ]+):\s*(.*)$/);
    if (headerMatch) {
      if (currentField && currentValue) {
        fieldMap[currentField] = currentValue.trim();
      }
      currentField = headerMatch[1].trim().toUpperCase();
      currentValue = headerMatch[2].trim();
    } else if (currentField && trimmed.startsWith('- ')) {
      currentValue += '\n' + trimmed;
    } else if (currentField) {
      currentValue += '\n' + trimmed;
    }
  }
  if (currentField && currentValue) {
    fieldMap[currentField] = currentValue.trim();
  }

  // Extract structured fields
  if (fieldMap.HEADLINE) result.extractedFields.headline = fieldMap.HEADLINE;
  if (fieldMap.SUBHEADLINE) result.extractedFields.subheadline = fieldMap.SUBHEADLINE;
  if (fieldMap['BRAND NAME']) result.extractedFields.brandName = fieldMap['BRAND NAME'];
  if (fieldMap['VALUE PROPOSITION']) result.extractedFields.valueProposition = fieldMap['VALUE PROPOSITION'];
  if (fieldMap['TARGET AUDIENCE']) result.extractedFields.targetAudience = fieldMap['TARGET AUDIENCE'];
  if (fieldMap.TONE) result.extractedFields.tone = fieldMap.TONE;
  if (fieldMap['CTA PRIMARY']) result.extractedFields.ctaPrimary = fieldMap['CTA PRIMARY'];
  if (fieldMap['CTA SECONDARY']) result.extractedFields.ctaSecondary = fieldMap['CTA SECONDARY'];

  // Parse features
  if (fieldMap.FEATURES) {
    const features: Array<{ title: string; description: string }> = [];
    for (const line of fieldMap.FEATURES.split('\n')) {
      const match = line.match(/[-*]\s*([^:]+):\s*(.+)/);
      if (match) features.push({ title: match[1].trim(), description: match[2].trim() });
    }
    if (features.length) result.extractedFields.features = features;
  }

  // Parse testimonials
  if (fieldMap.TESTIMONIALS) {
    const testimonials: Array<{ quote: string; author: string }> = [];
    for (const line of fieldMap.TESTIMONIALS.split('\n')) {
      const match = line.match(/[-*]\s*"([^"]+)"\s*[—-]\s*(.+)/);
      if (match) testimonials.push({ quote: match[1].trim(), author: match[2].trim() });
    }
    if (testimonials.length) result.extractedFields.testimonials = testimonials;
  }

  // Parse contact
  if (fieldMap.CONTACT) {
    const contact: { address?: string; phone?: string; email?: string } = {};
    for (const line of fieldMap.CONTACT.split('\n')) {
      const lower = line.toLowerCase();
      if (lower.includes('address')) contact.address = line.split(':')[1]?.trim();
      if (lower.includes('phone')) contact.phone = line.split(':')[1]?.trim();
      if (lower.includes('email')) contact.email = line.split(':')[1]?.trim();
    }
    if (contact.address || contact.phone || contact.email) {
      result.extractedFields.contact = contact;
    }
  }

  // Parse key sections
  if (fieldMap['KEY SECTIONS']) {
    result.extractedFields.keySections = fieldMap['KEY SECTIONS']
      .split(/[,;\n]/)
      .map(s => s.trim())
      .filter(Boolean);
  }

  return result;
}
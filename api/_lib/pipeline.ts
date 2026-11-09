/**
 * Agent Pipeline Coordinator
 * 
 * Orchestrates the multi-agent pipeline with skills/tools.
 * Each agent has a specific role and can invoke skills.
 */

import { callContentAI } from './llm.js';
import {
  buildStructuredBrief,
  StructuredBrief,
  SectionRequirement,
  ImageRequirement,
  ExplicitContentRequest,
  ExplicitImageRequest,
  searchImages,
  generateContent,
  generatePalette,
} from './agentSkills.js';
import { getApiTemplate } from './templates.js';
import { buildCuratedImages } from './images.js';
import { searchLivePhotos } from './photoSearch.js';
import { runPlacer } from './agents.js';
import type { SiteBrief } from './intake.js';

// ============================================================
// Agent 0: Brief Architect
// ============================================================

export interface BriefArchitectInput {
  templateId: string;
  niche: string;
  description: string;
  additionalInstructions: string;
  palette?: Record<string, string>;
  variation?: number;
}

export interface BriefArchitectOutput {
  brief: StructuredBrief;
  templateDefault: Record<string, unknown>;
  sectionIds: string[];
}

/**
 * AGENT 0: BRIEF ARCHITECT
 * 
 * Takes raw user inputs and builds a comprehensive structured brief
 * that guides all downstream agents. This replaces the old parser
 * with a more intelligent, skill-enhanced approach.
 */
export async function runBriefArchitect(input: BriefArchitectInput): Promise<BriefArchitectOutput> {
  const { templateId, niche, description, additionalInstructions, palette, variation = 0 } = input;
  
  // Get template
  const templateDef = getApiTemplate(templateId);
  if (!templateDef) throw new Error(`Template not found: ${templateId}`);
  
  const templateDefault = templateDef.defaultContent as Record<string, unknown>;
  const sectionIds = templateDef.metadata.sections;
  
  // Build structured brief using skills
  const brief = await buildStructuredBrief({
    templateId,
    niche,
    description,
    additionalInstructions,
    palette,
  });
  
  // Apply variation to brief for regenerations
  if (variation > 0) {
    applyVariation(brief, variation);
  }
  
  console.log('[pipeline] Brief Architect complete:', {
    brandName: brief.brandName,
    sections: brief.sections.length,
    images: brief.images.length,
    explicitContent: brief.explicitContent.length,
    explicitImages: brief.explicitImages.length,
  });
  
  return { brief, templateDefault, sectionIds };
}

function applyVariation(brief: StructuredBrief, variation: number): void {
  const variations = [
    '',
    'Focus on craft and artisanal quality',
    'Bold, energetic voice with strong claims',
    'Warm, community-first approach',
    'Minimal, premium, editorial tone',
    'Modern, tech-forward, innovative',
    'Playful, friendly, approachable',
  ];
  
  const direction = variations[variation % variations.length];
  if (direction) {
    brief.additionalInstructions += `\n\nVARIATION DIRECTION: ${direction}`;
  }
}

// ============================================================
// Agent 1: Content Strategist
// ============================================================

export interface ContentStrategistInput {
  brief: StructuredBrief;
  templateDefault: Record<string, unknown>;
  sectionIds: string[];
  priority?: boolean;
}

export interface ContentStrategistOutput {
  sections: Record<string, unknown>;
  site: Record<string, unknown>;
  provider: string;
}

/**
 * AGENT 1: CONTENT STRATEGIST
 * 
 * Generates all text content for the site using the structured brief.
 * Uses AI with the brief as context, and can invoke content generation skills.
 */
export async function runContentStrategist(input: ContentStrategistInput): Promise<ContentStrategistOutput> {
  const { brief, templateDefault, sectionIds, priority = false } = input;
  
  // Build the system prompt from the brief
  const systemPrompt = buildContentSystemPrompt(brief);
  
  // Build user message with all context
  const userMessage = buildContentUserMessage(brief, templateDefault, sectionIds);
  
  console.log('[pipeline] Content Strategist starting...', {
    niche: brief.niche,
    brandName: brief.brandName,
    sections: sectionIds.length,
  });
  
  // Call AI with brief context
  const { content, source } = await callContentAI(systemPrompt, userMessage, {
    temperature: 0.8,
    maxTokens: 2000,
    priority,
  });
  
  // Parse AI response
  const parsed = parseContentResponse(content, sectionIds, brief);
  
  console.log('[pipeline] Content Strategist complete:', { provider: source, sections: Object.keys(parsed.sections).length });
  
  return { ...parsed, provider: source };
}

function buildContentSystemPrompt(brief: StructuredBrief): string {
  return `You are an expert website copywriter and content strategist.

BRAND IDENTITY:
- Brand: ${brief.brandName}
- Niche: ${brief.niche}
- Tagline: ${brief.tagline}
- Value Proposition: ${brief.valueProposition}
- Target Audience: ${brief.targetAudience}
- Tone: ${brief.tone}

VISUAL IDENTITY:
- Background: ${brief.palette.background}
- Foreground: ${brief.palette.foreground}
- Accent: ${brief.palette.accent}
- Muted: ${brief.palette.muted}

SECTIONS TO CREATE:
${brief.sections.map(s => `- ${s.name} (${s.id}): ${s.contentGuidance}`).join('\n')}

EXPLICIT USER REQUESTS (MUST FOLLOW):
${brief.explicitContent.map(e => `- [${e.section}] ${e.field}: ${e.instruction}`).join('\n') || 'None'}

RULES:
1. Return ONLY a JSON object with two keys: "sections" and "site"
2. "sections" maps section IDs to their content objects
3. "site" contains top-level fields: brandName, tagline, description, ctaPrimary, ctaSecondary
4. Match the template's exact field structure
5. Use explicit user requests verbatim - never paraphrase
6. Be concise but compelling
7. Output valid JSON only, no markdown, no explanation`;
}

function buildContentUserMessage(brief: StructuredBrief, templateDefault: Record<string, unknown>, sectionIds: string[]): string {
  // Show the baseline structure for each section
  const templateSections = (templateDefault.sections as Record<string, unknown>) || {};
  const baselineInfo = sectionIds.map(id => {
    const section = templateSections[id];
    return `SECTION ${id}:\n${JSON.stringify(section, null, 2)}`;
  }).join('\n\n');
  
  return `TEMPLATE BASELINE (reference for structure only):
${baselineInfo}

CREATE CONTENT FOR ALL SECTIONS.
Return: { "sections": { ... }, "site": { brandName, tagline, description, ctaPrimary, ctaSecondary } }`;
}

function parseContentResponse(content: string, sectionIds: string[], brief: StructuredBrief): ContentStrategistOutput {
  try {
    const parsed = JSON.parse(content);
    return {
      sections: parsed.sections || {},
      site: parsed.site || {},
      provider: 'ai',
    };
  } catch {
    // Fallback: generate from brief using skills
    console.warn('[pipeline] Content parsing failed, using skill fallback');
    return generateFallbackContent(brief, sectionIds);
  }
}

async function generateFallbackContent(brief: StructuredBrief, sectionIds: string[]): Promise<ContentStrategistOutput> {
  const sections: Record<string, unknown> = {};
  const site = {
    brandName: brief.brandName,
    tagline: brief.tagline,
    description: brief.valueProposition,
    ctaPrimary: 'Get Started',
    ctaSecondary: 'Learn More',
  };
  
  for (const sectionId of sectionIds) {
    const req = brief.sections.find(s => s.id === sectionId);
    if (req) {
      const result = await generateContent({
        section: sectionId,
        template: '', // would pass template
        niche: brief.niche,
        brandName: brief.brandName,
        tone: brief.tone,
        keyPoints: [brief.valueProposition, ...brief.explicitContent.map(e => e.instruction)],
        length: 'medium',
      });
      if (result.success) {
        sections[sectionId] = result.data;
      }
    }
  }
  
  return { sections, site, provider: 'fallback' };
}

// ============================================================
// Agent 2: Visual Director
// ============================================================

export interface VisualDirectorInput {
  brief: StructuredBrief;
  sectionIds: string[];
  variation?: number;
}

export interface VisualDirectorOutput {
  imageMap: Record<string, string>;
  palette: { background: string; foreground: string; accent: string; muted: string };
}

/**
 * AGENT 2: VISUAL DIRECTOR
 * 
 * Handles all visual aspects: images and color palette.
 * Uses image search skills and palette generation skills.
 */
export async function runVisualDirector(input: VisualDirectorInput): Promise<VisualDirectorOutput> {
  const { brief, sectionIds, variation = 0 } = input;
  
  console.log('[pipeline] Visual Director starting...', {
    imagesNeeded: brief.images.length,
    explicitImages: brief.explicitImages.length,
  });
  
  // Get curated images as base
  const curatedImages = buildCuratedImages(brief.niche, sectionIds, variation);
  
  // Search for live photos for high-priority images
  const liveImages: Record<string, string> = {};
  
  // Search for explicit image requests first (highest priority)
  for (const explicitImg of brief.explicitImages) {
    const result = await searchImages({
      query: explicitImg.suggestedQuery,
      role: 'scene',
      count: 2,
      orientation: 'landscape',
    });
    if (result.success && result.data && result.data.length > 0) {
      const key = `explicit-${explicitImg.section}-0`;
      liveImages[key] = result.data[0];
      console.log('[pipeline] Found explicit image:', key, explicitImg.suggestedQuery);
    }
  }
  
  // Search for standard high-priority images
  const highPriorityImages = brief.images
    .filter(img => img.priority >= 8)
    .slice(0, 5); // Limit concurrent searches
  
  for (const img of highPriorityImages) {
    const result = await searchImages({
      query: img.query,
      role: img.role,
      count: 2,
      orientation: img.orientation,
      style: img.styleNotes,
    });
    if (result.success && result.data && result.data.length > 0) {
      liveImages[img.key] = result.data[0];
      console.log('[pipeline] Found live image:', img.key, img.query);
    }
  }
  
  // Merge curated + live images
  const imageMap = { ...curatedImages, ...liveImages };
  
  // Use brief's palette (already generated by Brief Architect)
  const palette = {
    background: brief.palette.background,
    foreground: brief.palette.foreground,
    accent: brief.palette.accent,
    muted: brief.palette.muted,
  };
  
  console.log('[pipeline] Visual Director complete:', {
    totalImages: Object.keys(imageMap).length,
    liveImages: Object.keys(liveImages).length,
  });
  
  return { imageMap, palette };
}

// ============================================================
// Agent 3: Assembly Engineer
// ============================================================

export interface AssemblyEngineerInput {
  brief: StructuredBrief;
  templateDefault: Record<string, unknown>;
  sectionIds: string[];
  contentSections: Record<string, unknown>;
  contentSite: Record<string, unknown>;
  imageMap: Record<string, string>;
  palette: { background: string; foreground: string; accent: string; muted: string };
  theme?: Record<string, string>;
}

export interface AssemblyEngineerOutput {
  finalConfig: Record<string, unknown>;
}

/**
 * AGENT 3: ASSEMBLY ENGINEER
 * 
 * Assembles the final site configuration by merging content,
 * images, and applying explicit user requests.
 */
export function runAssemblyEngineer(input: AssemblyEngineerInput): AssemblyEngineerOutput {
  const { brief, templateDefault, sectionIds, contentSections, contentSite, imageMap, palette, theme } = input;
  
  console.log('[pipeline] Assembly Engineer starting...');
  
  // Use the existing placer for robust merging
  const finalConfig = runPlacer({
    templateDefault,
    sectionIds,
    sections: contentSections,
    site: contentSite,
    imageMap,
    theme: { ...palette, ...theme },
    niche: brief.niche,
    description: brief.originalPrompt,
  });
  
  // Apply explicit content requests (override AI content)
  applyExplicitContent(finalConfig, brief.explicitContent);
  
  // Apply explicit image requests (override AI images)
  applyExplicitImages(finalConfig, brief.explicitImages, imageMap);
  
  console.log('[pipeline] Assembly Engineer complete:', {
    sections: Object.keys(finalConfig.sections || {}).length,
  });
  
  return { finalConfig };
}

function applyExplicitContent(config: Record<string, unknown>, explicitContent: ExplicitContentRequest[]): void {
  for (const req of explicitContent) {
    const sections = config.sections as Record<string, unknown>;
    if (!sections || !sections[req.section]) continue;
    
    const section = sections[req.section] as Record<string, unknown>;
    if (req.field && section[req.field] !== undefined) {
      // Extract value from instruction
      const value = req.instruction.replace('Set content: ', '').trim();
      section[req.field] = value;
      console.log('[pipeline] Applied explicit content:', req.section, req.field, value);
    }
  }
}

function applyExplicitImages(config: Record<string, unknown>, explicitImages: ExplicitImageRequest[], imageMap: Record<string, string>): void {
  for (const req of explicitImages) {
    const sections = config.sections as Record<string, unknown>;
    if (!sections || !sections[req.section]) continue;
    
    const section = sections[req.section] as Record<string, unknown>;
    // Find matching image in map
    const matchingKey = Object.keys(imageMap).find(k => 
      k.includes(req.section) || req.description.toLowerCase().includes(k.toLowerCase())
    );
    
    if (matchingKey) {
      const imageUrl = imageMap[matchingKey];
      // Apply to all image fields in section
      for (const key of ['image', 'src', 'url', 'photo', 'backgroundImage']) {
        if (section[key] !== undefined) {
          section[key] = imageUrl;
        }
      }
      console.log('[pipeline] Applied explicit image:', req.section, matchingKey);
    }
  }
}

// ============================================================
// Pipeline Orchestrator
// ============================================================

export interface PipelineInput {
  templateId: string;
  niche: string;
  palette: Record<string, string>;
  description: string;
  additionalInstructions: string;
  variation?: number;
  priority?: boolean;
  onProgress?: (step: string, message: string) => void;
}

export interface PipelineOutput {
  finalConfig: Record<string, unknown>;
  brief: StructuredBrief;
  provider: string;
  creditsCharged: number;
}

export async function runPipeline(input: PipelineInput): Promise<PipelineOutput> {
  const { templateId, niche, palette, description, additionalInstructions, variation = 0, priority = false, onProgress } = input;
  
  const emit = (step: string, message: string) => {
    console.log(`[pipeline:${step}] ${message}`);
    onProgress?.(step, message);
  };
  
  try {
    // AGENT 0: Brief Architect
    emit('enhance', 'Analyzing your requirements and building strategy...');
    const { brief, templateDefault, sectionIds } = await runBriefArchitect({
      templateId,
      niche,
      description,
      additionalInstructions,
      palette,
      variation,
    });
    
    // AGENT 1: Content Strategist
    emit('content', 'Generating website content with AI...');
    const { sections: contentSections, site: contentSite, provider } = await runContentStrategist({
      brief,
      templateDefault,
      sectionIds,
      priority,
    });
    
    // AGENT 2: Visual Director
    emit('images', 'Curating and fetching images...');
    const { imageMap, palette: finalPalette } = await runVisualDirector({
      brief,
      sectionIds,
      variation,
    });
    
    // AGENT 3: Assembly Engineer
    emit('assembly', 'Assembling your complete website...');
    const { finalConfig } = runAssemblyEngineer({
      brief,
      templateDefault,
      sectionIds,
      contentSections,
      contentSite,
      imageMap,
      palette: finalPalette,
      theme: palette,
    });
    
    emit('complete', 'Website ready!');
    
    return {
      finalConfig,
      brief,
      provider,
      creditsCharged: 3,
    };
  } catch (error) {
    console.error('[pipeline] Fatal error:', error);
    throw error;
  }
}
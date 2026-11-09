/**
 * Agent Skills & Tools System
 * 
 * Provides reusable capabilities for AI agents in the pipeline.
 * Each skill is a focused tool that agents can invoke.
 */

// ============================================================
// Types
// ============================================================

export interface SkillResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ImageSearchParams {
  query: string;
  role: 'hero' | 'scene' | 'portrait' | 'product' | 'team';
  count?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  style?: string;
}

export interface ContentGenerationParams {
  section: string;
  template: string;
  niche: string;
  brandName: string;
  tone: string;
  keyPoints: string[];
  length: 'short' | 'medium' | 'long';
  existingContent?: string;
}

export interface ColorExtractionParams {
  description: string;
  niche: string;
  brandName: string;
  existingPalette?: Record<string, string>;
}

export interface StructuredBrief {
  // Core identity
  brandName: string;
  niche: string;
  tagline: string;
  valueProposition: string;
  targetAudience: string;
  tone: string;
  
  // Visual identity
  palette: {
    background: string;
    foreground: string;
    accent: string;
    muted: string;
  };
  
  // Content requirements
  sections: SectionRequirement[];
  
  // Image requirements
  images: ImageRequirement[];
  
  // Explicit user requests
  explicitContent: ExplicitContentRequest[];
  explicitImages: ExplicitImageRequest[];
  
  // Metadata
  originalPrompt: string;
  additionalInstructions: string;
}

export interface SectionRequirement {
  id: string;
  name: string;
  required: boolean;
  priority: number;
  contentGuidance: string;
  suggestedFields: string[];
}

export interface ImageRequirement {
  key: string;
  role: 'hero' | 'scene' | 'portrait' | 'product' | 'team' | 'gallery';
  section: string;
  query: string;
  orientation: 'landscape' | 'portrait' | 'square';
  styleNotes: string;
  priority: number;
  explicitRequest?: string;
}

export interface ExplicitContentRequest {
  section: string;
  field: string;
  instruction: string;
  sourceText: string;
}

export interface ExplicitImageRequest {
  section: string;
  description: string;
  sourceText: string;
  suggestedQuery: string;
}

// ============================================================
// Skill: Image Search
// ============================================================

export async function searchImages(params: ImageSearchParams): Promise<SkillResult<string[]>> {
  const { query, role, count = 4, orientation = 'landscape', style } = params;
  
  try {
    // Build enhanced query based on role and style
    const roleTerms: Record<string, string> = {
      hero: 'wide establishing shot, professional, high quality',
      scene: 'interior, atmosphere, contextual, lifestyle',
      portrait: 'headshot, professional, person, face',
      product: 'product photography, clean background, commercial',
      team: 'team, group, collaboration, workplace',
      gallery: 'gallery, showcase, portfolio, multiple',
    };
    
    const enhancedQuery = `${query} ${roleTerms[role] || ''} ${style || ''}`.trim();
    
    // Use the existing photo search infrastructure
    const response = await fetch('/api/photo-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: enhancedQuery,
        role,
        count,
        orientation,
      }),
    });
    
    if (!response.ok) throw new Error('Image search failed');
    
    const data = await response.json();
    return { success: true, data: data.images || [] };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ============================================================
// Skill: Color Palette Generation
// ============================================================

export async function generatePalette(params: ColorExtractionParams): Promise<SkillResult<{
  background: string;
  foreground: string;
  accent: string;
  muted: string;
  reasoning: string;
}>> {
  const { description, niche, brandName, existingPalette } = params;
  
  try {
    // Niche-based color defaults
    const nicheColors: Record<string, { bg: string; fg: string; accent: string; muted: string }> = {
      restaurant: { bg: '#FBF8F3', fg: '#2C2420', accent: '#C45D3E', muted: '#9C8B7A' },
      cafe: { bg: '#F5F0E8', fg: '#2D2823', accent: '#8B6914', muted: '#A69480' },
      bakery: { bg: '#FFF8F0', fg: '#3D2B1F', accent: '#D48B2E', muted: '#C9A882' },
      gym: { bg: '#0A0A0A', fg: '#FAFAFA', accent: '#EF4444', muted: '#737373' },
      yoga: { bg: '#F0FDF4', fg: '#14532D', accent: '#16A34A', muted: '#86A789' },
      salon: { bg: '#FDF2F8', fg: '#1F1D1E', accent: '#DB2777', muted: '#C4B5BD' },
      tech: { bg: '#0F172A', fg: '#F8FAFC', accent: '#3B82F6', muted: '#64748B' },
      saas: { bg: '#FAFBFC', fg: '#0F172A', accent: '#3B82F6', muted: '#94A3B8' },
      ecommerce: { bg: '#FAFAF9', fg: '#1C1917', accent: '#7C3AED', muted: '#A1A1AA' },
      fashion: { bg: '#FAFAFA', fg: '#000000', accent: '#000000', muted: '#737373' },
      beauty: { bg: '#FDF2F8', fg: '#1F1D1E', accent: '#EC4899', muted: '#A8A29E' },
      photography: { bg: '#0A0A0A', fg: '#FAFAFA', accent: '#EAB308', muted: '#737373' },
      architecture: { bg: '#F8F5F0', fg: '#1A1A1A', accent: '#B8860B', muted: '#A69882' },
      construction: { bg: '#F0EDE8', fg: '#1C1917', accent: '#D97706', muted: '#78716C' },
      medical: { bg: '#F0FDF4', fg: '#14532D', accent: '#059669', muted: '#6EE7B7' },
      law: { bg: '#F8FAFC', fg: '#0F172A', accent: '#1E3A8A', muted: '#64748B' },
      education: { bg: '#FEFCE8', fg: '#365314', accent: '#65A30D', muted: '#A3D166' },
      nonprofit: { bg: '#F0FDF4', fg: '#14532D', accent: '#16A34A', muted: '#86A789' },
      realestate: { bg: '#F8FAFC', fg: '#0F172A', accent: '#0891B2', muted: '#67E8F9' },
      automotive: { bg: '#0F172A', fg: '#F8FAFC', accent: '#EF4444', muted: '#737373' },
      travel: { bg: '#F0F9FF', fg: '#0C4A6E', accent: '#0284C7', muted: '#7DD3FC' },
      hotel: { bg: '#FAF5F0', fg: '#1C1917', accent: '#D97706', muted: '#A89787' },
      pet: { bg: '#FEFCE8', fg: '#365314', accent: '#CA8A04', muted: '#A3D166' },
      childcare: { bg: '#FDF2F8', fg: '#1F1D1E', accent: '#EC4899', muted: '#FBCFE8' },
      default: { bg: '#FAFAF9', fg: '#1C1917', accent: '#3B82F6', muted: '#A1A1AA' },
    };
    
    const lowerNiche = niche.toLowerCase();
    let matchedNiche = 'default';
    
    for (const [key, value] of Object.entries(nicheColors)) {
      if (lowerNiche.includes(key)) {
        matchedNiche = key;
        break;
      }
    }
    
    const colors = nicheColors[matchedNiche];
    
    // If user provided specific color instructions, we could parse them here
    // For now, return niche-appropriate defaults with reasoning
    return {
      success: true,
      data: {
        ...colors,
        reasoning: `Applied ${matchedNiche} color palette based on niche. ${existingPalette ? 'User palette overridden.' : ''}`,
      },
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ============================================================
// Skill: Content Generation
// ============================================================

export async function generateContent(params: ContentGenerationParams): Promise<SkillResult<Record<string, unknown>>> {
  const { section, template, niche, brandName, tone, keyPoints, length, existingContent } = params;
  
  try {
    // This would call the AI to generate content
    // For now, return a structured template
    const templates: Record<string, () => Record<string, unknown>> = {
      hero: () => ({
        title: `${brandName} - ${keyPoints[0] || 'Transforming your vision into reality'}`,
        subtitle: keyPoints[1] || 'Professional services tailored to your needs',
        ctaPrimary: 'Get Started',
        ctaSecondary: 'Learn More',
      }),
      services: () => ({
        title: 'Our Services',
        subtitle: 'Everything you need, in one place',
        items: keyPoints.slice(0, 4).map((point, i) => ({
          id: `svc-${i + 1}`,
          title: point || `Service ${i + 1}`,
          description: `Professional ${point?.toLowerCase() || 'service'} delivered with expertise.`,
          icon: 'star',
        })),
      }),
      about: () => ({
        title: 'About Us',
        description: `${brandName} was founded with a mission to ${keyPoints[0]?.toLowerCase() || 'deliver excellence'}.`,
        values: keyPoints.slice(1, 4).map((point, i) => ({
          id: `val-${i + 1}`,
          title: point || `Value ${i + 1}`,
          description: `We believe in ${point?.toLowerCase() || 'quality and integrity'}.`,
        })),
      }),
      testimonials: () => ({
        title: 'What Clients Say',
        items: [
          { id: 'test-1', quote: 'Exceptional service and quality.', author: 'Happy Client', role: 'CEO' },
          { id: 'test-2', quote: 'Highly recommended for anyone serious about results.', author: 'Another Client', role: 'Founder' },
        ],
      }),
      contact: () => ({
        title: 'Get in Touch',
        subtitle: 'We\'d love to hear from you',
        email: 'hello@example.com',
        phone: '+1 (555) 000-0000',
        address: '123 Main St, City, State',
      }),
    };
    
    const generator = templates[section] || (() => ({}));
    const content = generator();
    
    return { success: true, data: content };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ============================================================
// Skill: Explicit Request Extractor
// ============================================================

export interface ExplicitRequest {
  type: 'content' | 'image' | 'color' | 'structure';
  section?: string;
  field?: string;
  instruction: string;
  confidence: number;
  sourceText: string;
}

export function extractExplicitRequests(
  description: string,
  additionalInstructions: string
): ExplicitRequest[] {
  const requests: ExplicitRequest[] = [];
  const fullText = `${description}\n${additionalInstructions}`.toLowerCase();
  
  // Color requests
  const colorPatterns = [
    /(?:use|make|change).*(?:color|palette|theme).*(?:to|for)\s*([a-z#]+)/gi,
    /(?:background|foreground|accent|muted)\s*(?:color|should be|:)\s*([a-z#]+)/gi,
  ];
  
  for (const pattern of colorPatterns) {
    let match;
    while ((match = pattern.exec(fullText)) !== null) {
      requests.push({
        type: 'color',
        instruction: `Set color: ${match[1]}`,
        confidence: 0.8,
        sourceText: match[0],
      });
    }
  }
  
  // Image requests
  const imagePatterns = [
    /(?:add|include|use|show|put).*(?:image|photo|picture|pic).*(?:of|for|with)\s*([^.]+)/gi,
    /(?:hero|banner|background).*(?:image|photo|picture).*(?:of|should be|:)\s*([^.]+)/gi,
    /(?:product|team|gallery).*(?:image|photo|picture).*(?:of|should be|:)\s*([^.]+)/gi,
    /(?:iphone|ipad|macbook|android|phone|laptop|computer|device).*(?:image|photo|picture|mockup)/gi,
  ];
  
  for (const pattern of imagePatterns) {
    let match;
    while ((match = pattern.exec(fullText)) !== null) {
      requests.push({
        type: 'image',
        section: inferSectionFromText(match[0]),
        instruction: `Add image: ${match[1] || match[0]}`,
        confidence: 0.85,
        sourceText: match[0],
      });
    }
  }
  
  // Content requests
  const contentPatterns = [
    /(?:add|include|write|mention).*(?:section|paragraph|text|content).*(?:about|for|:)\s*([^.]+)/gi,
    /(?:headline|title|tagline|subtitle).*(?:should be|:)\s*([^.]+)/gi,
    /(?:cta|button|call to action).*(?:should say|:)\s*([^.]+)/gi,
  ];
  
  for (const pattern of contentPatterns) {
    let match;
    while ((match = pattern.exec(fullText)) !== null) {
      requests.push({
        type: 'content',
        section: inferSectionFromText(match[0]),
        field: inferFieldFromText(match[0]),
        instruction: `Set content: ${match[1]}`,
        confidence: 0.8,
        sourceText: match[0],
      });
    }
  }
  
  // Structure requests
  const structurePatterns = [
    /(?:add|include|remove|delete).*(?:section|page).*(?:for|called|:)\s*([^.]+)/gi,
    /(?:reorder|move).*(?:section|above|below)\s*([^.]+)/gi,
  ];
  
  for (const pattern of structurePatterns) {
    let match;
    while ((match = pattern.exec(fullText)) !== null) {
      requests.push({
        type: 'structure',
        section: match[1]?.trim(),
        instruction: `Structure change: ${match[0]}`,
        confidence: 0.75,
        sourceText: match[0],
      });
    }
  }
  
  return requests;
}

function inferSectionFromText(text: string): string {
  const sections = ['hero', 'services', 'about', 'testimonials', 'contact', 'gallery', 'team', 'pricing', 'faq', 'blog', 'portfolio', 'products', 'menu', 'location', 'reservation'];
  for (const section of sections) {
    if (text.includes(section)) return section;
  }
  return 'unknown';
}

function inferFieldFromText(text: string): string {
  if (text.includes('headline') || text.includes('title')) return 'title';
  if (text.includes('subheadline') || text.includes('subtitle')) return 'subtitle';
  if (text.includes('tagline')) return 'tagline';
  if (text.includes('cta') || text.includes('button') || text.includes('call to action')) return 'ctaPrimary';
  if (text.includes('description')) return 'description';
  return 'content';
}

// ============================================================
// Skill: Structured Brief Builder
// ============================================================

export async function buildStructuredBrief(params: {
  templateId: string;
  niche: string;
  description: string;
  additionalInstructions: string;
  palette?: Record<string, string>;
}): Promise<StructuredBrief> {
  const { templateId, niche, description, additionalInstructions, palette } = params;
  
  // Get template metadata
  const templateMeta = await getTemplateMeta(templateId);
  
  // Extract explicit requests
  const explicitRequests = extractExplicitRequests(description, additionalInstructions);
  
  // Generate/enhance palette
  const paletteResult = await generatePalette({ description, niche, brandName: '', existingPalette: palette });
  const finalPalette = paletteResult.success ? paletteResult.data : {
    background: '#FAFAF9',
    foreground: '#1C1917',
    accent: '#3B82F6',
    muted: '#A1A1AA',
  };
  
  // Build section requirements from template
  const sections = templateMeta?.sections || [];
  const sectionRequirements: SectionRequirement[] = sections.map((sectionId, i) => ({
    id: sectionId,
    name: sectionId.charAt(0).toUpperCase() + sectionId.slice(1),
    required: i < 3, // First 3 sections required
    priority: sections.length - i,
    contentGuidance: getContentGuidance(sectionId, niche),
    suggestedFields: getSuggestedFields(sectionId),
  }));
  
  // Build image requirements
  const imageRequirements: ImageRequirement[] = buildImageRequirements(sections, niche, explicitRequests);
  
  // Extract explicit content/image requests
  const explicitContent: ExplicitContentRequest[] = [];
  const explicitImages: ExplicitImageRequest[] = [];
  
  for (const req of explicitRequests) {
    if (req.type === 'content') {
      explicitContent.push({
        section: req.section || 'unknown',
        field: req.field || 'content',
        instruction: req.instruction,
        sourceText: req.sourceText,
      });
    } else if (req.type === 'image') {
      explicitImages.push({
        section: req.section || 'unknown',
        description: req.instruction,
        sourceText: req.sourceText,
        suggestedQuery: req.instruction.replace('Add image: ', ''),
      });
    }
  }
  
  // Generate brand name if not in prompt
  const brandName = extractBrandName(description) || generateBrandName(niche);
  const tagline = extractTagline(description, additionalInstructions) || generateTagline(niche);
  
  return {
    brandName,
    niche,
    tagline,
    valueProposition: extractValueProp(description) || `Professional ${niche} services`,
    targetAudience: extractAudience(description) || `People looking for ${niche}`,
    tone: extractTone(additionalInstructions) || 'professional',
    palette: {
      background: finalPalette.background,
      foreground: finalPalette.foreground,
      accent: finalPalette.accent,
      muted: finalPalette.muted,
    },
    sections: sectionRequirements,
    images: imageRequirements,
    explicitContent,
    explicitImages,
    originalPrompt: description,
    additionalInstructions,
  };
}

async function getTemplateMeta(templateId: string): Promise<{ sections: string[] } | null> {
  // This would fetch from the template registry
  // For now, return common sections
  const templateSections: Record<string, string[]> = {
    atelier: ['hero', 'services', 'work', 'about', 'testimonial', 'contact'],
    northline: ['hero', 'features', 'statistics', 'testimonials', 'pricing', 'cta'],
    forma: ['hero', 'projects', 'about', 'services', 'contact'],
    'local-table': ['hero', 'menu', 'story', 'location', 'reservation'],
    forge: ['hero', 'services', 'projects', 'statistics', 'team', 'contact'],
    motion: ['hero', 'programs', 'trainers', 'testimonials', 'membership', 'contact'],
    mono: ['hero', 'about', 'work', 'skills', 'experience', 'contact'],
    commerce: ['hero', 'products', 'benefits', 'testimonials', 'story', 'cta'],
  };
  
  return { sections: templateSections[templateId] || ['hero', 'services', 'about', 'contact'] };
}

function getContentGuidance(sectionId: string, niche: string): string {
  const guidance: Record<string, string> = {
    hero: `Compelling headline and subheadline that capture the essence of ${niche}`,
    services: `List 3-4 key services offered in ${niche} with clear descriptions`,
    about: `Tell the story of the business - mission, values, history`,
    testimonials: `Include 2-3 customer testimonials with names and roles`,
    contact: `Provide address, phone, email, and hours if applicable`,
    menu: `Organize menu items by category with prices`,
    products: `Showcase products with names, descriptions, prices`,
    features: `Highlight key features and benefits`,
    projects: `Display portfolio projects with images and descriptions`,
    team: `Introduce team members with roles and bios`,
    pricing: `Present pricing tiers with features`,
    faq: `Address common questions customers have`,
  };
  return guidance[sectionId] || `Provide relevant content for ${sectionId}`;
}

function getSuggestedFields(sectionId: string): string[] {
  const fields: Record<string, string[]> = {
    hero: ['title', 'subtitle', 'ctaPrimary', 'ctaSecondary', 'mediaType'],
    services: ['title', 'subtitle', 'items'],
    about: ['title', 'description', 'values', 'teamSize', 'founded'],
    testimonials: ['title', 'items'],
    contact: ['title', 'subtitle', 'email', 'phone', 'address', 'hours'],
    menu: ['title', 'subtitle', 'categories'],
    products: ['title', 'subtitle', 'items'],
    features: ['title', 'subtitle', 'items'],
    projects: ['title', 'subtitle', 'items'],
    team: ['title', 'subtitle', 'members'],
    pricing: ['title', 'subtitle', 'tiers'],
    faq: ['title', 'items'],
  };
  return fields[sectionId] || ['title', 'content'];
}

function buildImageRequirements(sections: string[], niche: string, explicitRequests: ExplicitRequest[]): ImageRequirement[] {
  const requirements: ImageRequirement[] = [];
  
  // Standard image requirements per section
  const sectionImageMap: Record<string, Partial<ImageRequirement>[]> = {
    hero: [{ role: 'hero', orientation: 'landscape', priority: 10 }],
    services: [{ role: 'scene', orientation: 'landscape', priority: 8 }, { role: 'scene', orientation: 'landscape', priority: 7 }],
    about: [{ role: 'scene', orientation: 'landscape', priority: 6 }],
    team: [{ role: 'team', orientation: 'portrait', priority: 7 }, { role: 'team', orientation: 'portrait', priority: 6 }],
    testimonials: [{ role: 'portrait', orientation: 'square', priority: 5 }],
    projects: [{ role: 'gallery', orientation: 'landscape', priority: 8 }, { role: 'gallery', orientation: 'landscape', priority: 7 }],
    products: [{ role: 'product', orientation: 'square', priority: 9 }, { role: 'product', orientation: 'square', priority: 8 }],
    menu: [{ role: 'scene', orientation: 'landscape', priority: 7 }],
    gallery: [{ role: 'gallery', orientation: 'landscape', priority: 8 }, { role: 'gallery', orientation: 'landscape', priority: 7 }],
    contact: [{ role: 'scene', orientation: 'landscape', priority: 4 }],
    location: [{ role: 'scene', orientation: 'landscape', priority: 6 }],
  };
  
  for (const section of sections) {
    const configs = sectionImageMap[section] || [];
    for (let i = 0; i < configs.length; i++) {
      const config = configs[i];
      requirements.push({
        key: `${section}-${i}`,
        role: config.role || 'scene',
        section,
        query: `${niche} ${config.role}`,
        orientation: config.orientation || 'landscape',
        styleNotes: `Professional ${config.role} shot for ${section} section`,
        priority: config.priority || 5,
      });
    }
  }
  
  // Add explicit image requests
  for (const req of explicitRequests) {
    if (req.type === 'image') {
      requirements.push({
        key: `explicit-${req.section}-${Date.now()}`,
        role: 'scene',
        section: req.section || 'hero',
        query: req.instruction.replace('Add image: ', ''),
        orientation: 'landscape',
        styleNotes: `User explicitly requested: ${req.sourceText}`,
        priority: 10,
        explicitRequest: req.sourceText,
      });
    }
  }
  
  return requirements.sort((a, b) => b.priority - a.priority);
}

function extractBrandName(text: string): string | null {
  const patterns = [
    /(?:my|our|the)\s+(?:business|company|brand|shop|store|studio|agency)\s+(?:is\s+)?(?:called\s+)?([A-Z][a-zA-Z\s]{2,30})/i,
    /(?:welcome to|at)\s+([A-Z][a-zA-Z\s]{2,30})/i,
    /^([A-Z][a-zA-Z\s]{2,30})(?:\s+is|\s*[,.-])/,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match[1]) return match[1].trim();
  }
  return null;
}

function generateBrandName(niche: string): string {
  const names: Record<string, string[]> = {
    restaurant: ['The Rustic Table', 'Savor & Co', 'Harvest Kitchen', 'Local Fork'],
    cafe: ['Morning Brew', 'Bean & Leaf', 'Daily Grind', 'Coffee Corner'],
    bakery: ['Golden Crumb', 'Rise & Shine', 'Artisan Loaf', 'Sweet Crust'],
    gym: ['Iron Peak', 'Strength Studio', 'Fit Forge', 'Power House'],
    yoga: ['Serene Flow', 'Inner Peace', 'Zen Studio', 'Mindful Motion'],
    salon: ['Velvet & Silk', 'Style Studio', 'Glamour Lab', 'Chic Salon'],
    tech: ['Nexus Labs', 'Code Craft', 'Digital Edge', 'Tech Forge'],
    saas: ['CloudLine', 'StreamFlow', 'ScaleUp', 'SaaSify'],
    ecommerce: ['ShopSmart', 'MarketPlace', 'Cart & Co', 'BuyBright'],
    photography: ['Lens & Light', 'Frame Works', 'Snap Studio', 'Photo Art'],
    architecture: ['Form & Space', 'Blueprint Studio', 'Design Build', 'Structure'],
    construction: ['Solid Ground', 'BuildRight', 'Foundation Co', 'Craft Construction'],
    default: ['Our Business', 'The Studio', 'Local Co', 'Prime Services'],
  };
  
  const lowerNiche = niche.toLowerCase();
  for (const [key, arr] of Object.entries(names)) {
    if (lowerNiche.includes(key)) return arr[0];
  }
  return names.default[0];
}

function extractTagline(description: string, additional: string): string | null {
  const patterns = [
    /(?:tagline|slogan|motto)\s*(?:is|:)\s*["']?([^"'\n]{3,60})/i,
    /(?:our\s+)?tagline\s+(?:should\s+be|:)\s*["']?([^"'\n]{3,60})/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(`${description} ${additional}`);
    if (match && match[1]) return match[1].trim();
  }
  return null;
}

function generateTagline(niche: string): string {
  const taglines: Record<string, string> = {
    restaurant: 'Honest food, made with heart',
    cafe: 'Coffee crafted with care',
    bakery: 'Fresh baked daily with love',
    gym: 'Stronger every day',
    yoga: 'Find your balance',
    salon: 'Your style, perfected',
    tech: 'Innovation at your fingertips',
    saas: 'Software that scales with you',
    ecommerce: 'Quality delivered to your door',
    photography: 'Moments captured forever',
    architecture: 'Spaces that inspire',
    construction: 'Built to last, designed to impress',
    default: 'Excellence in every detail',
  };
  
  const lowerNiche = niche.toLowerCase();
  for (const [key, tagline] of Object.entries(taglines)) {
    if (lowerNiche.includes(key)) return tagline;
  }
  return taglines.default;
}

function extractValueProp(text: string): string | null {
  const patterns = [
    /(?:value\s+prop|unique\s+selling|what\s+makes\s+us|our\s+edge|differentiator)\s*(?:is|:)\s*([^.]+)/i,
    /(?:we\s+specialize\s+in|we\s+focus\s+on|specializing\s+in)\s*([^.]+)/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match[1]) return match[1].trim();
  }
  return null;
}

function extractAudience(text: string): string | null {
  const patterns = [
    /(?:for|targeting|serving)\s+(?:the\s+)?([A-Z][a-zA-Z\s]{2,40})/i,
    /(?:our\s+)?(?:clients|customers|audience)\s+(?:are|include)\s*([^.]+)/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match[1]) return match[1].trim();
  }
  return null;
}

function extractTone(additional: string): string | null {
  const tones = ['professional', 'friendly', 'bold', 'minimal', 'warm', 'authoritative', 'playful', 'luxury', 'modern', 'vintage'];
  const lower = additional.toLowerCase();
  for (const tone of tones) {
    if (lower.includes(tone)) return tone;
  }
  return null;
}
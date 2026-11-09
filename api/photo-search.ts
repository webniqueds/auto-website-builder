import type { VercelRequest, VercelResponse } from '@vercel/node';
import { searchLivePhotos } from './_lib/photoSearch.js';
import { buildCuratedImages } from './_lib/images.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query, role, count = 4, orientation = 'landscape', niche, offset = 0 } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query required' });
    }

    const nicheForSearch = niche || 'business';
    
    // Get curated images as fallback
    const curatedImages = buildCuratedImages(nicheForSearch, [], offset);
    
    // Try live photo search
    let liveImages: Record<string, string> = {};
    try {
      liveImages = await searchLivePhotos(nicheForSearch, query, { 
        offset, 
        budgetMs: 5000 
      });
    } catch (e) {
      console.warn('[photo-search] Live search failed:', e);
    }
    
    // Merge curated + live, prioritizing live for the specific query
    const images = { ...curatedImages, ...liveImages };
    
    // Extract images matching the role
    const roleImages: string[] = [];
    const rolePrefix = role === 'hero' ? 'hero' : 
                       role === 'portrait' ? 'team' : 
                       role === 'product' ? 'product' : 'service';
    
    for (let i = 0; i < count; i++) {
      const key = `${rolePrefix}-${i}`;
      if (images[key]) roleImages.push(images[key]);
    }
    
    // Fallback to any available images
    if (roleImages.length < count) {
      const allImages = Object.values(images);
      for (const img of allImages) {
        if (roleImages.length >= count) break;
        if (!roleImages.includes(img)) roleImages.push(img);
      }
    }
    
    return res.status(200).json({ images: roleImages.slice(0, count) });
  } catch (err) {
    console.error('[photo-search] Error:', err);
    return res.status(500).json({ error: 'Search failed' });
  }
}
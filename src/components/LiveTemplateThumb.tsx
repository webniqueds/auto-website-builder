import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { rendererMap } from '../lib/rendererMap';
import { getAllTemplates } from '../templates/index';
import type { SiteConfig } from '../types';

interface Props {
  templateId: string;
  width?: number;
  height?: number;
  /** Render width the template is laid out at before it is scaled down. */
  designWidth?: number;
}

/**
 * Renders the *real* template renderer scaled down into a thumbnail, instead
 * of an abstract wireframe. Because it is the same component the preview and
 * the static export use, a card is pixel-identical to the site you get.
 *
 * Loading is deferred with an IntersectionObserver: only cards that scroll
 * into view pull their renderer chunk, so a gallery of 20+ templates never
 * downloads every renderer up front.
 */
export default function LiveTemplateThumb({
  templateId,
  width = 400,
  height = 280,
  designWidth = 1280,
}: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const config = useMemo<SiteConfig | null>(() => {
    const def = getAllTemplates().find((t) => t.metadata.id === templateId);
    if (!def) return null;
    const site = (def.defaultContent.site ?? {}) as Partial<SiteConfig>;
    return {
      brandName: site.brandName || def.metadata.name,
      tagline: site.tagline || '',
      description: site.description || def.metadata.description,
      ctaPrimary: site.ctaPrimary || 'Get Started',
      ctaSecondary: site.ctaSecondary || 'Learn more',
      niche: def.metadata.category,
      theme: def.metadata.theme,
      sections: (def.defaultContent.sections ?? {}) as SiteConfig['sections'],
      imagePrompts: {},
    };
  }, [templateId]);

  const scale = width / designWidth;
  const Renderer = visible ? rendererMap[templateId] : undefined;

  return (
    <div
      ref={hostRef}
      style={{
        width,
        height,
        overflow: 'hidden',
        position: 'relative',
        background: config?.theme.background ?? '#fff',
      }}
    >
      {Renderer && config ? (
        <div
          style={{
            width: designWidth,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
          }}
          aria-hidden
        >
          <Suspense fallback={null}>
            <Renderer config={config} />
          </Suspense>
        </div>
      ) : null}
    </div>
  );
}
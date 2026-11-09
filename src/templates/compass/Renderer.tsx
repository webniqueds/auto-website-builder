import React from 'react';
import { SiteConfig } from '../../types';
import { getSectionImage } from '../../lib/images';
import { SiteCtaButton, TemplateType } from '../actions';

interface Props {
  config: SiteConfig;
}

const Renderer: React.FC<Props> = ({ config }) => {
  const { theme, sections, brandName, tagline, description, ctaPrimary, ctaSecondary } = config;
  const hero = sections.hero as { title?: string; subtitle?: string } | undefined;
  const prologue = sections.prologue as { title?: string; subtitle?: string; dropCap?: string; content?: string; pullQuote?: string } | undefined;
  const chapters = sections.chapters as { title?: string; subtitle?: string; items?: Array<{ id: string; number: string; title: string; subtitle: string; excerpt: string; location: string; date: string }> } | undefined;
  const gallery = sections.gallery as { title?: string; subtitle?: string; items?: Array<{ id: string; caption: string; location: string }> } | undefined;
  const journal = sections.journal as { title?: string; subtitle?: string; items?: Array<{ id: string; date: string; title: string; excerpt: string }> } | undefined;
  const newsletter = sections.newsletter as { title?: string; subtitle?: string; placeholder?: string; button?: string } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200&h=600&fit=crop');
  const galleryImages = [
    'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1539650116574-75c0c6d73c6e?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=600&h=600&fit=crop',
  ];

  return (
    <div id="tpl-compass" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <TemplateType scope="tpl-compass" heading="'Playfair Display', Georgia, serif" body="'Inter', -apple-system, sans-serif" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20`, position: 'sticky', top: 0, backgroundColor: theme.background, zIndex: 100 }}>
        <div style={{ fontSize: 28, fontWeight: 400, letterSpacing: '4px', color: theme.accent, textTransform: 'uppercase' }}>{brandName}</div>
        <div style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#chapters" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Chapters</a>
          <a href="#gallery" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Gallery</a>
          <a href="#journal" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Journal</a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '0', maxWidth: '100%', height: '100vh', minHeight: 600, display: 'flex', alignItems: 'flex-end', position: 'relative' }}>
        <img src={heroImg} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
        <div style={{ position: 'relative', zIndex: 1, width: '100%', padding: '0 48px 80px' }}>
          <div style={{ maxWidth: 500 }}>
            {hero?.title && (
              <h1 style={{ fontSize: 'clamp(48px, 7vw, 96px)', fontWeight: 400, lineHeight: 1, letterSpacing: '-3px', marginBottom: 16, color: '#fff', textShadow: '0 4px 30px rgba(0,0,0,0.4)' }}>
                {hero.title}
              </h1>
            )}
            {hero?.subtitle && (
              <p style={{ fontSize: 20, lineHeight: 1.6, maxWidth: 400, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 20px rgba(0,0,0,0.3)' }}>
                {hero.subtitle}
              </p>
            )}
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 48, left: 48, right: 48, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ maxWidth: 400 }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 8 }}>EDITORIAL</div>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>{tagline}</p>
          </div>
        </div>
      </section>

      {prologue && (
        <section id="prologue" className="tpl-section" style={{ padding: '120px 48px', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 16 }}>{prologue.subtitle}</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 32 }}>{prologue.title}</h2>
          <div style={{ maxWidth: 720, margin: '0 auto 48px', textAlign: 'left', fontSize: 20, lineHeight: 1.8, color: theme.muted }}>
            <span style={{ fontSize: 'clamp(60px, 8vw, 100px)', fontWeight: 400, color: theme.accent, float: 'left', lineHeight: 1, marginRight: 12, marginTop: 8 }}>{prologue.dropCap}</span>
            {prologue.content}
          </div>
          {prologue.pullQuote && (
            <blockquote style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 400, fontStyle: 'italic', lineHeight: 1.5, color: theme.accent, borderLeft: `3px solid ${theme.accent}`, paddingLeft: 24, maxWidth: 720, margin: '48px auto', textAlign: 'left' }}>
              "{prologue.pullQuote}"
            </blockquote>
          )}
        </section>
      )}

      {chapters && (
        <section id="chapters" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Chapters</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 8 }}>{chapters.title}</h2>
            {chapters.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{chapters.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {chapters.items?.map((item) => (
              <div key={item.id} style={{ borderRadius: 4, overflow: 'hidden', backgroundColor: '#fff', border: `1px solid ${theme.muted}15`, transition: 'transform 0.3s' }}>
                <div style={{ width: '100%', height: 280, overflow: 'hidden', position: 'relative', backgroundColor: theme.muted }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: 24, background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)' }}>
                    <div style={{ color: '#fff' }}>
                      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 4 }}>{item.number}</div>
                      <h3 style={{ fontSize: 22, fontWeight: 500 }}>{item.title}</h3>
                    </div>
                  </div>
                </div>
                <div style={{ padding: 24 }}>
                  <p style={{ fontSize: 13, color: theme.accent, fontWeight: 500, marginBottom: 8 }}>{item.subtitle}</p>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: theme.muted, marginBottom: 16 }}>{item.excerpt}</p>
                  <div style={{ fontSize: 12, color: theme.muted, display: 'flex', gap: 16 }}>
                    <span>{item.location}</span>
                    <span>{item.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {gallery && (
        <section id="gallery" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Photo Essay</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 8 }}>{gallery.title}</h2>
            {gallery.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{gallery.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, gridAutoRows: '300px' }}>
            {gallery.items?.map((item, i) => (
              <div key={item.id} style={{ borderRadius: 4, overflow: 'hidden', position: 'relative', backgroundColor: theme.muted, gridColumn: i === 0 ? 'span 2' : undefined, gridRow: i === 0 ? 'span 2' : undefined }}>
                <img src={galleryImages[i % galleryImages.length]} alt={item.caption} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: 24, background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}>
                  <div style={{ color: '#fff' }}>
                    <p style={{ fontSize: 14, fontStyle: 'italic', marginBottom: 4 }}>{item.caption}</p>
                    <p style={{ fontSize: 12, opacity: 0.8 }}>{item.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {journal && (
        <section id="journal" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 900, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Field Notes</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 8 }}>{journal.title}</h2>
            {journal.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{journal.subtitle}</p>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {journal.items?.map((entry) => (
              <div key={entry.id} style={{ paddingBottom: 32, borderBottom: `1px solid ${theme.muted}15` }}>
                <div style={{ fontSize: 12, color: theme.muted, marginBottom: 12 }}>{entry.date}</div>
                <h3 style={{ fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 500, letterSpacing: '-0.5px', marginBottom: 12 }}>{entry.title}</h3>
                <p style={{ fontSize: 17, lineHeight: 1.8, color: theme.muted }}>{entry.excerpt}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {newsletter && (
        <section className="tpl-section" style={{ padding: '100px 48px', maxWidth: 900, margin: '0 auto', backgroundColor: theme.accent, color: '#fff', textAlign: 'center', borderRadius: 4 }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 16, opacity: 0.8 }}>{newsletter.title}</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 16 }}>{newsletter.subtitle}</h2>
          <form style={{ display: 'flex', gap: 16, maxWidth: 500, margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}>
            <input
              type="email"
              placeholder={newsletter.placeholder}
              style={{ flex: 1, minWidth: 280, padding: '18px 24px', fontSize: 16, border: 'none', borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', outline: 'none' }}
            />
            <button type="submit" style={{ backgroundColor: theme.foreground, color: '#fff', border: 'none', padding: '18px 40px', fontSize: 14, fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', borderRadius: 4, cursor: 'pointer' }}>
              {newsletter.button}
            </button>
          </form>
        </section>
      )}

      <footer style={{ padding: '48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 12, letterSpacing: '2px' }}>
        {brandName} · STORIES FROM THE ROAD
      </footer>
    </div>
  );
};

export default Renderer;
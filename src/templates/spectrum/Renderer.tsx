import React from 'react';
import { SiteConfig } from '../../types';
import { getSectionImage } from '../../lib/images';
import { SiteCtaButton, TemplateType } from '../actions';

interface Props {
  config: SiteConfig;
}

const Renderer: React.FC<Props> = ({ config }) => {
  const { theme, sections, brandName, tagline, description, ctaPrimary, ctaSecondary } = config;
  const hero = sections.hero as { title?: string; subtitle?: string; carouselItems?: Array<{ id: string; title: string; color: string; price: string }> } | undefined;
  const catalog = sections.catalog as { title?: string; subtitle?: string; items?: Array<{ id: string; name: string; color: string; price: string; description: string }> } | undefined;
  const divider = sections.divider as { title?: string; subtitle?: string } | undefined;
  const accordion = sections.accordion as { title?: string; subtitle?: string; items?: Array<{ id: string; question: string; answer: string }> } | undefined;
  const contact = sections.contact as { title?: string; subtitle?: string; email?: string; socialLinks?: Array<{ platform: string; url: string }> } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=600&fit=crop');

  const colorMap: Record<string, string> = {
    'hot orange': '#FF4D00',
    'cyber green': '#00FF44',
    'bright magenta': '#FF00AA',
  };

  const [activeAccordion, setActiveAccordion] = React.useState<string | null>(null);

  return (
    <div id="tpl-spectrum" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'Space Grotesk', sans-serif" }}>
      <TemplateType scope="tpl-spectrum" heading="'Space Grotesk', sans-serif" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20`, position: 'sticky', top: 0, backgroundColor: theme.background, zIndex: 100 }}>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '4px', textTransform: 'uppercase', background: `linear-gradient(90deg, #FF4D00, #00FF44, #FF00AA)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {brandName}
        </div>
        <div style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#catalog" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Collection</a>
          <a href="#accordion" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>FAQs</a>
          <a href="#contact" className="tpl-btn" style={{ backgroundColor: theme.foreground, color: theme.background, border: 'none', padding: '12px 28px', fontSize: 13, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', borderRadius: 4, cursor: 'pointer', textDecoration: 'none', display: 'inline-block' }}>
            {ctaPrimary}
          </a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '80px 48px', maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          {hero?.subtitle && (
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>
              {hero.subtitle}
            </div>
          )}
          {hero?.title && (
            <h1 style={{ fontSize: 'clamp(56px, 8vw, 100px)', fontWeight: 900, lineHeight: 1, letterSpacing: '-4px', marginBottom: 24 }}>
              {hero.title}
            </h1>
          )}
        </div>
        <div style={{ display: 'flex', gap: 24, overflowX: 'auto', padding: '0 0 24px', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}>
          {hero?.carouselItems?.map((item) => (
            <div key={item.id} style={{ flex: '0 0 360px', scrollSnapAlign: 'start', position: 'relative', borderRadius: 8, overflow: 'hidden', backgroundColor: theme.muted }}>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${colorMap[item.color] || theme.accent}20, transparent)` }} />
              <div style={{ position: 'relative', zIndex: 1, padding: 32, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: colorMap[item.color] || theme.accent, marginBottom: 8 }}>{item.color?.toUpperCase()}</div>
                <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <div style={{ fontSize: 28, fontWeight: 900, color: colorMap[item.color] || theme.accent }}>${item.price}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {catalog && (
        <section id="catalog" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Current Collection</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, letterSpacing: '-1px', marginBottom: 8 }}>{catalog.title}</h2>
            {catalog.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{catalog.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
            {catalog.items?.map((item) => (
              <div key={item.id} style={{ borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff', border: `1px solid ${theme.muted}15`, transition: 'transform 0.25s, box-shadow 0.25s', position: 'relative' }}>
                <div style={{ width: '100%', height: 280, overflow: 'hidden', position: 'relative', backgroundColor: theme.muted }}>
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${colorMap[item.color] || theme.accent}15, transparent)` }} />
                  <div style={{ position: 'absolute', top: 16, left: 16, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: colorMap[item.color] || theme.accent, padding: '4px 10px', borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.9)' }}>
                    {item.color?.toUpperCase()}
                  </div>
                </div>
                <div style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{item.name}</h3>
                  <p style={{ fontSize: 13, lineHeight: 1.6, color: theme.muted, marginBottom: 16 }}>{item.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 20, fontWeight: 900, color: colorMap[item.color] || theme.accent }}>${item.price}</span>
                    <button style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: theme.foreground, border: 'none', cursor: 'pointer', color: theme.background, fontSize: 18 }}>+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {divider && (
        <section className="tpl-section" style={{ padding: '100px 48px', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ width: 120, height: 120, borderRadius: '50%', border: `3px solid ${theme.accent}`, margin: '0 auto 32px', animation: 'rotate 20s linear infinite', position: 'relative' }}>
            <div style={{ position: 'absolute', top: -3, left: '50%', transform: 'translateX(-50%)', width: 6, height: 6, borderRadius: '50%', backgroundColor: theme.accent }} />
            <div style={{ position: 'absolute', bottom: -3, left: '50%', transform: 'translateX(-50%)', width: 6, height: 6, borderRadius: '50%', backgroundColor: '#00FF44' }} />
            <div style={{ position: 'absolute', left: -3, top: '50%', transform: 'translateY(-50%)', width: 6, height: 6, borderRadius: '50%', backgroundColor: '#FF00AA' }} />
            <div style={{ position: 'absolute', right: -3, top: '50%', transform: 'translateY(-50%)', width: 6, height: 6, borderRadius: '50%', backgroundColor: '#FF4D00' }} />
            <style>{`
              @keyframes rotate { to { transform: rotate(360deg); } }
            `}</style>
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Geometry in Motion</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{divider.title}</h2>
          {divider.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{divider.subtitle}</p>}
        </section>
      )}

      {accordion && (
        <section id="accordion" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 900, margin: '0 auto' }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Product Details & FAQs</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, letterSpacing: '-1px', marginBottom: 8 }}>{accordion.title}</h2>
            {accordion.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{accordion.subtitle}</p>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {accordion.items?.map((item) => (
              <div key={item.id} style={{ border: `1px solid ${theme.muted}20`, borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff' }}>
                <button
                  onClick={() => setActiveAccordion(activeAccordion === item.id ? null : item.id)}
                  style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px', backgroundColor: activeAccordion === item.id ? theme.accent : 'transparent', color: activeAccordion === item.id ? theme.background : theme.foreground, border: 'none', fontSize: 16, fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}
                >
                  <span>{item.question}</span>
                  <span style={{ transition: 'transform 0.2s', transform: activeAccordion === item.id ? 'rotate(45deg)' : 'rotate(0)' }}>+</span>
                </button>
                {activeAccordion === item.id && (
                  <div style={{ padding: '0 32px 24px', backgroundColor: `linear-gradient(135deg, ${theme.accent}10, transparent)`, color: theme.muted, lineHeight: 1.8 }}>
                    {item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {contact && (
        <section id="contact" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 900, margin: '0 auto', textAlign: 'center', backgroundColor: theme.foreground, color: theme.background }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', marginBottom: 12, textTransform: 'uppercase' }}>Stay in the Spectrum</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, letterSpacing: '-1px', marginBottom: 16 }}>{contact.subtitle}</h2>
          <form style={{ display: 'flex', gap: 16, maxWidth: 500, margin: '0 auto 32px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <input
              type="email"
              placeholder="your@email.com"
              style={{ flex: 1, minWidth: 280, padding: '18px 24px', fontSize: 16, border: `1px solid ${theme.muted}40`, borderRadius: 4, backgroundColor: 'transparent', color: theme.background, outline: 'none' }}
            />
            <button type="submit" style={{ backgroundColor: theme.accent, color: theme.background, border: 'none', padding: '18px 40px', fontSize: 13, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', borderRadius: 4, cursor: 'pointer' }}>
              Join the List
            </button>
          </form>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32 }}>
            {contact.socialLinks?.map((link) => (
              <a key={link.platform} href={link.url} target="_blank" rel="noreferrer" style={{ color: theme.muted, fontSize: 13, fontWeight: 600, textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '1px', transition: 'color 0.2s' }}>
                {link.platform}
              </a>
            ))}
          </div>
        </section>
      )}

      <footer style={{ padding: '32px 48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 11, letterSpacing: '3px', textTransform: 'uppercase' }}>
        COLOR ONLY WHEN IT COUNTS · {brandName}
      </footer>
    </div>
  );
};

export default Renderer;
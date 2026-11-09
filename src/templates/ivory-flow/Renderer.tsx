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
  const lookbook = sections.lookbook as { title?: string; subtitle?: string; items?: Array<{ id: string; title: string; description: string; price: string }> } | undefined;
  const product = sections.product as { title?: string; subtitle?: string; description?: string; specs?: Array<{ label: string; value: string }>; price: string; inStock: boolean } | undefined;
  const timeline = sections.timeline as { title?: string; subtitle?: string; items?: Array<{ id: string; year: string; title: string; description: string }> } | undefined;
  const contact = sections.contact as { title?: string; subtitle?: string; email?: string; phone?: string; address?: string } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&h=600&fit=crop');

  return (
    <div id="tpl-ivory-flow" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      <TemplateType scope="tpl-ivory-flow" heading="'Cormorant Garamond', Georgia, serif" body="'Manrope', -apple-system, sans-serif" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'center', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20`, position: 'sticky', top: 0, backgroundColor: theme.background, zIndex: 100 }}>
        <div style={{ fontSize: 24, fontWeight: 400, letterSpacing: '4px', color: theme.accent, textTransform: 'uppercase' }}>{brandName}</div>
        <div style={{ position: 'absolute', right: 48, display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#lookbook" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Lookbook</a>
          <a href="#product" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Shop</a>
          <a href="#contact" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Contact</a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '3px', color: theme.accent, marginBottom: 24 }}>EST. 2026</div>
          {hero?.title && (
            <h1 style={{ fontSize: 'clamp(42px, 6vw, 72px)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-1px', marginBottom: 24 }}>
              {hero.title}
            </h1>
          )}
          {hero?.subtitle && (
            <p style={{ fontSize: 20, lineHeight: 1.7, maxWidth: 480, color: theme.muted, marginBottom: 36 }}>
              {hero.subtitle}
            </p>
          )}
          <div style={{ display: 'flex', gap: 16 }}>
            <SiteCtaButton config={config} label={ctaPrimary} className="tpl-btn" style={{ backgroundColor: theme.accent, color: '#fff', border: 'none', padding: '18px 40px', fontSize: 14, fontWeight: 500, letterSpacing: '2px', textTransform: 'uppercase', borderRadius: 4 }} />
            <SiteCtaButton config={config} label={ctaSecondary} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.foreground, border: `1px solid ${theme.muted}40`, padding: '18px 40px', fontSize: 14, fontWeight: 500, letterSpacing: '2px', textTransform: 'uppercase', borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ width: '100%', height: 550, overflow: 'hidden', borderRadius: 4, position: 'relative' }}>
          <img src={heroImg} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      </section>

      {lookbook && (
        <section id="lookbook" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '3px', color: theme.accent, marginBottom: 12 }}>The Lookbook</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 8 }}>{lookbook.title}</h2>
            {lookbook.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{lookbook.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {lookbook.items?.map((item) => (
              <div key={item.id} style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: '#fff', border: `1px solid ${theme.muted}10`, transition: 'transform 0.3s, box-shadow 0.3s' }}>
                <div style={{ width: '100%', height: 320, overflow: 'hidden', position: 'relative', backgroundColor: theme.muted }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.foreground, fontSize: 14 }}>
                    {item.title}
                  </div>
                </div>
                <div style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.6, color: theme.muted, marginBottom: 16 }}>{item.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 22, fontWeight: 500, color: theme.accent }}>${item.price}</span>
                    <button style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: theme.accent, border: 'none', cursor: 'pointer', color: '#fff', fontSize: 20 }}>+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {product && (
        <section id="product" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'start' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '3px', color: theme.accent, marginBottom: 16 }}>Featured Product</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 8 }}>{product.subtitle}</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: theme.muted, marginBottom: 32 }}>{product.description}</p>
            <div style={{ fontSize: 36, fontWeight: 500, color: theme.accent, marginBottom: 32 }}>${product.price}</div>
            <SiteCtaButton config={config} label={product.inStock ? 'Add to Cart' : 'Out of Stock'} className="tpl-btn" style={{ backgroundColor: product.inStock ? theme.accent : theme.muted, color: '#fff', border: 'none', padding: '18px 40px', fontSize: 14, fontWeight: 500, letterSpacing: '2px', textTransform: 'uppercase', borderRadius: 4, width: '100%', maxWidth: 320, opacity: product.inStock ? 1 : 0.5 }} />
            <div style={{ marginTop: 48, paddingTop: 32, borderTop: `1px solid ${theme.muted}15` }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.muted, marginBottom: 24 }}>Specifications</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {product.specs?.map((spec) => (
                  <div key={spec.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px solid ${theme.muted}10` }}>
                    <span style={{ color: theme.muted }}>{spec.label}</span>
                    <span style={{ fontWeight: 500 }}>{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ width: '100%', height: 550, overflow: 'hidden', borderRadius: 4, position: 'relative', backgroundColor: theme.muted }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.foreground, fontSize: 14 }}>
              {product.subtitle}
            </div>
          </div>
        </section>
      )}

      {timeline && (
        <section id="timeline" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', backgroundColor: `${theme.muted}05` }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '3px', color: theme.accent, marginBottom: 12 }}>Our Journey</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 8 }}>{timeline.title}</h2>
            {timeline.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{timeline.subtitle}</p>}
          </div>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            {timeline.items?.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 32, marginBottom: 48, paddingLeft: 32, borderLeft: `2px solid ${theme.accent}30`, position: 'relative' }}>
                <div style={{ position: 'absolute', left: -40, top: 8, width: 12, height: 12, borderRadius: '50%', backgroundColor: theme.accent, border: `3px solid ${theme.background}` }} />
                <div style={{ minWidth: 80, fontSize: 14, fontWeight: 600, color: theme.accent }}>{item.year}</div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: theme.muted }}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {contact && (
        <section id="contact" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '3px', color: theme.accent, marginBottom: 12 }}>Get in Touch</div>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 400, letterSpacing: '-1px', marginBottom: 16 }}>{contact.subtitle}</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 48, marginTop: 32, flexWrap: 'wrap' }}>
            {contact.email && <a href={`mailto:${contact.email}`} style={{ color: theme.accent, textDecoration: 'none', fontSize: 18 }}>{contact.email}</a>}
            {contact.phone && <a href={`tel:${contact.phone}`} style={{ color: theme.accent, textDecoration: 'none', fontSize: 18 }}>{contact.phone}</a>}
            {contact.address && <span style={{ color: theme.muted, fontSize: 16 }}>{contact.address}</span>}
          </div>
        </section>
      )}

      <footer style={{ padding: '48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 12, letterSpacing: '2px' }}>
        EST. 2026 · {brandName} · CURATED OBJECTS FOR INTENTIONAL LIVING
      </footer>
    </div>
  );
};

export default Renderer;
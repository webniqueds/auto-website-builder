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
  const plates = sections.plates as { title?: string; subtitle?: string; items?: Array<{ id: string; index: string; title: string; caption: string }> } | undefined;
  const journal = sections.journal as { title?: string; subtitle?: string; entries?: Array<{ id: string; date: string; title: string; excerpt: string }> } | undefined;
  const about = sections.about as { title?: string; description?: string; founded?: number; teamSize?: number } | undefined;
  const contact = sections.contact as { title?: string; subtitle?: string; email?: string; phone?: string; address?: string } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200&h=600&fit=crop');

  return (
    <div id="tpl-aperture" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <TemplateType scope="tpl-aperture" heading="'Cormorant Garamond', Georgia, serif" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20` }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px' }}>{brandName}</div>
        <div style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#plates" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Plates</a>
          <a href="#journal" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Journal</a>
          <a href="#about" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>About</a>
          <a href="#contact" className="tpl-btn" style={{ backgroundColor: theme.accent, color: '#fff', border: 'none', padding: '10px 24px', fontSize: 14, fontWeight: 600, borderRadius: 6, cursor: 'pointer', textDecoration: 'none', display: 'inline-block' }}>
            {ctaPrimary}
          </a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '60px 48px 0', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 16 }}>{tagline}</div>
            {hero?.title && (
              <h1 style={{ fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-1.5px', marginBottom: 24 }}>
                {hero.title}
              </h1>
            )}
            {hero?.subtitle && (
              <p style={{ fontSize: 18, lineHeight: 1.7, maxWidth: 520, color: theme.muted, marginBottom: 36 }}>
                {hero.subtitle}
              </p>
            )}
            <div style={{ display: 'flex', gap: 16 }}>
              <SiteCtaButton config={config} label={ctaPrimary} className="tpl-btn" style={{ backgroundColor: theme.accent, color: '#fff', border: 'none', padding: '16px 36px', fontSize: 15, fontWeight: 600, borderRadius: 6 }} />
              <SiteCtaButton config={config} label={ctaSecondary} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.foreground, border: `1.5px solid ${theme.muted}60`, padding: '16px 36px', fontSize: 15, fontWeight: 600, borderRadius: 6 }} />
            </div>
          </div>
          <div style={{ width: '100%', height: 420, overflow: 'hidden', borderRadius: 12, position: 'relative' }}>
            <img src={heroImg} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {plates && (
        <section id="plates" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 56 }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Selected Plates</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{plates.title}</h2>
            {plates.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500 }}>{plates.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {plates.items?.map((item) => (
              <div key={item.id} className="tpl-card" style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: '#fff', border: `1px solid ${theme.muted}15`, transition: 'transform 0.25s' }}>
                <div style={{ width: '100%', height: 280, overflow: 'hidden', position: 'relative', backgroundColor: theme.muted }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.foreground }}>
                    Plate {item.index}
                  </div>
                </div>
                <div style={{ padding: 24 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: theme.accent, marginBottom: 8 }}>{item.index}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.6, color: theme.muted }}>{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {journal && (
        <section id="journal" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 56 }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Journal</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{journal.title}</h2>
            {journal.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500 }}>{journal.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {journal.entries?.map((entry) => (
              <div key={entry.id} className="tpl-card" style={{ padding: 36, borderRadius: 12, backgroundColor: `${theme.muted}08`, border: `1px solid ${theme.muted}18` }}>
                <div style={{ fontSize: 12, color: theme.muted, marginBottom: 12 }}>{entry.date}</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{entry.title}</h3>
                <p style={{ fontSize: 14, lineHeight: 1.75, color: theme.muted }}>{entry.excerpt}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {about && (
        <section id="about" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', backgroundColor: `${theme.muted}05` }}>
          <div style={{ maxWidth: 720 }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>About</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 16 }}>{about.title}</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: theme.muted, marginBottom: 24 }}>{about.description}</p>
            <div style={{ display: 'flex', gap: 48, fontSize: 14, color: theme.muted }}>
              <div><strong>Founded:</strong> {about.founded}</div>
              <div><strong>Team:</strong> {about.teamSize}</div>
            </div>
          </div>
        </section>
      )}

      {contact && (
        <section id="contact" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>{contact.title}</div>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 16 }}>{contact.subtitle}</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 32, flexWrap: 'wrap' }}>
            {contact.email && <a href={`mailto:${contact.email}`} style={{ color: theme.accent, textDecoration: 'none' }}>{contact.email}</a>}
            {contact.phone && <a href={`tel:${contact.phone}`} style={{ color: theme.accent, textDecoration: 'none' }}>{contact.phone}</a>}
            {contact.address && <span style={{ color: theme.muted }}>{contact.address}</span>}
          </div>
        </section>
      )}

      <footer style={{ padding: '48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 14 }}>
        © {new Date().getFullYear()} {brandName}. All rights reserved.
      </footer>
    </div>
  );
};

export default Renderer;
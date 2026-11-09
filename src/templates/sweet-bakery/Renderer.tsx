import React from 'react';
import { SiteConfig } from '../../types';
import { getSectionImage } from '../../lib/images';
import { SiteCtaButton, TemplateType } from '../actions';

interface Props {
  config: SiteConfig;
}

const Renderer: React.FC<Props> = ({ config }) => {
  const { theme, sections, brandName, tagline, description, ctaPrimary, ctaSecondary } = config;
  const hero = sections.hero as { title?: string; subtitle?: string; badge?: string } | undefined;
  const todaysSpecial = sections.todaysSpecial as { title?: string; subtitle?: string; items?: Array<{ id: string; name: string; price: string; description: string; badge?: string }> } | undefined;
  const features = sections.features as { title?: string; subtitle?: string; items?: Array<{ id: string; title: string; description: string; icon: string }> } | undefined;
  const menu = sections.menu as { title?: string; subtitle?: string; categories?: Array<{ id: string; name: string; items?: Array<{ id: string; name: string; price: string; description: string }> }> } | undefined;
  const about = sections.about as { title?: string; description?: string; paragraphs?: string[]; founder?: { name: string; title: string; bio: string } } | undefined;
  const contact = sections.contact as { title?: string; subtitle?: string; address?: string; phone?: string; email?: string; hours?: Array<{ days: string; time: string }> } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&h=600&fit=crop');

  return (
    <div id="tpl-sweet-bakery" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'Fredoka', 'Nunito', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <TemplateType scope="tpl-sweet-bakery" heading="'Fredoka', 'Nunito', sans-serif" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20`, position: 'sticky', top: 0, backgroundColor: theme.background, zIndex: 100 }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.5px' }}>{brandName}</div>
        <div style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#menu" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Menu</a>
          <a href="#about" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Our Story</a>
          <a href="#contact" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Visit</a>
          <a href="#contact" className="tpl-btn" style={{ backgroundColor: theme.accent, color: '#fff', border: 'none', padding: '10px 24px', fontSize: 14, fontWeight: 600, borderRadius: 30, cursor: 'pointer', textDecoration: 'none', display: 'inline-block' }}>
            {ctaPrimary}
          </a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '60px 48px 0', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <div>
            {hero?.badge && (
              <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 16, backgroundColor: `${theme.accent}15`, padding: '8px 16px', borderRadius: 20, display: 'inline-block' }}>
                {hero.badge}
              </div>
            )}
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
              <SiteCtaButton config={config} label={ctaPrimary} className="tpl-btn" style={{ backgroundColor: theme.accent, color: '#fff', border: 'none', padding: '16px 36px', fontSize: 15, fontWeight: 600, borderRadius: 30 }} />
              <SiteCtaButton config={config} label={ctaSecondary} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.foreground, border: `1.5px solid ${theme.muted}60`, padding: '16px 36px', fontSize: 15, fontWeight: 600, borderRadius: 30 }} />
            </div>
          </div>
          <div style={{ width: '100%', height: 420, overflow: 'hidden', borderRadius: 24, position: 'relative' }}>
            <img src={heroImg} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {todaysSpecial && (
        <section id="todays-special" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1104, margin: '48px auto 0', backgroundColor: `${theme.accent}08`, borderRadius: 24 }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Today's Special</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{todaysSpecial.title}</h2>
            {todaysSpecial.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{todaysSpecial.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
            {todaysSpecial.items?.map((item) => (
              <div key={item.id} className="tpl-card" style={{ padding: 32, borderRadius: 20, backgroundColor: '#fff', border: `1px solid ${theme.muted}15`, position: 'relative' }}>
                {item.badge && (
                  <div style={{ position: 'absolute', top: -12, right: 16, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: theme.accent, backgroundColor: `${theme.accent}15`, padding: '4px 12px', borderRadius: 12 }}>
                    {item.badge}
                  </div>
                )}
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{item.name}</h3>
                <div style={{ fontSize: 20, fontWeight: 700, color: theme.accent, marginBottom: 12 }}>${item.price}</div>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: theme.muted }}>{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {features && (
        <section id="features" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Why Sweet Dreams</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{features.title}</h2>
            {features.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{features.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28 }}>
            {features.items?.map((item) => (
              <div key={item.id} className="tpl-card" style={{ padding: 36, borderRadius: 20, backgroundColor: `${theme.muted}08`, border: `1px solid ${theme.muted}18`, textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, backgroundColor: `${theme.accent}15`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24', color: theme.accent, fontWeight: 700, fontSize: 24 }}>
                  {item.title.charAt(0)}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{item.title}</h3>
                <p style={{ fontSize: 14, lineHeight: 1.75, color: theme.muted }}>{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {menu && (
        <section id="menu" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Our Menu</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{menu.title}</h2>
            {menu.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{menu.subtitle}</p>}
          </div>
          {menu.categories?.map((cat) => (
            <div key={cat.id} style={{ marginBottom: 64 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24, color: theme.accent }}>{cat.name}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
                {cat.items?.map((item) => (
                  <div key={item.id} style={{ padding: 24, borderRadius: 16, backgroundColor: `${theme.muted}05`, border: `1px solid ${theme.muted}15` }}>
                    <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{item.name}</h4>
                    <div style={{ fontSize: 18, fontWeight: 700, color: theme.accent, marginBottom: 8 }}>${item.price}</div>
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: theme.muted }}>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {about && (
        <section id="about" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', backgroundColor: `${theme.muted}05`, borderRadius: 24 }}>
          <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Our Story</div>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 16 }}>{about.title}</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: theme.muted, marginBottom: 24 }}>{about.description}</p>
            {about.paragraphs?.map((p, i) => (
              <p key={i} style={{ fontSize: 16, lineHeight: 1.8, color: theme.muted, marginBottom: 16 }}>{p}</p>
            ))}
            {about.founder && (
              <div style={{ marginTop: 48, paddingTop: 32, borderTop: `1px solid ${theme.muted}20`, textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 8 }}>Founder</div>
                <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{about.founder.name}</h3>
                <div style={{ fontSize: 14, color: theme.muted, marginBottom: 16 }}>{about.founder.title}</div>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: theme.muted }}>{about.founder.bio}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {contact && (
        <section id="contact" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Visit Us</div>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 16 }}>{contact.subtitle}</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 32, flexWrap: 'wrap' }}>
            {contact.address && <span style={{ color: theme.muted }}>{contact.address}</span>}
            {contact.phone && <a href={`tel:${contact.phone}`} style={{ color: theme.accent, textDecoration: 'none' }}>{contact.phone}</a>}
            {contact.email && <a href={`mailto:${contact.email}`} style={{ color: theme.accent, textDecoration: 'none' }}>{contact.email}</a>}
          </div>
          {contact.hours && (
            <div style={{ marginTop: 48, textAlign: 'left', maxWidth: 400, margin: '48px auto 0' }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 24 }}>Hours</h3>
              {contact.hours.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px solid ${theme.muted}15` }}>
                  <span>{h.days}</span>
                  <span style={{ color: theme.muted }}>{h.time}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <footer style={{ padding: '48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 14 }}>
        © {new Date().getFullYear()} {brandName}. All rights reserved.
      </footer>
    </div>
  );
};

export default Renderer;
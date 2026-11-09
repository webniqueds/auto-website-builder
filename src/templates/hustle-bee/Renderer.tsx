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
  const about = sections.about as { title?: string; description?: string; stats?: Array<{ id: string; value: string; label: string }> } | undefined;
  const toolbox = sections.toolbox as { title?: string; subtitle?: string; items?: Array<{ id: string; name: string; category: string; icon: string }> } | undefined;
  const work = sections.work as { title?: string; subtitle?: string; items?: Array<{ id: string; title: string; category: string; description: string; tech: string[]; link: string }> } | undefined;
  const education = sections.education as { title?: string; items?: Array<{ id: string; degree: string; school: string; year: string; details: string }> } | undefined;
  const experience = sections.experience as { title?: string; items?: Array<{ id: string; role: string; company: string; period: string; description: string }> } | undefined;
  const contact = sections.contact as { title?: string; subtitle?: string; email?: string; socialLinks?: Array<{ platform: string; url: string }> } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=600&fit=crop');

  return (
    <div id="tpl-hustle-bee" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <TemplateType scope="tpl-hustle-bee" heading="'Space Grotesk', sans-serif" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20`, position: 'sticky', top: 0, backgroundColor: theme.background, zIndex: 100 }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: theme.accent }}>🐝</span>
          {brandName}
        </div>
        <div style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#about" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>About</a>
          <a href="#toolbox" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Toolbox</a>
          <a href="#work" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Work</a>
          <a href="#experience" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Experience</a>
          <a href="#contact" className="tpl-btn" style={{ backgroundColor: theme.accent, color: theme.background, border: 'none', padding: '10px 24px', fontSize: 14, fontWeight: 600, borderRadius: 30, cursor: 'pointer', textDecoration: 'none', display: 'inline-block' }}>
            {ctaPrimary}
          </a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '80px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <div>
            {hero?.badge && (
              <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 16, backgroundColor: `${theme.accent}15`, padding: '8px 16px', borderRadius: 20, display: 'inline-block' }}>
                {hero.badge}
              </div>
            )}
            <div style={{ fontSize: 14, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 16 }}>{tagline}</div>
            {hero?.title && (
              <h1 style={{ fontSize: 'clamp(42px, 6vw, 72px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-2px', marginBottom: 24 }}>
                {hero.title}
              </h1>
            )}
            {hero?.subtitle && (
              <p style={{ fontSize: 20, lineHeight: 1.6, maxWidth: 500, color: theme.muted, marginBottom: 36 }}>
                {hero.subtitle}
              </p>
            )}
            <div style={{ display: 'flex', gap: 16 }}>
              <SiteCtaButton config={config} label={ctaPrimary} className="tpl-btn" style={{ backgroundColor: theme.accent, color: theme.background, border: 'none', padding: '18px 40px', fontSize: 15, fontWeight: 700, borderRadius: 30 }} />
              <SiteCtaButton config={config} label={ctaSecondary} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.foreground, border: `2px solid ${theme.muted}40`, padding: '18px 40px', fontSize: 15, fontWeight: 700, borderRadius: 30 }} />
            </div>
          </div>
          <div style={{ width: '100%', height: 500, overflow: 'hidden', borderRadius: 24, position: 'relative' }}>
            <img src={heroImg} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {about && (
        <section id="about" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'start' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 16 }}>About Me</div>
              <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 24 }}>{about.title}</h2>
              <p style={{ fontSize: 18, lineHeight: 1.8, color: theme.muted, marginBottom: 32 }}>{about.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
                {about.stats?.map((stat) => (
                  <div key={stat.id} style={{ textAlign: 'center', padding: '24px 16px', backgroundColor: `${theme.accent}10`, borderRadius: 16, border: `1px solid ${theme.accent}20` }}>
                    <div style={{ fontSize: 'clamp(36px, 5vw, 48px)', fontWeight: 900, color: theme.accent, lineHeight: 1 }}>{stat.value}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: theme.muted, marginTop: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {toolbox && (
        <section id="toolbox" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Creative Toolbox</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 8 }}>{toolbox.title}</h2>
            {toolbox.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{toolbox.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {toolbox.items?.map((item) => (
              <div key={item.id} style={{ padding: 24, borderRadius: 16, backgroundColor: `${theme.muted}08`, border: `1px solid ${theme.muted}18`, textAlign: 'center', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                <div style={{ width: 56, height: 56, backgroundColor: `${theme.accent}15`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16', color: theme.accent, fontWeight: 700, fontSize: 20 }}>
                  {item.name.charAt(0)}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{item.name}</h3>
                <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: theme.muted }}>{item.category}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {work && (
        <section id="work" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', backgroundColor: `${theme.muted}05` }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Selected Work</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 8 }}>{work.title}</h2>
            {work.subtitle && <p style={{ fontSize: 16, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{work.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 28 }}>
            {work.items?.map((item) => (
              <a key={item.id} href={item.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: 32, borderRadius: 20, backgroundColor: '#fff', border: `1px solid ${theme.muted}15`, transition: 'transform 0.25s, box-shadow 0.25s' }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: theme.accent, backgroundColor: `${theme.accent}15`, padding: '4px 10px', borderRadius: 8 }}>{item.category}</span>
                    {item.tech.slice(0, 3).map((t) => (
                      <span key={t} style={{ fontSize: 10, fontWeight: 500, color: theme.muted, backgroundColor: `${theme.muted}15`, padding: '4px 8px', borderRadius: 6 }}>{t}</span>
                    ))}
                  </div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>{item.title}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: theme.muted }}>{item.description}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {education && (
        <section id="education" className="tpl-section" style={{ padding: '0 48px 100px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Education</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px' }}>{education.title}</h2>
          </div>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            {education.items?.map((item) => (
              <div key={item.id} style={{ padding: '32px 0', borderBottom: `1px solid ${theme.muted}15` }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{item.degree}</h3>
                <div style={{ fontSize: 15, color: theme.accent, marginBottom: 4 }}>{item.school} · {item.year}</div>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: theme.muted }}>{item.details}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {experience && (
        <section id="experience" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', backgroundColor: `${theme.muted}05` }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Experience</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px' }}>{experience.title}</h2>
          </div>
          <div style={{ maxWidth: 800, margin: '0 auto' }}>
            {experience.items?.map((item) => (
              <div key={item.id} style={{ padding: '32px 0', borderBottom: `1px solid ${theme.muted}15` }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{item.role}</h3>
                <div style={{ fontSize: 15, color: theme.accent, marginBottom: 4 }}>{item.company} · {item.period}</div>
                <p style={{ fontSize: 15, lineHeight: 1.7, color: theme.muted, marginTop: 12 }}>{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {contact && (
        <section id="contact" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 12 }}>Let's Work Together</div>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 16 }}>{contact.subtitle}</h2>
          <p style={{ fontSize: 18, lineHeight: 1.7, color: theme.muted, maxWidth: 500, margin: '0 auto 48px' }}>{description}</p>
          <a href={`mailto:${contact.email}`} style={{ fontSize: 24, fontWeight: 700, color: theme.accent, textDecoration: 'none', display: 'inline-block', marginBottom: 32 }}>
            {contact.email}
          </a>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
            {contact.socialLinks?.map((link) => (
              <a key={link.platform} href={link.url} target="_blank" rel="noreferrer" style={{ color: theme.muted, fontSize: 14, fontWeight: 500, textDecoration: 'none', transition: 'color 0.2s' }}>
                {link.platform}
              </a>
            ))}
          </div>
        </section>
      )}

      <footer style={{ padding: '48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 14 }}>
        © {new Date().getFullYear()} {brandName}. Built with 🐝
      </footer>
    </div>
  );
};

export default Renderer;
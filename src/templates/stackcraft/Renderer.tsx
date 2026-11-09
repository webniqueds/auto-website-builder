import React from 'react';
import { SiteConfig } from '../../types';
import { getSectionImage } from '../../lib/images';
import { SiteCtaButton, TemplateType } from '../actions';

interface Props {
  config: SiteConfig;
}

const Renderer: React.FC<Props> = ({ config }) => {
  const { theme, sections, brandName, tagline, description, ctaPrimary, ctaSecondary } = config;
  const hero = sections.hero as { title?: string; subtitle?: string; codeBlock?: string } | undefined;
  const skills = sections.skills as { title?: string; subtitle?: string; categories?: Array<{ id: string; name: string; items?: Array<{ id: string; name: string; level: number }> }> } | undefined;
  const stack = sections.stack as { title?: string; subtitle?: string; items?: Array<{ id: string; name: string; category: string; icon: string }>; contributionGrid?: { total: number; longestStreak: number; currentStreak: number } } | undefined;
  const projects = sections.projects as { title?: string; subtitle?: string; items?: Array<{ id: string; name: string; description: string; tech: string[]; link: string }> } | undefined;
  const timeline = sections.timeline as { title?: string; subtitle?: string; items?: Array<{ id: string; role: string; company: string; period: string; description: string; side: string }> } | undefined;
  const contact = sections.contact as { title?: string; subtitle?: string; email?: string; socialLinks?: Array<{ platform: string; url: string }> } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=600&fit=crop');

  return (
    <div id="tpl-stackcraft" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
      <TemplateType scope="tpl-stackcraft" heading="'Space Grotesk', sans-serif" mono="'JetBrains Mono', monospace" />
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.muted}20`, position: 'sticky', top: 0, backgroundColor: 'rgba(13,13,13,0.95)', backdropFilter: 'blur(10px)', zIndex: 100 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: theme.accent }}>⌘</span>
          {brandName}
        </div>
        <div style={{ display: 'flex', gap: 32, fontSize: 13, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <a href="#skills" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Skills</a>
          <a href="#stack" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Stack</a>
          <a href="#projects" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Projects</a>
          <a href="#timeline" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>Experience</a>
          <a href="#contact" className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.accent, border: `1px solid ${theme.accent}`, padding: '8px 20px', fontSize: 12, fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', borderRadius: 4, cursor: 'pointer', textDecoration: 'none', display: 'inline-block' }}>
            {ctaPrimary}
          </a>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '80px 48px', maxWidth: 1400, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'start' }}>
        <div style={{ paddingRight: 48 }}>
          <pre style={{ fontSize: 14, lineHeight: 1.7, color: theme.muted, backgroundColor: 'rgba(255,255,255,0.02)', border: `1px solid ${theme.muted}15`, borderRadius: 8, padding: 32, overflow: 'auto', fontFamily: 'inherit', whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
{hero?.codeBlock || `const engineer = {
  name: "Alex Chen",
  role: "Senior Full-Stack Engineer",
  focus: ["Distributed Systems", "Developer Experience", "Platform Engineering"],
  stack: {
    languages: ["TypeScript", "Go", "Rust", "Python"],
    frontend: ["React", "Next.js", "Tailwind", "tRPC"],
    backend: ["Node.js", "Go", "PostgreSQL", "Redis", "Kafka"],
    infra: ["Kubernetes", "AWS", "Terraform", "Prometheus"]
  },
  philosophy: "Write code that explains itself. Build systems that heal themselves."
};`}
          </pre>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 16, textTransform: 'uppercase' }}>Senior Full-Stack Engineer</div>
          {hero?.title && (
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-1.5px', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>
              {hero.title}
            </h1>
          )}
          {hero?.subtitle && (
            <p style={{ fontSize: 18, lineHeight: 1.7, maxWidth: 400, color: theme.muted, marginBottom: 32, fontFamily: "'Space Grotesk', sans-serif" }}>
              {hero.subtitle}
            </p>
          )}
          <div style={{ display: 'flex', gap: 16 }}>
            <SiteCtaButton config={config} label={ctaPrimary} className="tpl-btn" style={{ backgroundColor: theme.accent, color: theme.background, border: 'none', padding: '14px 32px', fontSize: 13, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', borderRadius: 4 }} />
            <SiteCtaButton config={config} label={ctaSecondary} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.accent, border: `1px solid ${theme.accent}`, padding: '14px 32px', fontSize: 13, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', borderRadius: 4 }} />
          </div>
        </div>
      </section>

      {skills && (
        <section id="skills" className="tpl-section" style={{ padding: '80px 48px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Core Competencies</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{skills.title}</h2>
            {skills.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500 }}>{skills.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {skills.categories?.map((cat) => (
              <div key={cat.id}>
                <h3 style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: theme.accent, marginBottom: 24 }}>{cat.name}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {cat.items?.map((item) => (
                    <div key={item.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: theme.accent }}>{item.level}%</span>
                      </div>
                      <div style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${item.level}%`, height: '100%', backgroundColor: theme.accent, borderRadius: 3, transition: 'width 1s ease-out' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {stack && (
        <section id="stack" className="tpl-section" style={{ padding: '0 48px 80px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 48, flexWrap: 'wrap', gap: 32 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Tech Stack</div>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px' }}>{stack.title}</h2>
              {stack.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500, marginTop: 8 }}>{stack.subtitle}</p>}
            </div>
            {stack.contributionGrid && (
              <div style={{ display: 'flex', gap: 48, padding: 24, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 8, border: `1px solid ${theme.muted}15` }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: theme.accent }}>{stack.contributionGrid.total}</div>
                  <div style={{ fontSize: 11, color: theme.muted, textTransform: 'uppercase', letterSpacing: '1px' }}>Total Contributions</div>
                </div>
                <div style={{ borderLeft: `1px solid ${theme.muted}20`, borderRight: `1px solid ${theme.muted}20`, paddingLeft: 48, paddingRight: 48, textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: theme.accent }}>{stack.contributionGrid.longestStreak}</div>
                  <div style={{ fontSize: 11, color: theme.muted, textTransform: 'uppercase', letterSpacing: '1px' }}>Longest Streak</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: theme.accent }}>{stack.contributionGrid.currentStreak}</div>
                  <div style={{ fontSize: 11, color: theme.muted, textTransform: 'uppercase', letterSpacing: '1px' }}>Current Streak</div>
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {stack.items?.map((item) => (
              <div key={item.id} style={{ padding: 24, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.02)', border: `1px solid ${theme.muted}15`, textAlign: 'center', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                <div style={{ width: 48, height: 48, backgroundColor: `${theme.accent}15`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16', color: theme.accent, fontWeight: 700, fontSize: 18 }}>
                  {item.name.charAt(0)}
                </div>
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{item.name}</h3>
                <span style={{ fontSize: 11, color: theme.muted, textTransform: 'uppercase', letterSpacing: '1px' }}>{item.category}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {projects && (
        <section id="projects" className="tpl-section" style={{ padding: '80px 48px', maxWidth: 1400, margin: '0 auto', backgroundColor: 'rgba(255,255,255,0.02)' }}>
          <div style={{ marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Featured Projects</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{projects.title}</h2>
            {projects.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500 }}>{projects.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {projects.items?.map((item) => (
              <a key={item.id} href={item.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: 28, borderRadius: 8, backgroundColor: '#0D0D0D', border: `1px solid ${theme.muted}15`, transition: 'transform 0.25s, box-shadow 0.25s', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{item.name}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: theme.muted, marginBottom: 20, flex: 1 }}>{item.description}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {item.tech.map((t) => (
                      <span key={t} style={{ fontSize: 11, fontWeight: 500, color: theme.accent, backgroundColor: `${theme.accent}15`, padding: '4px 10px', borderRadius: 4 }}>{t}</span>
                    ))}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {timeline && (
        <section id="timeline" className="tpl-section" style={{ padding: '0 48px 80px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Experience</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{timeline.title}</h2>
            {timeline.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{timeline.subtitle}</p>}
          </div>
          <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative' }}>
            <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, backgroundColor: theme.muted, transform: 'translateX(-50%)' }} />
            {timeline.items?.map((item, i) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 48, position: 'relative' }}>
                <div style={{ width: '50%', padding: '0 32px', textAlign: item.side === 'right' ? 'left' : 'right' }}>
                  {item.side === 'right' ? (
                    <>
                      <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{item.role}</h3>
                      <div style={{ fontSize: 13, color: theme.accent, marginBottom: 4 }}>{item.company} · {item.period}</div>
                      <p style={{ fontSize: 14, lineHeight: 1.7, color: theme.muted }}>{item.description}</p>
                    </>
                  ) : (
                    <>
                      <div style={{ textAlign: 'right' }}>
                        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{item.role}</h3>
                        <div style={{ fontSize: 13, color: theme.accent, marginBottom: 4 }}>{item.company} · {item.period}</div>
                        <p style={{ fontSize: 14, lineHeight: 1.7, color: theme.muted }}>{item.description}</p>
                      </div>
                    </>
                  )}
                </div>
                <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', width: 16, height: 16, borderRadius: '50%', backgroundColor: theme.accent, border: `3px solid ${theme.background}`, zIndex: 1 }} />
                <div style={{ width: '50%', padding: '0 32px', textAlign: item.side === 'right' ? 'right' : 'left' }}>
                  {item.side === 'left' ? (
                    <>
                      <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{item.role}</h3>
                      <div style={{ fontSize: 13, color: theme.accent, marginBottom: 4 }}>{item.company} · {item.period}</div>
                      <p style={{ fontSize: 14, lineHeight: 1.7, color: theme.muted }}>{item.description}</p>
                    </>
                  ) : (
                    <>
                      <div style={{ textAlign: 'left' }}>
                        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{item.role}</h3>
                        <div style={{ fontSize: 13, color: theme.accent, marginBottom: 4 }}>{item.company} · {item.period}</div>
                        <p style={{ fontSize: 14, lineHeight: 1.7, color: theme.muted }}>{item.description}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {contact && (
        <section id="contact" className="tpl-section" style={{ padding: '100px 48px', maxWidth: 900, margin: '0 auto', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 8, border: `1px solid ${theme.muted}15` }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Let's Build Something</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 16 }}>{contact.subtitle}</h2>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: theme.muted, maxWidth: 500, margin: '0 auto 48px' }}>{description}</p>
          <a href={`mailto:${contact.email}`} style={{ fontSize: 20, fontWeight: 700, color: theme.accent, textDecoration: 'none', display: 'inline-block', marginBottom: 32 }}>
            {contact.email}
          </a>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
            {contact.socialLinks?.map((link) => (
              <a key={link.platform} href={link.url} target="_blank" rel="noreferrer" style={{ color: theme.muted, fontSize: 13, fontWeight: 500, textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '1px', transition: 'color 0.2s' }}>
                {link.platform}
              </a>
            ))}
          </div>
        </section>
      )}

      <footer style={{ padding: '32px 48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase' }}>
        CODE WITH INTENT · SHIP WITH PRIDE · {brandName}
      </footer>
    </div>
  );
};

export default Renderer;
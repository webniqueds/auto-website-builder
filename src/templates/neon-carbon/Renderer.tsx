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
  const analytics = sections.analytics as { title?: string; subtitle?: string; items?: Array<{ id: string; label: string; value: string; trend: string; trendUp: boolean }> } | undefined;
  const eventFeed = sections.eventFeed as { title?: string; subtitle?: string; events?: Array<{ id: string; time: string; type: string; message: string; status: string }> } | undefined;
  const videoPlayer = sections.videoPlayer as { title?: string; subtitle?: string; duration?: string } | undefined;
  const download = sections.download as { title?: string; subtitle?: string; features?: string[]; primaryButton?: string; secondaryButton?: string } | undefined;
  const consoleSection = sections.console as { title?: string; subtitle?: string; uptime?: string; logs?: string[] } | undefined;

  const heroImg = getSectionImage(config, 'hero', 0, 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=600&fit=crop');

  const statusColor = (status: string) => {
    switch (status) {
      case 'success': return '#00FF88';
      case 'warning': return '#FFB800';
      case 'info': return '#00FFFF';
      default: return theme.muted;
    }
  };

  return (
    <div id="tpl-neon-carbon" style={{ backgroundColor: theme.background, color: theme.foreground, minHeight: '100vh', fontFamily: "'JetBrains Mono', 'Fira Code', monospace", overflowX: 'hidden' }}>
      <TemplateType scope="tpl-neon-carbon" heading="'Orbitron', sans-serif" mono="'JetBrains Mono', monospace" />
      <style>{`
        #tpl-neon-carbon::before {
          content: '';
          position: fixed;
          inset: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,255,0.02) 2px, rgba(0,255,255,0.02) 4px);
          pointer-events: none;
          z-index: 1000;
        }
      `}</style>
      <nav style={{ padding: '16px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.accent}30`, position: 'sticky', top: 0, backgroundColor: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(10px)', zIndex: 100 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '2px', color: theme.accent, textShadow: `0 0 10px ${theme.accent}` }}>{brandName}</div>
        <div style={{ display: 'flex', gap: 32, fontSize: 13, fontWeight: 500, color: theme.muted, alignItems: 'center' }}>
          <span style={{ color: '#00FF88' }}>●</span>
          <span>SYSTEM ONLINE</span>
          <span style={{ color: theme.accent }}>UPTIME: 14d 6h</span>
        </div>
      </nav>

      <section className="tpl-hero" style={{ padding: '80px 48px', maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', maxWidth: 800, margin: '0 auto' }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '4px', color: theme.accent, marginBottom: 16, textShadow: `0 0 20px ${theme.accent}` }}>
            {hero?.badge || 'NEON CARBON v3.2.1'}
          </div>
          {hero?.title && (
            <h1 style={{ fontSize: 'clamp(48px, 8vw, 96px)', fontWeight: 900, lineHeight: 1, letterSpacing: '-3px', marginBottom: 24, color: theme.accent, textShadow: `0 0 30px ${theme.accent}` }}>
              {hero.title}
            </h1>
          )}
          {hero?.subtitle && (
            <p style={{ fontSize: 18, lineHeight: 1.7, maxWidth: 600, margin: '0 auto 48px', color: theme.muted }}>
              {hero.subtitle}
            </p>
          )}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <SiteCtaButton config={config} label={ctaPrimary} className="tpl-btn" style={{ backgroundColor: theme.accent, color: theme.background, border: 'none', padding: '16px 48px', fontSize: 14, fontWeight: 700, letterSpacing: '2px', borderRadius: 4, textTransform: 'uppercase', boxShadow: `0 0 30px ${theme.accent}60` }} />
            <SiteCtaButton config={config} label={ctaSecondary} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.accent, border: `2px solid ${theme.accent}`, padding: '16px 48px', fontSize: 14, fontWeight: 700, letterSpacing: '2px', borderRadius: 4, textTransform: 'uppercase' }} />
          </div>
        </div>
      </section>

      {analytics && (
        <section className="tpl-section" style={{ padding: '80px 48px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 56 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Real-Time Metrics</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{analytics.title}</h2>
            {analytics.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500 }}>{analytics.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 20 }}>
            {analytics.items?.map((item) => (
              <div key={item.id} style={{ padding: 28, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.02)', border: `1px solid ${theme.muted}20`, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${theme.accent}, ${item.trendUp ? '#00FF88' : '#FF4444'})` }} />
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1px', color: theme.muted, marginBottom: 12, textTransform: 'uppercase' }}>{item.label}</div>
                <div style={{ fontSize: 'clamp(28px, 4vw, 36px)', fontWeight: 900, letterSpacing: '-1px', marginBottom: 8, color: theme.accent, textShadow: `0 0 20px ${theme.accent}60` }}>
                  {item.value}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: item.trendUp ? '#00FF88' : '#FF4444', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{item.trendUp ? '▲' : '▼'}</span>
                  <span>{item.trend}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {eventFeed && (
        <section className="tpl-section" style={{ padding: '0 48px 80px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Live Event Feed</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{eventFeed.title}</h2>
            {eventFeed.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500 }}>{eventFeed.subtitle}</p>}
          </div>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 12, border: `1px solid ${theme.muted}20`, overflow: 'hidden' }}>
            {eventFeed.events?.map((event) => (
              <div key={event.id} style={{ display: 'grid', gridTemplateColumns: '80px 80px 1fr', gap: 16, padding: '16px 24', borderBottom: `1px solid ${theme.muted}15`, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: theme.muted, fontFamily: 'monospace' }}>{event.time}</span>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: statusColor(event.status), textShadow: `0 0 10px ${statusColor(event.status)}40` }}>
                  [{event.type.toUpperCase()}]
                </span>
                <span style={{ fontSize: 13, color: theme.foreground }}>{event.message}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {videoPlayer && (
        <section className="tpl-section" style={{ padding: '80px 48px', maxWidth: 1400, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Product Walkthrough</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{videoPlayer.title}</h2>
          {videoPlayer.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500, margin: '0 auto 32px' }}>{videoPlayer.subtitle}</p>}
          <div style={{ width: '100%', maxWidth: 960, height: 480, margin: '0 auto', borderRadius: 8, backgroundColor: '#000', border: `1px solid ${theme.accent}30`, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
              <div style={{ width: 80, height: 80, border: `3px solid ${theme.accent}`, borderRadius: '50%', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: 14, color: theme.muted }}>Click to play • {videoPlayer.duration}</span>
            </div>
            <style>{`
              @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
          </div>
        </section>
      )}

      {download && (
        <section className="tpl-section" style={{ padding: '80px 48px', maxWidth: 1200, margin: '0 auto', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 16, border: `1px solid ${theme.accent}30` }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>Download</div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px', marginBottom: 8 }}>{download.title}</h2>
            {download.subtitle && <p style={{ fontSize: 14, color: theme.muted, maxWidth: 500, margin: '0 auto' }}>{download.subtitle}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 48 }}>
            {download.features?.map((feature, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: 20, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 8, border: `1px solid ${theme.muted}15` }}>
                <span style={{ fontSize: 20, color: theme.accent, flexShrink: 0 }}>✓</span>
                <span style={{ fontSize: 13, lineHeight: 1.6 }}>{feature}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <SiteCtaButton config={config} label={download.primaryButton} className="tpl-btn" style={{ backgroundColor: theme.accent, color: theme.background, border: 'none', padding: '16px 48px', fontSize: 14, fontWeight: 700, letterSpacing: '2px', borderRadius: 4, textTransform: 'uppercase' }} />
            <SiteCtaButton config={config} label={download.secondaryButton} className="tpl-btn" style={{ backgroundColor: 'transparent', color: theme.accent, border: `2px solid ${theme.accent}`, padding: '16px 48px', fontSize: 14, fontWeight: 700, letterSpacing: '2px', borderRadius: 4, textTransform: 'uppercase' }} />
          </div>
        </section>
      )}

      {consoleSection && (
        <section className="tpl-section" style={{ padding: '0 48px 80px', maxWidth: 1400, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '3px', color: theme.accent, marginBottom: 12, textTransform: 'uppercase' }}>System Console</div>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, letterSpacing: '-1px' }}>{consoleSection.title}</h2>
            </div>
            <div style={{ fontSize: 13, color: '#00FF88', fontFamily: 'monospace' }}>UPTIME: {consoleSection.uptime}</div>
          </div>
          <div style={{ backgroundColor: '#000', borderRadius: 8, border: `1px solid ${theme.muted}20`, padding: 24, fontFamily: 'monospace', fontSize: 13, lineHeight: 2 }}>
            {consoleSection.logs?.map((log, i) => (
              <div key={i} style={{ color: log.startsWith('[OK]') ? '#00FF88' : log.startsWith('[INFO]') ? theme.accent : theme.muted }}>
                {log}
              </div>
            ))}
            <div style={{ marginTop: 16, color: theme.accent, animation: 'blink 1s infinite' }}>
              root@neon-carbon:~$ _
            </div>
            <style>{`
              @keyframes blink { 50% { opacity: 0; } }
            `}</style>
          </div>
        </section>
      )}

      <footer style={{ padding: '32px 48px', textAlign: 'center', borderTop: `1px solid ${theme.muted}15`, color: theme.muted, fontSize: 12, letterSpacing: '2px' }}>
        MIT LICENSE · ZERO DEPENDENCIES · BUILT FOR DEVELOPERS
      </footer>
    </div>
  );
};

export default Renderer;
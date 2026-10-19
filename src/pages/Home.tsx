import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  PenTool,
  Images,
  Download,
  ShieldCheck,
  Zap,
  ArrowRight,
  Check,
  MousePointerClick,
  Layers,
  FileText,
  MapPin,
} from 'lucide-react';
import { getAllTemplates } from '../templates/index';
import LiveTemplateThumb from '../components/LiveTemplateThumb';

/**
 * Product home page.
 *
 * Everything above the fold is one idea - describe your business, get a real
 * site - and everything below it answers the objections in order: how it
 * works, what it does, what it looks like, what it costs, and finally a call
 * to action. The section order mirrors how someone actually evaluates a
 * builder, so the page can be read end to end without a menu.
 */

const STATS = [
  { value: '15', label: 'Distinct templates' },
  { value: '4', label: 'Pipeline agents' },
  { value: '60s', label: 'To your first site' },
  { value: '1', label: 'Free site, no card' },
];

const AGENTS = [
  {
    icon: FileText,
    step: '01',
    name: 'Parser',
    tagline: 'Reads what you actually wrote',
    body: 'Paste your brief in any shape — labelled fields, paragraphs, a wall of pasted text with no line breaks. The parser pulls out your headline, call-to-action, services, testimonials and contact details, and flags the placeholders you left unfilled.',
    detail: 'No AI call. Costs nothing, returns instantly.',
  },
  {
    icon: PenTool,
    step: '02',
    name: 'Writer',
    tagline: 'Writes only what is missing',
    body: 'The model sees your extracted schema and the template, and writes only the connective copy it still needs. Your own words are treated as source material and reproduced exactly — never paraphrased, never shortened.',
    detail: 'Short output, so it never times out.',
  },
  {
    icon: MapPin,
    step: '03',
    name: 'Placer',
    tagline: 'Puts every word and photo in the right slot',
    body: 'Content is mapped onto the template’s real field paths and photos are attached by key, so a testimonial lands in testimonials and a hero image lands in the hero — not two sections later.',
    detail: 'Runs even if the model fails, so your content survives.',
  },
];

const FEATURES = [
  {
    icon: MousePointerClick,
    title: 'Edit text where you see it',
    body: 'Turn on editing and click any headline, paragraph or price on the page itself. Type, and it saves.',
  },
  {
    icon: Images,
    title: 'Swap any photo',
    body: 'Upload your own images, or let the builder find niche-accurate photography for every slot in the layout.',
  },
  {
    icon: Download,
    title: 'Download real HTML',
    body: 'One self-contained file with inlined CSS and responsive breakpoints. No framework, no build step, host it anywhere.',
  },
  {
    icon: Layers,
    title: 'Fifteen real templates',
    body: 'Each one is a genuinely different design — its own type pairing, layout rhythm and section structure. Not one template recoloured fifteen times.',
  },
  {
    icon: Zap,
    title: 'Version history',
    body: 'Every regeneration is kept. Compare versions and roll back to any earlier build in one click.',
  },
  {
    icon: ShieldCheck,
    title: 'Your data stays yours',
    body: 'Sign in to keep projects across devices. Export your site and host it on your own domain.',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Pick a template',
    body: 'Preview any of fifteen designs at full size before you commit to one.',
  },
  {
    n: '02',
    title: 'Describe your business',
    body: 'Answer three questions, or paste your whole brief in one go. The parser handles the rest.',
  },
  {
    n: '03',
    title: 'Build, tweak, download',
    body: 'Your site is generated in under a minute. Edit anything, then export it as a single HTML file.',
  },
];

function Section({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`border-t border-[var(--app-border)] ${className}`}>
      <div className="mx-auto max-w-6xl px-6">{children}</div>
    </section>
  );
}

export default function Home() {
  const templates = getAllTemplates();
  const showcase = templates.slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(70% 60% at 50% -10%, rgba(247,154,27,0.16) 0%, rgba(247,154,27,0) 60%), radial-gradient(50% 40% at 90% 10%, rgba(59,130,246,0.10) 0%, rgba(59,130,246,0) 60%)',
          }}
        />
        <div className="mx-auto max-w-5xl px-6 pb-20 pt-20 text-center sm:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--app-border)] bg-white px-4 py-1.5 text-xs font-medium text-[var(--app-muted)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#F79A1B]" />
            A WB Roots product · built in India
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-4xl font-medium leading-[1.06] tracking-tight sm:text-5xl md:text-6xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            Describe your business.
            <br />
            Get a website you actually own.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[var(--app-muted)] sm:text-lg"
          >
            Paste a brief, pick a template, and get a complete site — real copy for
            your niche, the right photos in the right places, and code you can
            download and host anywhere.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <Link to="/" className="btn-primary">
              <Sparkles size={15} />
              Build my site free
            </Link>
            <Link to="/pricing" className="btn-secondary">
              See pricing
            </Link>
          </motion.div>

          <p className="mt-4 text-xs text-[var(--app-muted)]">
            One free site, no card required.
          </p>

          {/* Live template strip */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3"
          >
            {showcase.map((t) => (
              <Link
                key={t.metadata.id}
                to={`/template/${t.metadata.id}`}
                className="group overflow-hidden rounded-xl border border-[var(--app-border)] bg-white text-left shadow-sm transition-shadow hover:shadow-lg"
              >
                <div
                  className="pointer-events-none overflow-hidden"
                  style={{ background: t.metadata.theme.background }}
                >
                  <LiveTemplateThumb
                    templateId={t.metadata.id}
                    width={320}
                    height={210}
                  />
                </div>
                <div className="px-3 py-2">
                  <div className="text-xs font-semibold tracking-tight">
                    {t.metadata.name}
                  </div>
                  <div className="truncate text-[10px] uppercase tracking-wide text-[var(--app-muted)]">
                    {t.metadata.category}
                  </div>
                </div>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ---------------- STATS ---------------- */}
      <Section className="bg-[var(--app-surface)]">
        <div className="grid grid-cols-2 gap-px overflow-hidden border-y border-[var(--app-border)] sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="px-6 py-8 text-center">
              <div
                className="text-3xl font-semibold tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {s.value}
              </div>
              <div className="mt-1 text-[11px] uppercase tracking-wide text-[var(--app-muted)]">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <Section id="how" className="py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-editorial)' }}>
            Three steps, about a minute
          </h2>
          <p className="mt-4 text-base text-[var(--app-muted)]">
            No design skills, no code, no agency retainer.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-7"
            >
              <div
                className="text-xs font-bold tracking-widest text-[#F79A1B]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {s.n}
              </div>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--app-muted)]">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ---------------- AGENTS ---------------- */}
      <Section id="agents" className="bg-[#0B0B0C] py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-white/60">
            <Sparkles size={12} />
            Under the hood
          </div>
          <h2 className="text-3xl font-medium tracking-tight text-white sm:text-4xl" style={{ fontFamily: 'var(--font-editorial)' }}>
            Four agents, one job each
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60">
            Most generators ask one model to do everything, then guess where the
            results belong. Splitting the work is what keeps your content accurate.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {AGENTS.map((a, i) => (
            <motion.div
              key={a.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F79A1B]/15 text-[#F79A1B]">
                  <a.icon size={18} />
                </span>
                <span className="text-xs font-bold tracking-widest text-white/25">{a.step}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">{a.name}</h3>
              <p className="mt-1 text-sm text-[#F79A1B]">{a.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{a.body}</p>
              <p className="mt-4 border-t border-white/10 pt-4 text-xs text-white/40">{a.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Fourth agent: images, running in parallel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="mt-5 grid gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-7 md:grid-cols-[auto_1fr_auto] md:items-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B82F6]/15 text-[#60A5FA]">
            <Images size={18} />
          </span>
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-white">
              Photo finder <span className="text-sm font-normal text-white/40">· runs alongside the writer</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Searches the web for photography that matches your actual niche,
              crop by crop. Because it runs at the same time as the writer instead
              of after it, it adds no extra wait to your build.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-white/50">
            {['Hero crop', 'Card crop', 'Team crop', 'Served over a CDN'].map((t) => (
              <span key={t} className="rounded-full border border-white/10 px-2.5 py-1">
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </Section>

      {/* ---------------- FEATURES ---------------- */}
      <Section id="features" className="py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-editorial)' }}>
            Everything you need to launch
          </h2>
          <p className="mt-4 text-base text-[var(--app-muted)]">
            A complete starting point — design, copy, imagery and export included.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-6 transition-shadow hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F79A1B]/10 text-[#B45309]">
                <f.icon size={18} strokeWidth={1.8} />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--app-muted)]">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ---------------- TEMPLATES ---------------- */}
      <Section id="templates" className="bg-[var(--app-surface)] py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-editorial)' }}>
              Fifteen genuinely different designs
            </h2>
            <p className="mt-4 max-w-xl text-base text-[var(--app-muted)]">
              Each template has its own type pairing, layout rhythm and section
              structure — so the choice is a real one, not a colour swatch.
            </p>
          </div>
          <Link to="/" className="btn-secondary">
            Browse all templates
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.slice(0, 6).map((t) => (
            <Link
              key={t.metadata.id}
              to={`/template/${t.metadata.id}`}
              className="group overflow-hidden rounded-2xl border border-[var(--app-border)] bg-white transition-shadow hover:shadow-lg"
            >
              <div
                className="pointer-events-none overflow-hidden"
                style={{ background: t.metadata.theme.background }}
              >
                <LiveTemplateThumb templateId={t.metadata.id} width={380} height={240} />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold tracking-tight">{t.metadata.name}</h3>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--app-muted)]">
                    {t.metadata.category.split('/')[0]?.trim()}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.metadata.style.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--app-bg)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--app-muted)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* ---------------- PRICING TEASER ---------------- */}
      <Section id="pricing" className="py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-editorial)' }}>
              Start free. Upgrade only when you need to.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--app-muted)]">
              Everyone gets one complete website without entering a card. Create a
              free account to build more, and add credits whenever you run out.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                'One free site, no card required',
                'Free account keeps projects across devices',
                'Credits top up on demand, never expire',
                'Download your code on any paid plan',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span className="text-[var(--app-muted)]">{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/pricing" className="btn-primary mt-8">
              View plans
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Live pipeline card */}
          <div className="rounded-2xl border border-[var(--app-border)] bg-[#0B0B0C] p-7">
            <div className="mb-5 text-xs font-semibold uppercase tracking-wider text-white/40">
              Your build, step by step
            </div>
            <div className="space-y-4">
              {[
                { label: 'Parsing your brief', detail: 'Headline, services, testimonials, contact', ms: '9ms', done: true },
                { label: 'Finding photos', detail: 'Niche-matched, cropped per slot', ms: 'parallel', done: true },
                { label: 'Writing your copy', detail: 'Only the words that are missing', ms: '~3s', done: true },
                { label: 'Placing content', detail: 'Every field and image in position', ms: '2ms', done: true },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium text-white">{row.label}</span>
                      <span className="shrink-0 font-mono text-[11px] text-white/35">{row.ms}</span>
                    </div>
                    <p className="text-xs text-white/45">{row.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 border-t border-white/10 pt-5 text-xs text-white/35">
              The parser and placer never use the model, so your content survives
              even if the writer is slow or unavailable.
            </div>
          </div>
        </div>
      </Section>

      {/* ---------------- FINAL CTA ---------------- */}
      <Section className="bg-[var(--app-surface)] py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-editorial)' }}>
            Your next website is one paragraph away
          </h2>
          <p className="mt-4 text-base text-[var(--app-muted)]">
            Pick a template, describe your business, and have a site you can edit
            and download in about a minute.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/" className="btn-primary">
              <Sparkles size={15} />
              Start building free
            </Link>
            <Link to="/projects" className="btn-secondary">
              My projects
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
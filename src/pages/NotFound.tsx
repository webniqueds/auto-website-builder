import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { getAllTemplates } from '../templates/index';

/**
 * Shown for any URL that does not match a route.
 *
 * Without this the router renders nothing at all, which looks exactly like a
 * button that does not work. It also offers the destinations people are
 * actually trying to reach, so a stale bookmark is not a dead end.
 */
export default function NotFound() {
  const location = useLocation();
  const templates = getAllTemplates();
  const suggestions = templates.slice(0, 6);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-lg"
      >
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--app-surface)] border border-[var(--app-border)]">
          <Compass size={20} className="text-[var(--app-muted)]" />
        </div>
        <h1
          className="mb-2 text-2xl font-medium tracking-tight sm:text-3xl"
          style={{ fontFamily: 'var(--font-editorial)' }}
        >
          We couldn't find that page
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-[var(--app-muted)]">
          <code className="rounded bg-[var(--app-surface)] px-1.5 py-0.5 text-[12px]">
            {location.pathname}
          </code>{' '}
          doesn't exist. It may have been moved, or the link may be out of date.
        </p>

        <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
          <Link to="/" className="btn-primary">
            Browse templates
          </Link>
          <Link to="/projects" className="btn-secondary">
            My projects
          </Link>
          <Link to="/pricing" className="btn-secondary">
            Pricing
          </Link>
        </div>

        <div className="border-t border-[var(--app-border)] pt-6">
          <p className="mb-3 text-[11px] uppercase tracking-wider text-[var(--app-muted)]">
            Or start from a template
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {suggestions.map((t) => (
              <Link
                key={t.metadata.id}
                to={`/template/${t.metadata.id}`}
                className="rounded-full border border-[var(--app-border)] px-3 py-1.5 text-xs font-medium text-[var(--app-muted)] transition-colors hover:border-[var(--app-fg)] hover:text-[var(--app-fg)]"
              >
                {t.metadata.name}
              </Link>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
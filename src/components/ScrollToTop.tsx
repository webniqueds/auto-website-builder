import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Returns the window to the top on navigation.
 *
 * Without this, opening a template from the gallery lands mid-page: the
 * landing page is scrolled down to the template grid, the browser keeps that
 * scroll offset across the client-side route change, and the visitor arrives
 * partway through the preview instead of at the top of it.
 *
 * Only the vertical offset is reset. Horizontal scroll is left alone so a
 * deliberately scrolled sideways carousel survives the navigation.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // The browser's own scroll restoration runs after the location change, so
    // the reset is deferred to the next frame to win that race.
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: window.scrollX, behavior: 'auto' });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
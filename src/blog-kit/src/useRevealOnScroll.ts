import { useEffect, type RefObject } from 'react';

/** Most gaps in the stagger (the 0.09s gap itself is the animation-delay in blog.css). */
const MAX_STEPS = 10;

/**
 * Pops in every `[data-reveal]` element under `rootRef` the first time it scrolls
 * into view (adds the `revealed` class once, then stops watching it). Elements that
 * enter together are staggered in page order, so they arrive one at a time.
 * The CSS lives in styles/blog.css.
 */
export function useRevealOnScroll(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('revealed'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      const entering = entries
        .filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      entering.forEach((el, i) => {
        el.style.setProperty('--reveal-i', String(Math.min(i, MAX_STEPS)));
        el.classList.add('revealed');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootRef]);
}

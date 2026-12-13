/** True when the user asked their system for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scroll effects need IntersectionObserver; without it (or with reduced motion) content shows immediately. */
export function canAnimateOnScroll(): boolean {
  return !prefersReducedMotion() && typeof window.IntersectionObserver === 'function'
}

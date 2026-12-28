import gsap from 'gsap';
import { useEffect } from 'react';

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Run GSAP animations safely inside a scoped context with automatic cleanup
 * and automatic `prefers-reduced-motion` respect.
 */
export function useGsapMotion(scopeRef, animate, deps = []) {
  useEffect(() => {
    const scope = scopeRef?.current;
    if (!scope || prefersReducedMotion()) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      animate(gsap, scope);
    }, scope);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

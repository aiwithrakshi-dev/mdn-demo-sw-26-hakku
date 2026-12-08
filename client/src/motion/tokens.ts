/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

export const MOTION = {
  duration: {
    xs: 0.1,
    sm: 0.18,
    md: 0.3,
    lg: 0.5,
    hero: 0.95,
  },
  ease: {
    enter: 'power3.out',
    exit: 'power2.in',
    settle: 'back.out(1.4)',
  },
  stagger: 0.04,
  maxStaggerItems: 12,
  offsetY: 12,
} as const;

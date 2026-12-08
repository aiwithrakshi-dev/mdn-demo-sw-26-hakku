/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MOTION } from './tokens';

gsap.registerPlugin(useGSAP);

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className = '', delay = 0, y = MOTION.offsetY }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!ref.current) return;
        gsap.from(ref.current, {
          opacity: 0,
          y,
          duration: MOTION.duration.md,
          delay,
          ease: MOTION.ease.enter,
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  itemSelector?: string;
}

export function Stagger({ children, className = '', itemSelector = '[data-stagger-item]' }: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!ref.current) return;
        const items = Array.from(ref.current.querySelectorAll(itemSelector)).slice(0, MOTION.maxStaggerItems);
        if (items.length === 0) return;
        gsap.from(items, {
          opacity: 0,
          y: MOTION.offsetY,
          duration: MOTION.duration.md,
          stagger: MOTION.stagger,
          ease: MOTION.ease.enter,
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function useCountTo(target: number, duration = MOTION.duration.lg) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || target <= 0) {
      setDisplay(target);
      return;
    }
    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: target,
      duration,
      ease: MOTION.ease.enter,
      onUpdate: () => setDisplay(Math.round(obj.val)),
    });
    return () => {
      tween.kill();
    };
  }, [target, duration]);

  return display;
}

'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import w from './workspace.module.css';

gsap.registerPlugin(useGSAP);

export function PageMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useGSAP(
    () => {
      if (
        typeof window !== 'undefined' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        root.current
      ) {
        gsap.fromTo(
          root.current,
          { opacity: 0.35, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.24,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }
    },
    { scope: root, dependencies: [path], revertOnUpdate: true }
  );

  return (
    <section data-portal-content className={w.main} ref={root}>
      {children}
    </section>
  );
}

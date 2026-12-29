"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP);

export function PublicPage({
  children,
  className = "",
  scroll = true,
}: {
  children: ReactNode;
  className?: string;
  scroll?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!rootRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = rootRef.current?.querySelectorAll("[data-enter]");
        if (!items || !items.length) return;
        gsap.fromTo(
          items,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.075,
            delay: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  useEffect(() => {
    if (!scroll) return;
    const wrapper = scrollRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const query = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
    );
    let lenis: Lenis | null = null;
    let ticker: ((time: number) => void) | null = null;

    const start = () => {
      if (lenis || !query.matches) return;
      try {
        lenis = new Lenis({
          wrapper,
          content,
          duration: 0.9,
          smoothWheel: true,
          syncTouch: false,
        });
        ticker = (time: number) => {
          lenis?.raf(time * 1000);
        };
        gsap.ticker.add(ticker);
      } catch {
        lenis = null;
        ticker = null;
      }
    };

    const stop = () => {
      if (ticker) gsap.ticker.remove(ticker);
      ticker = null;
      lenis?.destroy();
      lenis = null;
    };

    start();
    const onChange = () => {
      if (query.matches) start();
      else stop();
    };
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
      stop();
    };
  }, [scroll]);

  return (
    <div ref={rootRef} className={`oh-page ${className}`}>
      <div
        ref={scrollRef}
        className="oh-page-scroll"
        data-lenis-wrapper={scroll ? "" : undefined}
      >
        <div ref={contentRef} className="oh-page-inner">
          {children}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

export function GlowCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--oh-mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--oh-my", `${event.clientY - rect.top}px`);
  }

  return (
    <div ref={ref} className={`oh-glow-card ${className}`} onPointerMove={handleMove}>
      {children}
    </div>
  );
}

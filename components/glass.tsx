"use client";
import {
  useRef,
  useEffect,
  type ReactNode,
  type HTMLAttributes,
  type PointerEvent,
} from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: "light" | "dark" | "interactive" | "static";
};
function Surface({
  children,
  className = "",
  variant = "interactive",
  ...props
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<number>(0);
  const reduced = useReducedMotion();
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(e: PointerEvent<HTMLDivElement>) {
    if (
      variant === "static" ||
      reduced ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches
    )
      return;
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    const x = e.clientX,
      y = e.clientY;
    frame.current = requestAnimationFrame(() => {
      if (!ref.current) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${x - r.left}px`);
      el.style.setProperty("--mouse-y", `${y - r.top}px`);
      el.style.setProperty(
        "--tilt-x",
        `${(-(y - r.top - r.height / 2) / r.height) * 5}deg`,
      );
      el.style.setProperty(
        "--tilt-y",
        `${((x - r.left - r.width / 2) / r.width) * 5}deg`,
      );
    });
  }
  function reset() {
    cancelAnimationFrame(frame.current);
    ref.current?.style.setProperty("--tilt-x", "0deg");
    ref.current?.style.setProperty("--tilt-y", "0deg");
  }
  return (
    <div
      {...props}
      ref={ref}
      className={`liquid-glass glass-${variant} ${className}`}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
    </div>
  );
}
export function LiquidGlassCard(props: Props) {
  return (
    <Surface {...props} className={`glass-card ${props.className || ""}`} />
  );
}
export function GlassPanel(props: Props) {
  return (
    <Surface {...props} className={`glass-panel ${props.className || ""}`} />
  );
}
export function GlassNavigation(props: Props) {
  return (
    <div className={`glass-navigation ${props.className || ""}`}>
      {props.children}
    </div>
  );
}
export function GlassButton({
  children,
  href,
  className = "",
  ...props
}: HTMLMotionProps<"a"> & { href: string }) {
  const reduced = useReducedMotion();
  const [x, y] = [useRef(0), useRef(0)];
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <motion.a
      {...props}
      ref={ref}
      href={href}
      className={`glass-button ${className}`}
      onPointerMove={(e) => {
        if (reduced || !matchMedia("(hover:hover) and (pointer:fine)").matches)
          return;
        const r = e.currentTarget.getBoundingClientRect();
        x.current = (e.clientX - r.left - r.width / 2) * 0.045;
        y.current = (e.clientY - r.top - r.height / 2) * 0.07;
        e.currentTarget.style.setProperty("--magnet-x", `${x.current}px`);
        e.currentTarget.style.setProperty("--magnet-y", `${y.current}px`);
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--magnet-x", "0px");
        e.currentTarget.style.setProperty("--magnet-y", "0px");
      }}
    >
      {children}
    </motion.a>
  );
}
export function AmbientBackground() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      el.classList.toggle("is-inview", e.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="ambient-background" aria-hidden="true">
      <span />
      <span />
    </div>
  );
}

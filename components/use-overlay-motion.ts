"use client";
import { useCallback, useEffect, useRef, type RefObject } from "react";
/** Native top-layer semantics stay active until the exit animation finishes. */
export function useOverlayMotion<T extends HTMLElement>(
  ref: RefObject<T | null>,
) {
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (query.matches) animation.current?.finish();
    };
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
      animation.current?.cancel();
    };
  }, []);
  const reveal = useCallback(
    (origin?: HTMLElement | null) => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const el = ref.current;
      if (!el) return;
      animation.current?.cancel();
      closing.current = false;
      delete el.dataset.closing;
      const r = el.getBoundingClientRect(),
        o = origin?.getBoundingClientRect();
      const x = o
        ? Math.max(
            -45,
            Math.min(45, o.left + o.width / 2 - r.left - r.width / 2),
          )
        : 0;
      const y = o
        ? Math.max(
            -35,
            Math.min(35, o.top + o.height / 2 - r.top - r.height / 2),
          )
        : 12;
      animation.current = el.animate(
        reduced
          ? [{ opacity: 0.5 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: `translate(${x}px,${y}px) scale(.94)` },
              { opacity: 1, transform: "translate(0,0) scale(1)" },
            ],
        { duration: reduced ? 100 : 360, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    },
    [ref],
  );
  const dismiss = useCallback(
    (commit: () => void) => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const el = ref.current;
      if (!el || closing.current) return;
      closing.current = true;
      const current = getComputedStyle(el);
      const opacity = current.opacity,
        transform = current.transform;
      animation.current?.cancel();
      el.dataset.closing = "true";
      const exit = el.animate(
        [
          { opacity, transform },
          {
            opacity: 0,
            transform: reduced ? transform : "translateY(8px) scale(.98)",
          },
        ],
        {
          duration: reduced ? 80 : 180,
          easing: "cubic-bezier(.4,0,1,1)",
          fill: "forwards",
        },
      );
      animation.current = exit;
      exit.finished
        .then(() => {
          commit();
          exit.cancel();
          closing.current = false;
          delete el.dataset.closing;
        })
        .catch(() => {});
    },
    [ref],
  );
  return { reveal, dismiss };
}

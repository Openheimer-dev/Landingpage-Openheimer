"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import { useI18n } from "@/lib/i18n/context";
import { OhNavbar } from "./oh-navbar";
import { OhFooter } from "./oh-footer";
import { FloatingWhatsApp } from "./floating-whatsapp";
import { PublicNavContext } from "./nav-context";

const LOADER_KEY = "oh_loader_seen_v1";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function OhLoader() {
  const { t } = useI18n();
  const [phase, setPhase] = useState<"active" | "revealing" | "hidden">(
    "active",
  );
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(LOADER_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      const skipTimer = window.setTimeout(() => setPhase("hidden"), 0);
      return () => window.clearTimeout(skipTimer);
    }

    let cancelled = false;
    let finished = false;
    let display = 8;
    let hideTimer = 0;
    let removeLoadListener: (() => void) | undefined;
    const checks = {
      image: false,
      fonts: false,
      load: document.readyState === "complete",
      scene: false,
    };
    const startedAt = performance.now();

    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      setProgress(100);
      setPhase("revealing");
      try {
        window.sessionStorage.setItem(LOADER_KEY, "1");
      } catch {
        /* sessionStorage unavailable: loader still completes */
      }
      hideTimer = window.setTimeout(() => {
        if (!cancelled) setPhase("hidden");
      }, 780);
    };

    const image = new window.Image();
    image.onload = () => {
      checks.image = true;
    };
    image.onerror = () => {
      checks.image = true;
    };
    image.src = "/brand/openheimer-simbolo-areia.svg";

    if (!checks.load) {
      const onLoad = () => {
        checks.load = true;
      };
      window.addEventListener("load", onLoad, { once: true });
      removeLoadListener = () => window.removeEventListener("load", onLoad);
    }

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          checks.fonts = true;
        })
        .catch(() => {
          checks.fonts = true;
        });
    } else {
      checks.fonts = true;
    }

    const onScene = () => {
      checks.scene = true;
    };
    window.addEventListener("oh:scene-ready", onScene, { once: true });
    const sceneTimer = window.setTimeout(() => {
      checks.scene = true;
    }, 1100);

    const targetProgress = () => {
      const target =
        10 +
        (checks.image ? 22 : 0) +
        (checks.fonts ? 22 : 0) +
        (checks.load ? 20 : 0) +
        (checks.scene ? 18 : 0);
      return Math.min(96, target);
    };

    const interval = window.setInterval(() => {
      if (cancelled || finished) return;
      const elapsed = performance.now() - startedAt;
      const target = targetProgress();
      display += (target - display) * 0.18;
      setProgress(Math.min(96, display));
      if ((elapsed >= 900 && target >= 92) || elapsed >= 3000) {
        finish();
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.clearTimeout(sceneTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("oh:scene-ready", onScene);
      removeLoadListener?.();
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      className={`oh-loader ${phase === "revealing" ? "is-revealing" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={t.loader.label}
    >
      <div className="oh-loader-stage" aria-hidden="true">
        <div className="oh-loader-rings">
          <span />
          <span />
          <span />
        </div>
        <div className="oh-loader-mark">
          <Image
            src="/brand/openheimer-simbolo-areia.svg"
            alt=""
            width={88}
            height={88}
            priority
          />
        </div>
      </div>
      <div className="oh-loader-meta" aria-hidden="true">
        <span>{progress >= 100 ? t.loader.ready : t.loader.loading}</span>
        <strong>{String(Math.round(progress)).padStart(3, "0")}%</strong>
      </div>
      <div className="oh-loader-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.min(1, progress / 100)})` }} />
      </div>
    </div>
  );
}

function SearchWatcher({ onSearchChange }: { onSearchChange: () => void }) {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  useEffect(() => {
    onSearchChange();
  }, [key, onSearchChange]);

  return null;
}

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { t } = useI18n();
  const overlayRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef(false);
  const exitingRef = useRef(false);
  const safetyRef = useRef<number | null>(null);
  const fallbackRef = useRef<number | null>(null);

  const clearSafety = () => {
    if (safetyRef.current !== null) {
      window.clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
    if (fallbackRef.current !== null) {
      window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
  };

  const runExit = useCallback(() => {
    if (!pendingRef.current || exitingRef.current || !overlayRef.current) {
      return;
    }
    exitingRef.current = true;
    const overlay = overlayRef.current;
    if (safetyRef.current !== null) {
      window.clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
    if (fallbackRef.current !== null) {
      window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
    const rings = overlay.querySelectorAll<HTMLElement>(".oh-transition-ring");
    const mark = overlay.querySelector<HTMLElement>(".oh-transition-mark");
    gsap.killTweensOf([overlay, ...Array.from(rings), mark].filter(Boolean));

    const timeline = gsap.timeline({
      onComplete: () => {
        pendingRef.current = false;
        exitingRef.current = false;
        gsap.set(overlay, { autoAlpha: 0, pointerEvents: "none" });
      },
    });
    timeline
      .to(rings, {
        scale: 9,
        opacity: 0,
        duration: 0.62,
        stagger: 0.04,
        ease: "power2.in",
      })
      .to(
        mark,
        { scale: 1.7, opacity: 0, duration: 0.48, ease: "power2.in" },
        0,
      )
      .to(overlay, { autoAlpha: 0, duration: 0.36 }, 0.26);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (pendingRef.current) return;
      const target = new URL(href, window.location.origin);
      const destination = `${target.pathname}${target.search}${target.hash}`;

      if (prefersReducedMotion() || !overlayRef.current) {
        router.push(destination);
        return;
      }

      const overlay = overlayRef.current;
      const rings = overlay.querySelectorAll<HTMLElement>(".oh-transition-ring");
      const mark = overlay.querySelector<HTMLElement>(".oh-transition-mark");
      pendingRef.current = true;
      exitingRef.current = false;
      gsap.killTweensOf([overlay, ...Array.from(rings), mark].filter(Boolean));
      gsap.set(overlay, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(rings, { scale: 0.16, opacity: 0 });
      if (mark) gsap.set(mark, { scale: 0.72, opacity: 0 });

      const timeline = gsap.timeline();
      timeline
        .to(rings, {
          scale: 1,
          opacity: 1,
          duration: 0.36,
          stagger: 0.06,
          ease: "power3.out",
        })
        .to(
          mark,
          { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" },
          0.08,
        )
        .add(() => {
          router.push(destination);
          clearSafety();
          fallbackRef.current = window.setTimeout(() => {
            runExit();
          }, 700);
        }, 0.4);

      clearSafety();
      safetyRef.current = window.setTimeout(() => {
        runExit();
      }, 2200);
    },
    [router, runExit],
  );

  useEffect(() => {
    runExit();
    window.scrollTo(0, 0);
  }, [pathname, runExit]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const element = event.target as Element | null;
      const anchor = element?.closest?.("a");
      if (!anchor || !anchor.closest(".oh-public")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      const raw = anchor.getAttribute("href");
      if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return;
      const url = new URL(raw, window.location.href);
      if (
        url.pathname.startsWith("/cliente") ||
        url.pathname.startsWith("/admin") ||
        url.pathname.startsWith("/api")
      ) {
        return;
      }
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      navigate(raw);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  useEffect(() => () => clearSafety(), []);

  const contextValue = useMemo(() => ({ navigate }), [navigate]);

  return (
    <PublicNavContext.Provider value={contextValue}>
      <div className="oh-public">
        <OhLoader />
        <OhNavbar />
        <div
          ref={overlayRef}
          className="oh-transition"
          aria-hidden="true"
        >
          <span className="oh-transition-ring" />
          <span className="oh-transition-ring" />
          <span className="oh-transition-mark">
            <Image
              src="/brand/openheimer-simbolo-areia.svg"
              alt=""
              width={72}
              height={72}
            />
          </span>
        </div>
        <Suspense fallback={null}>
          <SearchWatcher onSearchChange={runExit} />
        </Suspense>
        <span className="oh-sr-only" role="status" aria-live="polite">
          {t.transition.label}
        </span>
        <main id="conteudo" className="oh-main">
          <div key={pathname} className="oh-route-view">
            {children}
          </div>
        </main>
        <OhFooter />
        <FloatingWhatsApp />
      </div>
    </PublicNavContext.Provider>
  );
}

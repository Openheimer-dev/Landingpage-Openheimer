"use client";

import {
  useCallback,
  useEffect,
  useSyncExternalStore,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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

  // Já viu o loader nesta sessão: não mostra de novo (nem pisca em
  // recarregamentos, nem aparece em trocas de página).
  const seenBefore = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return window.sessionStorage.getItem(LOADER_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );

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

  if (phase === "hidden" || (seenBefore && phase === "active")) return null;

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


export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();

  // Navegação client-side direta, sem overlay de transição: clicar num
  // item do header troca só o conteúdo (header/footer ficam montados),
  // sem recarregar a página e sem tela de carregamento. Os <Link> do
  // Next já fazem isso; este navigate cobre o seletor de idioma.
  const navigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const contextValue = useMemo(() => ({ navigate }), [navigate]);

  return (
    <PublicNavContext.Provider value={contextValue}>
      <div className="oh-public">
        <OhLoader />
        <OhNavbar />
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

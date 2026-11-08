"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Globe, Check, ChevronDown } from "lucide-react";
import { useLocale, useTranslation } from "@/lib/i18n/context";
import { supportedLocales, localeLabels, type Locale } from "@/lib/i18n/config";

function setLocaleCookie(locale: string) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export function LanguageSwitcher({
  variant = "dropdown",
  className = "",
  onSelect,
}: {
  variant?: "dropdown" | "inline";
  className?: string;
  onSelect?: () => void;
}) {
  const currentLocale = useLocale();
  const t = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const selectLocale = (targetLocale: Locale) => {
    if (targetLocale === currentLocale) {
      setOpen(false);
      onSelect?.();
      return;
    }

    // 1. Persist in cookie (1 year expiry)
    setLocaleCookie(targetLocale);

    // 2. Compute target pathname without locale prefix
    // e.g. /pt-br/portfolio -> /portfolio, /en -> /
    const cleanPath =
      pathname.replace(/^\/(pt-br|en|es|fr-ca)(\/|$)/i, "/") || "/";
    const targetUrl = `/${targetLocale}${cleanPath === "/" ? "" : cleanPath}`;

    // Preserve query & fragment hash
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";

    setOpen(false);
    onSelect?.();
    router.push(`${targetUrl}${search}${hash}`);
  };

  if (variant === "inline") {
    return (
      <div
        className={`mobile-lang-picker ${className}`}
        role="group"
        aria-label={t.languageSwitcher.label}
      >
        <span className="mobile-lang-title">
          <Globe size={15} aria-hidden="true" />
          {t.languageSwitcher.label}
        </span>
        <div className="mobile-lang-options">
          {supportedLocales.map((loc) => {
            const isSelected = loc === currentLocale;
            const meta = localeLabels[loc];
            return (
              <button
                key={loc}
                type="button"
                className={`mobile-lang-btn ${isSelected ? "selected" : ""}`}
                aria-pressed={isSelected}
                onClick={() => selectLocale(loc)}
              >
                <span className="lang-flag">{meta.flag}</span>
                <span className="lang-name">{meta.name}</span>
                {isSelected && (
                  <Check size={14} className="lang-check" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Desktop dropdown variant
  const currentMeta = localeLabels[currentLocale] || localeLabels["pt-br"];

  return (
    <div
      ref={containerRef}
      className={`lang-switcher-dropdown ${className} ${open ? "is-open" : ""}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className="lang-switcher-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.languageSwitcher.label}: ${currentMeta.nativeName}`}
        onClick={() => setOpen(!open)}
      >
        <Globe size={16} aria-hidden="true" />
        <span className="lang-current-code">
          {currentLocale.toUpperCase()}
        </span>
        <ChevronDown
          size={13}
          className={`lang-chevron ${open ? "rotated" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          className="lang-dropdown-menu"
          role="listbox"
          aria-label={t.languageSwitcher.label}
        >
          {supportedLocales.map((loc) => {
            const isSelected = loc === currentLocale;
            const meta = localeLabels[loc];
            return (
              <li key={loc} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`lang-menu-item ${isSelected ? "is-active" : ""}`}
                  onClick={() => selectLocale(loc)}
                >
                  <span className="lang-flag">{meta.flag}</span>
                  <span className="lang-label">{meta.nativeName}</span>
                  {isSelected && (
                    <Check
                      size={15}
                      className="lang-check"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

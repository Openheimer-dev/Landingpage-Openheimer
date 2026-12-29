"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import {
  localeLabels,
  supportedLocales,
  type Locale,
} from "@/lib/i18n/config";
import { usePublicNav } from "./nav-context";

function storeLocale(locale: string) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export function OhLanguageSwitcher({
  variant = "dropdown",
  onSelect,
}: {
  variant?: "dropdown" | "inline";
  onSelect?: () => void;
}) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const { navigate } = usePublicNav();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectLocale = (target: Locale) => {
    setOpen(false);
    onSelect?.();
    if (target === locale) return;
    storeLocale(target);
    const cleanPath =
      pathname.replace(/^\/(pt-br|en|es|fr-ca)(\/|$)/i, "/") || "/";
    const targetPath = `/${target}${cleanPath === "/" ? "" : cleanPath}`;
    const search =
      typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    navigate(`${targetPath}${search}${hash}`);
  };

  if (variant === "inline") {
    return (
      <div
        className="oh-lang-inline"
        role="group"
        aria-label={t.languageSwitcher.label}
      >
        <span className="oh-lang-inline-label">
          <Globe size={15} aria-hidden="true" />
          {t.languageSwitcher.label}
        </span>
        <div className="oh-lang-inline-options">
          {supportedLocales.map((loc) => {
            const selected = loc === locale;
            const meta = localeLabels[loc];
            return (
              <button
                key={loc}
                type="button"
                className={`oh-lang-inline-btn ${selected ? "is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => selectLocale(loc)}
              >
                <span className="oh-lang-code">{meta.shortLabel}</span>
                <span>{meta.nativeName}</span>
                {selected && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const current = localeLabels[locale] || localeLabels["pt-br"];

  return (
    <div
      ref={containerRef}
      className={`oh-lang ${open ? "is-open" : ""}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className="oh-lang-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.languageSwitcher.label}: ${current.nativeName}`}
        onClick={() => setOpen((value) => !value)}
      >
        <Globe size={15} aria-hidden="true" />
        <span>{current.shortLabel}</span>
        <ChevronDown
          size={13}
          className="oh-lang-chevron"
          aria-hidden="true"
        />
      </button>
      <ul
        className="oh-lang-menu"
        role="listbox"
        aria-label={t.languageSwitcher.label}
        hidden={!open}
      >
        {supportedLocales.map((loc) => {
          const selected = loc === locale;
          const meta = localeLabels[loc];
          return (
            <li key={loc} role="none">
              <button
                type="button"
                role="option"
                aria-selected={selected}
                className={`oh-lang-option ${selected ? "is-selected" : ""}`}
                onClick={() => selectLocale(loc)}
              >
                <span className="oh-lang-code">{meta.shortLabel}</span>
                <span>{meta.nativeName}</span>
                {selected && <Check size={14} aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

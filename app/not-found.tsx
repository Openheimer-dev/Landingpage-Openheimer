"use client";

import { useSyncExternalStore } from "react";
import { NotFoundView } from "./not-found-view";
import { isSupportedLocale, type Locale } from "@/lib/i18n/config";

const subscribe = () => () => {};
const serverLocale = (): Locale => "pt-br";
const browserLocale = (): Locale => {
  const segment = window.location.pathname.split("/")[1]?.toLowerCase();
  if (segment && isSupportedLocale(segment)) return segment;
  const cookie = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)?.[1];
  return cookie && isSupportedLocale(cookie) ? cookie : "pt-br";
};

export default function NotFound() {
  const locale = useSyncExternalStore(subscribe, browserLocale, serverLocale);
  return <NotFoundView locale={locale} />;
}

import { cookies } from "next/headers";
import { defaultLocale, isSupportedLocale, type Locale } from "./config";

export async function getStoredLocale(): Promise<Locale | null> {
  const store = await cookies();
  const value = store.get("NEXT_LOCALE")?.value?.toLowerCase();
  return value && isSupportedLocale(value) ? value : null;
}

export async function getRequestLocale(): Promise<Locale> {
  return (await getStoredLocale()) || defaultLocale;
}

"use client";

import { useEffect } from "react";
import { getFirebaseApp, initializeFirebaseAnalytics } from "@/lib/firebase/client";

export function FirebaseSetup() {
  useEffect(() => {
    getFirebaseApp();
    void initializeFirebaseAnalytics().catch(() => {
      // Browser restrictions or unavailable analytics must not interrupt the site.
      console.warn("Firebase Analytics indisponível neste navegador.");
    });
  }, []);
  return null;
}

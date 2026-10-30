"use client";

import { getApp, getApps, initializeApp } from "firebase/app";

// Public Firebase Web configuration. Authorization belongs in Auth and Security Rules.
const firebaseConfig = {
  apiKey: "AIzaSyCEVD8xqRpxB_Gh7iGDeHFkqDie_77iTXs",
  authDomain: "openpage-49620.firebaseapp.com",
  projectId: "openpage-49620",
  storageBucket: "openpage-49620.firebasestorage.app",
  messagingSenderId: "90756006275",
  appId: "1:90756006275:web:22ad12a8b427496ce636b6",
  measurementId: "G-DT7JNQ0QJP",
};

export function getFirebaseApp() {
  return getApps().some((app) => app.name === "[DEFAULT]")
    ? getApp()
    : initializeApp(firebaseConfig);
}

let analyticsPromise: Promise<import("firebase/analytics").Analytics | null> | undefined;

export function initializeFirebaseAnalytics() {
  if (typeof window === "undefined") return Promise.resolve(null);
  analyticsPromise ??= import("firebase/analytics").then(async ({ isSupported, getAnalytics }) => {
    if (!(await isSupported())) return null;
    return getAnalytics(getFirebaseApp());
  });
  return analyticsPromise;
}

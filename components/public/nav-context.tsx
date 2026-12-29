"use client";

import { createContext, useContext } from "react";

type PublicNavContextValue = {
  navigate: (href: string) => void;
};

export const PublicNavContext = createContext<PublicNavContextValue>({
  navigate: (href: string) => {
    if (typeof window !== "undefined") window.location.href = href;
  },
});

export function usePublicNav() {
  return useContext(PublicNavContext);
}

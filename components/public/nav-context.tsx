"use client";

import { createContext, useContext } from "react";

type PublicNavContextValue = {
  navigate: (href: string) => void;
};

/**
 * O PublicShell fornece o navigate real (router.push do Next, sem reload).
 * O padrão é no-op de propósito: nada aqui deve forçar recarregamento
 * completo da página (window.location) numa troca de aba/idioma.
 */
export const PublicNavContext = createContext<PublicNavContextValue>({
  navigate: () => {},
});

export function usePublicNav() {
  return useContext(PublicNavContext);
}

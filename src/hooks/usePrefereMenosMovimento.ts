"use client";

import { useSyncExternalStore } from "react";

const CONSULTA = "(prefers-reduced-motion: reduce)";

function inscrever(aoMudar: () => void) {
  const midia = window.matchMedia(CONSULTA);
  midia.addEventListener("change", aoMudar);
  return () => midia.removeEventListener("change", aoMudar);
}

/**
 * true quando o sistema pede menos animação.
 * No servidor e durante a hidratação devolve false, igual ao HTML gerado no servidor;
 * só depois atualiza com o valor real. Isso evita erro de hidratação
 * (o useReducedMotion do motion lê o valor real já no primeiro render).
 */
export function usePrefereMenosMovimento() {
  return useSyncExternalStore(
    inscrever,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  );
}

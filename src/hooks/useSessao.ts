"use client";

import { useMemo, useSyncExternalStore } from "react";
import { decodificarToken, inscrever, lerToken } from "@/lib/auth";

/** Sessão atual (CPF, perfis e expiração) lida do cookie do token. */
export function useSessao() {
  const token = useSyncExternalStore(inscrever, lerToken, () => null);
  return useMemo(() => (token ? decodificarToken(token) : null), [token]);
}

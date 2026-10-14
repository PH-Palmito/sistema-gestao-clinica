"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";

type Props = {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  descricao?: string;
  largura?: "sm" | "lg";
  children: ReactNode;
};

/** Painel lateral que desliza da direita (formulários e confirmações). */
export function Modal({ aberto, aoFechar, titulo, descricao, largura = "lg", children }: Props) {
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, aoFechar]);

  return (
    <AnimatePresence>
      {aberto ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            className="absolute inset-0 bg-rail/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={aoFechar}
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            className={`relative flex h-full w-full flex-col bg-paper shadow-2xl ${largura === "lg" ? "max-w-2xl" : "max-w-md"}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">{titulo}</h2>
                {descricao ? <p className="mt-1 text-sm text-ink-soft">{descricao}</p> : null}
              </div>
              <button
                onClick={aoFechar}
                className="rounded-lg p-2 text-ink-soft hover:bg-pine-wash hover:text-pine"
                aria-label="Fechar"
              >
                <X className="size-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
          </motion.section>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

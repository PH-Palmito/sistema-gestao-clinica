import type { ReactNode } from "react";

export function EmptyState({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <p className="font-display text-xl font-semibold">{titulo}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{texto}</p>
      {acao ? <div className="mt-6 flex justify-center">{acao}</div> : null}
    </div>
  );
}

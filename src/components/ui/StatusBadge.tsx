import clsx from "clsx";

export function StatusBadge({ ativo }: { ativo: boolean | null }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
        ativo ? "bg-pine-wash text-pine" : "bg-amber-wash text-amber-ink",
      )}
    >
      <span className={clsx("size-1.5 rounded-full", ativo ? "bg-pine" : "bg-amber")} aria-hidden />
      {ativo ? "Ativa" : "Inativa"}
    </span>
  );
}

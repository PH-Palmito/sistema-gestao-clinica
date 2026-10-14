import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type Variante = "primario" | "secundario" | "perigo" | "fantasma";

const estilos: Record<Variante, string> = {
  primario: "bg-pine text-white hover:bg-pine-strong dark:text-rail",
  secundario: "bg-surface text-ink border border-line hover:border-pine hover:text-pine",
  perigo: "bg-danger text-white hover:opacity-90 dark:text-rail",
  fantasma: "text-ink-soft hover:bg-pine-wash hover:text-pine",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  carregando?: boolean;
};

export function Button({ variante = "primario", carregando, className, children, disabled, ...props }: Props) {
  return (
    <button
      {...props}
      disabled={disabled || carregando}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-60",
        estilos[variante],
        className,
      )}
    >
      {carregando ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

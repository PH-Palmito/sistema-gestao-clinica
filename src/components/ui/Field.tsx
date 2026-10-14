import clsx from "clsx";
import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

const campoBase =
  "w-full rounded-lg border bg-surface px-3 py-2.5 text-ink placeholder:text-ink-soft/60 transition-colors " +
  "focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  rotulo: string;
  erro?: string;
  dica?: string;
};

/** Campo de texto com rótulo, dica e mensagem de erro (compatível com react-hook-form). */
export const Field = forwardRef<HTMLInputElement, InputProps>(function Field(
  { rotulo, erro, dica, className, required, ...props },
  ref,
) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">
        {rotulo}
        {required ? <span className="text-ink-soft font-normal"> (obrigatório)</span> : null}
      </label>
      <input
        ref={ref}
        id={id}
        aria-invalid={!!erro}
        aria-describedby={erro || dica ? `${id}-msg` : undefined}
        className={clsx(campoBase, erro ? "border-danger" : "border-line")}
        {...props}
      />
      {erro || dica ? (
        <p id={`${id}-msg`} className={clsx("mt-1 text-xs", erro ? "text-danger" : "text-ink-soft")}>
          {erro ?? dica}
        </p>
      ) : null}
    </div>
  );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { rotulo: string; erro?: string };

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaProps>(function TextArea(
  { rotulo, erro, className, ...props },
  ref,
) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">
        {rotulo}
      </label>
      <textarea
        ref={ref}
        id={id}
        rows={3}
        aria-invalid={!!erro}
        className={clsx(campoBase, "resize-y", erro ? "border-danger" : "border-line")}
        {...props}
      />
      {erro ? <p className="mt-1 text-xs text-danger">{erro}</p> : null}
    </div>
  );
});

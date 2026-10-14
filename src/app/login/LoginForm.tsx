"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { formatarCpf, somenteDigitos } from "@/lib/format";
import { entrar } from "@/services/auth";

const esquema = z.object({
  cpf: z.string().transform(somenteDigitos).pipe(z.string().length(11, "Informe os 11 dígitos do CPF")),
  senha: z.string().min(1, "Informe a senha"),
});

type Entrada = z.input<typeof esquema>;
type Saida = z.output<typeof esquema>;

export function LoginForm() {
  const router = useRouter();
  const expirou = useSearchParams().get("expirou") === "1";
  const [erro, setErro] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Entrada, unknown, Saida>({ resolver: zodResolver(esquema) });

  async function aoEnviar(dados: Saida) {
    setErro(null);
    try {
      await entrar(dados);
      router.replace("/painel");
    } catch (e) {
      setErro(
        e instanceof ApiError && e.status === 401
          ? "CPF ou senha incorretos. Confira os dados e tente de novo."
          : e instanceof Error
            ? e.message
            : "Não foi possível entrar.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(aoEnviar)} className="w-full max-w-sm" noValidate>
      <h2 className="font-display text-3xl font-semibold tracking-tight">Entrar</h2>
      <p className="mt-2 text-ink-soft">Use o CPF e a senha cadastrados pela administração.</p>

      {expirou && !erro ? (
        <p className="mt-6 rounded-lg bg-amber-wash px-4 py-3 text-sm text-amber-ink">
          Sua sessão expirou depois de 15 minutos. Entre novamente para continuar.
        </p>
      ) : null}

      <div className="mt-8 space-y-5">
        <Field
          rotulo="CPF"
          inputMode="numeric"
          autoComplete="username"
          placeholder="000.000.000-00"
          erro={errors.cpf?.message}
          {...register("cpf", {
            onChange: (e) => setValue("cpf", formatarCpf(somenteDigitos(e.target.value).slice(0, 11))),
          })}
        />
        <Field
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          erro={errors.senha?.message}
          {...register("senha")}
        />
      </div>

      <AnimatePresence>
        {erro ? (
          <motion.p
            role="alert"
            className="mt-5 rounded-lg bg-danger-wash px-4 py-3 text-sm text-danger"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [8, -6, 4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {erro}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <Button type="submit" carregando={isSubmitting} className="mt-8 w-full py-3 text-base">
        Entrar
      </Button>
    </form>
  );
}

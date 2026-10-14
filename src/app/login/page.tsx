import type { Metadata } from "next";
import { Suspense } from "react";
import { HeartPulse } from "lucide-react";
import { EcgLine } from "@/components/EcgLine";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <section className="relative flex flex-col justify-between overflow-hidden bg-rail px-8 py-10 text-rail-ink sm:px-12 lg:py-14">
        <div className="flex items-center gap-2 font-display text-lg font-semibold text-white">
          <HeartPulse className="size-6 text-amber" aria-hidden />
          Gestão Clínica
        </div>

        <div className="relative z-10 my-16 max-w-xl lg:my-0">
          <h1 className="font-display text-5xl leading-[0.95] font-semibold tracking-tight text-white sm:text-6xl xl:text-7xl">
            A rotina da clínica, organizada.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Cadastre clínicas, setores e convênios e acompanhe cada alteração feita pela administração.
          </p>
        </div>

        <EcgLine className="pointer-events-none absolute inset-x-0 bottom-24 h-40 w-full text-pine-strong lg:bottom-32 lg:h-56" />

        <p className="relative z-10 text-sm text-rail-ink/70">Acesso restrito a usuários cadastrados.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <Suspense>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}

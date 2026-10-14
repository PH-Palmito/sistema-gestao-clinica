"use client";

import clsx from "clsx";
import {
  Building2,
  Handshake,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  ScrollText,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useSessao } from "@/hooks/useSessao";
import { encerrarSessao } from "@/lib/auth";
import { formatarCpf } from "@/lib/format";

// Para adicionar uma tela nova ao menu, basta incluir aqui.
const NAVEGACAO = [
  { href: "/painel", rotulo: "Painel", icone: LayoutDashboard },
  { href: "/clinicas", rotulo: "Clínicas", icone: Building2 },
  { href: "/setores", rotulo: "Setores", icone: Network },
  { href: "/convenios", rotulo: "Convênios", icone: Handshake },
  { href: "/logs", rotulo: "Histórico", icone: ScrollText },
];

const ROTULO_PERFIL: Record<string, string> = {
  ROLE_ADMINISTRADOR: "Administrador",
  ROLE_COLABORADOR: "Colaborador",
  ROLE_ATENDENTE: "Atendente",
};

function Navegacao({ aoNavegar }: { aoNavegar?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="space-y-1">
      {NAVEGACAO.map(({ href, rotulo, icone: Icone }) => {
        const ativo = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={aoNavegar}
            aria-current={ativo ? "page" : undefined}
            className={clsx(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors",
              ativo ? "font-bold text-white" : "text-rail-ink/80 hover:bg-white/5 hover:text-white",
            )}
          >
            {ativo ? (
              <motion.span
                layoutId="nav-ativo"
                className="absolute inset-0 rounded-lg bg-white/10"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            ) : null}
            <Icone className={clsx("relative size-5", ativo && "text-amber")} aria-hidden />
            <span className="relative">{rotulo}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const sessao = useSessao();
  const [menuAberto, setMenuAberto] = useState(false);

  function sair() {
    encerrarSessao();
    router.replace("/login");
  }

  // O JWT dura 15 minutos: avisa 1 minuto antes e encerra a sessão ao vencer.
  const expiraEm = sessao?.expiraEm;
  useEffect(() => {
    if (!expiraEm) return;
    const restante = expiraEm - Date.now();
    const aviso = setTimeout(
      () => toast.warning("Sua sessão expira em 1 minuto. Salve o que estiver editando."),
      Math.max(0, restante - 60_000),
    );
    const fim = setTimeout(() => {
      encerrarSessao();
      router.replace("/login?expirou=1");
    }, Math.max(0, restante));
    return () => {
      clearTimeout(aviso);
      clearTimeout(fim);
    };
  }, [expiraEm, router]);

  const usuario = sessao ? (
    <div className="border-t border-white/10 pt-4">
      <p className="text-sm font-bold text-white">{formatarCpf(sessao.cpf)}</p>
      <p className="text-xs text-rail-ink/70">
        {sessao.perfis.map((p) => ROTULO_PERFIL[p] ?? p).join(", ") || "Sem perfil"}
      </p>
      <button
        onClick={sair}
        className="mt-3 flex items-center gap-2 text-sm text-rail-ink/80 hover:text-white"
      >
        <LogOut className="size-4" aria-hidden />
        Sair
      </button>
    </div>
  ) : null;

  const marca = (
    <Link href="/painel" className="flex items-center gap-2 font-display text-lg font-semibold text-white">
      <HeartPulse className="size-6 text-amber" aria-hidden />
      Gestão Clínica
    </Link>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[256px_1fr]">
      {/* Menu lateral (desktop) */}
      <aside className="sticky top-0 hidden h-screen flex-col justify-between bg-rail px-4 py-6 lg:flex">
        <div className="space-y-8">
          <div className="px-3">{marca}</div>
          <Navegacao />
        </div>
        <div className="px-3">{usuario}</div>
      </aside>

      {/* Barra superior + gaveta (mobile) */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-rail px-4 py-3 lg:hidden">
        {marca}
        <button onClick={() => setMenuAberto(true)} className="rounded-lg p-2 text-white" aria-label="Abrir menu">
          <Menu className="size-6" />
        </button>
      </header>
      <AnimatePresence>
        {menuAberto ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuAberto(false)}
            />
            <motion.aside
              className="relative flex h-full w-72 flex-col justify-between bg-rail px-4 py-6"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
            >
              <div className="space-y-8">
                <div className="flex items-center justify-between px-3">
                  {marca}
                  <button onClick={() => setMenuAberto(false)} className="text-white" aria-label="Fechar menu">
                    <X className="size-5" />
                  </button>
                </div>
                <Navegacao aoNavegar={() => setMenuAberto(false)} />
              </div>
              <div className="px-3">{usuario}</div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}

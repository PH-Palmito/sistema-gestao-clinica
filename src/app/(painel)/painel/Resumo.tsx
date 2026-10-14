"use client";

import { ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import useSWR from "swr";
import { PageHeader } from "@/components/ui/PageHeader";
import { ApiError, fetcher } from "@/lib/api";
import { formatarCpf, formatarData, ROTULO_ACAO, ROTULO_ENTIDADE } from "@/lib/format";
import type { ClinicaResponse, RelatorioLogsResumo } from "@/types/api";

function ordenar(mapa: Record<string, number>) {
  return Object.entries(mapa).sort((a, b) => b[1] - a[1]);
}

function Barras({ titulo, dados, rotulos }: { titulo: string; dados: Record<string, number>; rotulos?: Record<string, string> }) {
  const linhas = ordenar(dados);
  const maior = linhas[0]?.[1] ?? 1;
  return (
    <section>
      <h2 className="font-display text-xl font-semibold">{titulo}</h2>
      {linhas.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft">Nenhum registro no período.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {linhas.map(([chave, total], i) => (
            <li key={chave}>
              <div className="flex justify-between text-sm">
                <span>{rotulos?.[chave] ?? chave}</span>
                <span className="font-bold tabular-nums">{total}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-pine-wash">
                <motion.div
                  className="h-full rounded-full bg-pine"
                  initial={{ width: 0 }}
                  animate={{ width: `${(total / maior) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Resumo() {
  const resumo = useSWR<RelatorioLogsResumo, ApiError>("/api/admin/logs/resumo", fetcher);
  const clinicas = useSWR<ClinicaResponse[], ApiError>("/api/admin/clinicas", fetcher);

  if (resumo.error?.status === 403) {
    return (
      <div className="flex max-w-lg items-start gap-4 rounded-2xl bg-amber-wash p-6 text-amber-ink">
        <ShieldAlert className="size-6 shrink-0" aria-hidden />
        <div>
          <p className="font-bold">Este painel é exclusivo para administradores.</p>
          <p className="mt-1 text-sm">Peça a um administrador para revisar o seu perfil de acesso.</p>
        </div>
      </div>
    );
  }

  const dados = resumo.data;
  const ativas = clinicas.data?.filter((c) => c.statusClinica).length ?? 0;
  const inativas = (clinicas.data?.length ?? 0) - ativas;

  return (
    <>
      <PageHeader
        titulo="Painel"
        descricao={dados ? `Atividade administrativa de ${formatarData(dados.inicio)} a ${formatarData(dados.fim)}.` : resumo.error ? "Atividade administrativa dos últimos 30 dias." : "Carregando atividade dos últimos 30 dias."}
      />

      {resumo.error ? (
        <p className="mb-6 rounded-lg bg-danger-wash px-4 py-3 text-sm text-danger">{resumo.error.message}</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl bg-rail p-8 text-rail-ink lg:col-span-2">
          <p className="text-lg">Alterações registradas no período</p>
          <p className="mt-2 font-display text-8xl leading-none font-semibold tracking-tight text-white tabular-nums">
            {dados ? dados.totalAcoes : "–"}
          </p>
          <p className="mt-6 max-w-md text-sm text-rail-ink/80">
            Cada cadastro, edição, inativação ou reativação fica guardado com data, hora e CPF de quem fez.{" "}
            <Link href="/logs" className="font-bold text-amber underline-offset-4 hover:underline">
              Ver histórico completo
            </Link>
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-8">
          <h2 className="font-display text-xl font-semibold">Clínicas</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-ink-soft">Ativas</dt>
              <dd className="font-display text-4xl font-semibold text-pine tabular-nums">{clinicas.data ? ativas : "–"}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-soft">Inativas</dt>
              <dd className="font-display text-4xl font-semibold text-amber-ink tabular-nums">{clinicas.data ? inativas : "–"}</dd>
            </div>
          </dl>
          <Link href="/clinicas" className="mt-6 inline-block text-sm font-bold text-pine underline-offset-4 hover:underline">
            Gerenciar clínicas
          </Link>
        </section>
      </div>

      {dados ? (
        <div className="mt-10 grid gap-10 rounded-2xl border border-line bg-surface p-8 md:grid-cols-3">
          <Barras titulo="Por área" dados={dados.porEntidade} rotulos={ROTULO_ENTIDADE} />
          <Barras titulo="Por tipo de ação" dados={dados.porAcao} rotulos={ROTULO_ACAO} />
          <Barras
            titulo="Quem mais alterou"
            dados={dados.porUsuario}
            rotulos={Object.fromEntries(Object.keys(dados.porUsuario).map((k) => [k, formatarCpf(k)]))}
          />
        </div>
      ) : null}
    </>
  );
}

"use client";

import clsx from "clsx";
import { Pencil, Plus, Power, RotateCcw, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApiError, fetcher } from "@/lib/api";
import { formatarCnpj, formatarData } from "@/lib/format";
import { chaveClinicas, inativarClinica, reativarClinica } from "@/services/clinicas";
import type { ClinicaResponse } from "@/types/api";
import { FormClinica } from "./FormClinica";

const FILTROS = [
  { valor: undefined, rotulo: "Todas" },
  { valor: true, rotulo: "Ativas" },
  { valor: false, rotulo: "Inativas" },
] as const;

export function ListaClinicas() {
  const [ativo, setAtivo] = useState<boolean | undefined>(undefined);
  const [busca, setBusca] = useState("");
  const buscaAdiada = useDeferredValue(busca);

  // undefined = fechado, null = nova clínica, objeto = edição
  const [editando, setEditando] = useState<ClinicaResponse | null | undefined>(undefined);
  const [confirmando, setConfirmando] = useState<ClinicaResponse | null>(null);
  const [alterandoStatus, setAlterandoStatus] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<ClinicaResponse[], ApiError>(chaveClinicas(ativo), fetcher);

  const termo = buscaAdiada.trim().toLowerCase();
  const termoDigitos = termo.replace(/\D/g, "");
  const clinicas = (data ?? []).filter(
    (c) =>
      !termo ||
      c.razaoSocial.toLowerCase().includes(termo) ||
      (termoDigitos !== "" && c.cnpj.includes(termoDigitos)) ||
      c.cidadeClinica?.toLowerCase().includes(termo),
  );

  async function confirmarStatus() {
    if (!confirmando) return;
    setAlterandoStatus(true);
    try {
      if (confirmando.statusClinica) {
        await inativarClinica(confirmando.idClinica);
        toast.success(`${confirmando.razaoSocial} foi inativada`);
      } else {
        await reativarClinica(confirmando.idClinica);
        toast.success(`${confirmando.razaoSocial} foi reativada`);
      }
      await mutate();
      setConfirmando(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível alterar o status.");
    } finally {
      setAlterandoStatus(false);
    }
  }

  return (
    <>
      <PageHeader
        titulo="Clínicas"
        descricao="Unidades cadastradas, com dados fiscais, endereço e responsáveis."
        acoes={
          <Button onClick={() => setEditando(null)}>
            <Plus className="size-4" aria-hidden />
            Nova clínica
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-64 flex-1">
          <span className="sr-only">Buscar clínica</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, CNPJ ou cidade"
            className="w-full rounded-lg border border-line bg-surface py-2.5 pr-3 pl-9 focus:border-pine focus:ring-2 focus:ring-pine/20 focus:outline-none"
          />
        </label>
        <div role="group" aria-label="Filtrar por status" className="flex rounded-lg border border-line bg-surface p-1">
          {FILTROS.map((f) => (
            <button
              key={f.rotulo}
              onClick={() => setAtivo(f.valor)}
              aria-pressed={ativo === f.valor}
              className={clsx(
                "relative rounded-md px-3 py-1.5 text-sm transition-colors",
                ativo === f.valor ? "font-bold text-white dark:text-rail" : "text-ink-soft hover:text-ink",
              )}
            >
              {ativo === f.valor ? (
                <motion.span layoutId="filtro-ativo" className="absolute inset-0 rounded-md bg-pine" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              ) : null}
              <span className="relative">{f.rotulo}</span>
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-danger-wash px-4 py-3 text-sm text-danger">{error.message}</p>
      ) : isLoading ? (
        <div className="space-y-2" aria-label="Carregando clínicas">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-pine-wash/60" />
          ))}
        </div>
      ) : clinicas.length === 0 ? (
        termo ? (
          <EmptyState titulo="Nenhuma clínica encontrada" texto={`Nada corresponde a "${busca}". Tente outro nome, CNPJ ou cidade.`} />
        ) : (
          <EmptyState
            titulo="Nenhuma clínica por aqui"
            texto="Cadastre a primeira clínica para depois organizar setores e equipe."
            acao={<Button onClick={() => setEditando(null)}>Cadastrar clínica</Button>}
          />
        )
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th className="px-5 py-3 font-normal">Clínica</th>
                <th className="hidden px-5 py-3 font-normal md:table-cell">CNPJ</th>
                <th className="hidden px-5 py-3 font-normal lg:table-cell">Cadastro</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 font-normal">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {clinicas.map((c) => (
                  <motion.tr
                    key={c.idClinica}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b border-line last:border-b-0"
                  >
                    <td className="px-5 py-4">
                      <p className="font-bold">{c.razaoSocial}</p>
                      <p className="text-ink-soft">
                        {[c.cidadeClinica, c.estadoClinica].filter(Boolean).join("/")}
                      </p>
                    </td>
                    <td className="hidden px-5 py-4 tabular-nums md:table-cell">{formatarCnpj(c.cnpj)}</td>
                    <td className="hidden px-5 py-4 lg:table-cell">{formatarData(c.dataCadastroClinica)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge ativo={c.statusClinica} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <Button variante="fantasma" className="px-2.5" onClick={() => setEditando(c)} aria-label={`Editar ${c.razaoSocial}`}>
                          <Pencil className="size-4" aria-hidden />
                        </Button>
                        <Button
                          variante="fantasma"
                          className="px-2.5"
                          onClick={() => setConfirmando(c)}
                          aria-label={c.statusClinica ? `Inativar ${c.razaoSocial}` : `Reativar ${c.razaoSocial}`}
                        >
                          {c.statusClinica ? <Power className="size-4" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      <Modal
        aberto={editando !== undefined}
        aoFechar={() => setEditando(undefined)}
        titulo={editando ? "Editar clínica" : "Nova clínica"}
        descricao={editando ? editando.razaoSocial : "Os campos obrigatórios estão indicados."}
      >
        {editando !== undefined ? (
          <FormClinica
            key={editando?.idClinica ?? "nova"}
            clinica={editando}
            aoCancelar={() => setEditando(undefined)}
            aoSalvar={() => {
              setEditando(undefined);
              mutate();
            }}
          />
        ) : null}
      </Modal>

      <Modal
        aberto={confirmando !== null}
        aoFechar={() => setConfirmando(null)}
        largura="sm"
        titulo={confirmando?.statusClinica ? "Inativar clínica?" : "Reativar clínica?"}
      >
        {confirmando ? (
          <>
            <p className="text-ink-soft">
              {confirmando.statusClinica
                ? `${confirmando.razaoSocial} deixará de aparecer como ativa. Os dados continuam guardados e você pode reativá-la depois.`
                : `${confirmando.razaoSocial} voltará a ficar disponível no sistema.`}
            </p>
            <div className="mt-8 flex justify-end gap-2">
              <Button variante="secundario" onClick={() => setConfirmando(null)}>
                Cancelar
              </Button>
              <Button variante={confirmando.statusClinica ? "perigo" : "primario"} carregando={alterandoStatus} onClick={confirmarStatus}>
                {confirmando.statusClinica ? "Inativar clínica" : "Reativar clínica"}
              </Button>
            </div>
          </>
        ) : null}
      </Modal>
    </>
  );
}

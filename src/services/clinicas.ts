import { api } from "@/lib/api";
import type { ClinicaRequest, ClinicaResponse } from "@/types/api";

// Serviço de referência: setores e convênios seguem exatamente o mesmo padrão
// (mesmos verbos HTTP e rotas, trocando /clinicas por /setores ou /convenios).
const BASE = "/api/admin/clinicas";

export const chaveClinicas = (ativo?: boolean) => (ativo === undefined ? BASE : `${BASE}?ativo=${ativo}`);

export const criarClinica = (dados: ClinicaRequest) =>
  api<ClinicaResponse>(BASE, { method: "POST", body: dados });

export const atualizarClinica = (id: number, dados: ClinicaRequest) =>
  api<ClinicaResponse>(`${BASE}/${id}`, { method: "PUT", body: dados });

// DELETE no back é exclusão lógica (status = false).
export const inativarClinica = (id: number) => api<ClinicaResponse>(`${BASE}/${id}`, { method: "DELETE" });

export const reativarClinica = (id: number) =>
  api<ClinicaResponse>(`${BASE}/${id}/reativar`, { method: "PATCH" });

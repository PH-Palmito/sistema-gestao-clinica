export const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

export function formatarCnpj(valor?: string | null) {
  const d = somenteDigitos(valor ?? "");
  if (d.length !== 14) return valor ?? "";
  return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

export function formatarCep(valor?: string | null) {
  const d = somenteDigitos(valor ?? "");
  if (d.length !== 8) return valor ?? "";
  return d.replace(/^(\d{5})(\d{3})$/, "$1-$2");
}

export function formatarCpf(valor?: string | null) {
  const d = somenteDigitos(valor ?? "");
  if (d.length !== 11) return valor ?? "";
  return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

// O back devolve LocalDate como "2026-10-14" (sem fuso).
export function formatarData(valor?: string | null) {
  if (!valor) return "";
  const [ano, mes, dia] = valor.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(valor?: string | null) {
  if (!valor) return "";
  return new Date(valor).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

// Textos amigáveis para os enums do back.
export const ROTULO_ACAO: Record<string, string> = {
  CRIACAO: "Criação",
  ATUALIZACAO: "Atualização",
  INATIVACAO: "Inativação",
  REATIVACAO: "Reativação",
};

export const ROTULO_ENTIDADE: Record<string, string> = {
  CLINICA: "Clínicas",
  SETOR: "Setores",
  CONVENIO: "Convênios",
  USUARIO: "Usuários",
  PACIENTE: "Pacientes",
  PRONTUARIO: "Prontuários",
};

export const ROTULO_PERFIL: Record<string, string> = {
  ADMINISTRADOR: "Administrador",
  ATENDENTE: "Atendente",
  COLABORADOR: "Profissional de saúde",
};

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

// Entidades registradas no log administrativo (entidadeLog). Plural: usado no resumo do Painel.
export const ROTULO_ENTIDADE: Record<string, string> = {
  CLINICA: "Clínicas",
  SETOR: "Setores",
  CONVENIO: "Convênios",
  USUARIO: "Usuários",
  PACIENTE: "Pacientes",
  PRONTUARIO: "Prontuários",
  ESCALA_TRABALHO: "Escalas de trabalho",
  ORIENTACAO_ENFERMAGEM: "Orientações de enfermagem",
  MEDICAMENTO: "Medicamentos",
};

// Singular: usado em cada linha do Histórico.
export const ROTULO_ENTIDADE_ITEM: Record<string, string> = {
  CLINICA: "Clínica",
  SETOR: "Setor",
  CONVENIO: "Convênio",
  USUARIO: "Usuário",
  PACIENTE: "Paciente",
  PRONTUARIO: "Prontuário",
  ESCALA_TRABALHO: "Escala de trabalho",
  ORIENTACAO_ENFERMAGEM: "Orientação de enfermagem",
  MEDICAMENTO: "Medicamento",
};

/** Nome legível de uma entidade do log; entidades novas do back viram "Movimentacao estoque" em vez do código. */
export function rotuloEntidade(chave: string, plural = false): string {
  const conhecido = (plural ? ROTULO_ENTIDADE : ROTULO_ENTIDADE_ITEM)[chave];
  if (conhecido) return conhecido;
  const texto = chave.toLowerCase().replace(/_/g, " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export const ROTULO_PERFIL: Record<string, string> = {
  ADMINISTRADOR: "Administrador",
  ATENDENTE: "Atendente",
  COLABORADOR: "Profissional de saúde",
};

// ---------- Escala de trabalho ----------
export const DIAS_SEMANA = ["SEGUNDA", "TERCA", "QUARTA", "QUINTA", "SEXTA", "SABADO", "DOMINGO"] as const;

export const ROTULO_DIA: Record<string, string> = {
  SEGUNDA: "Segunda-feira",
  TERCA: "Terça-feira",
  QUARTA: "Quarta-feira",
  QUINTA: "Quinta-feira",
  SEXTA: "Sexta-feira",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

export const ROTULO_TURNO: Record<string, string> = {
  MANHA: "Manhã",
  TARDE: "Tarde",
  NOITE: "Noite",
};

/** "08:00:00" -> "08:00" (LocalTime do back). */
export function formatarHora(valor?: string | null) {
  return valor ? valor.slice(0, 5) : "";
}

/** 510 -> "8 h 30 min"; 480 -> "8 h". */
export function formatarDuracao(minutos: number) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// ---------- Orientações de enfermagem ----------
export const ROTULO_TIPO_ORIENTACAO: Record<string, string> = {
  MEDICACAO: "Medicação",
  CURATIVO: "Curativo",
  ALIMENTACAO: "Alimentação",
  HIGIENE: "Higiene",
  REPOUSO_E_ATIVIDADE: "Repouso e atividade",
  SINAIS_DE_ALERTA: "Sinais de alerta",
  RETORNO: "Retorno",
  OUTRA: "Outra",
};

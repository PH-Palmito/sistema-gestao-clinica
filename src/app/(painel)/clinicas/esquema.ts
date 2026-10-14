import { z } from "zod";
import { somenteDigitos } from "@/lib/format";
import type { ClinicaRequest, ClinicaResponse } from "@/types/api";

// Mesmas regras do ClinicaRequest do back (@NotBlank, @Pattern, @Size, @Email).
const obrigatorio = (msg: string, max = 150) =>
  z.string().trim().min(1, msg).max(max, `Use no máximo ${max} caracteres`);

const opcional = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v));

const digitos = (qtd: number, msg: string) =>
  z.string().transform(somenteDigitos).pipe(z.string().length(qtd, msg));

export const esquemaClinica = z.object({
  razaoSocial: obrigatorio("Informe a razão social"),
  cnpj: digitos(14, "O CNPJ precisa ter 14 dígitos"),
  nomeResponsavelLegalClinica: obrigatorio("Informe o responsável legal"),
  atividadePrincipalClinica: opcional,
  missaoClinica: opcional,

  cepClinica: digitos(8, "O CEP precisa ter 8 dígitos"),
  ruaClinica: obrigatorio("Informe a rua"),
  bairroClinica: obrigatorio("Informe o bairro", 100),
  cidadeClinica: obrigatorio("Informe a cidade", 100),
  estadoClinica: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "Use a sigla do estado, ex.: BA"),
  paisClinica: obrigatorio("Informe o país"),

  emailClinica: opcional.refine((v) => v === null || z.email().safeParse(v).success, "E-mail inválido"),
  telefoneClinica: opcional.refine((v) => v === null || v.length <= 20, "Use no máximo 20 caracteres"),

  numeroAlvaraFuncionamentoClinica: opcional,
  numeroAlvaraSanitario: opcional,
  registroCrmClinica: opcional,
  diretorTecnicoClinica: opcional,
  crmDiretorTecnicoClinica: opcional,
}) satisfies z.ZodType<ClinicaRequest, unknown>;

export type ClinicaForm = z.input<typeof esquemaClinica>;

export function valoresIniciais(clinica?: ClinicaResponse | null): ClinicaForm {
  const v = (campo: string | null | undefined) => campo ?? "";
  return {
    razaoSocial: v(clinica?.razaoSocial),
    cnpj: v(clinica?.cnpj),
    nomeResponsavelLegalClinica: v(clinica?.nomeResponsavelLegalClinica),
    atividadePrincipalClinica: v(clinica?.atividadePrincipalClinica),
    missaoClinica: v(clinica?.missaoClinica),
    cepClinica: v(clinica?.cepClinica),
    ruaClinica: v(clinica?.ruaClinica),
    bairroClinica: v(clinica?.bairroClinica),
    cidadeClinica: v(clinica?.cidadeClinica),
    estadoClinica: v(clinica?.estadoClinica),
    paisClinica: clinica?.paisClinica ?? "Brasil",
    emailClinica: v(clinica?.emailClinica),
    telefoneClinica: v(clinica?.telefoneClinica),
    numeroAlvaraFuncionamentoClinica: v(clinica?.numeroAlvaraFuncionamentoClinica),
    numeroAlvaraSanitario: v(clinica?.numeroAlvaraSanitario),
    registroCrmClinica: v(clinica?.registroCrmClinica),
    diretorTecnicoClinica: v(clinica?.diretorTecnicoClinica),
    crmDiretorTecnicoClinica: v(clinica?.crmDiretorTecnicoClinica),
  };
}

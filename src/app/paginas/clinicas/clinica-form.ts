import { email, maxLength, pattern, required, schema, validate } from '@angular/forms/signals';
import { ClinicaRequest, ClinicaResponse } from '../../core/api/modelos';
import { somenteDigitos } from '../../core/formatacao';

/** Valores do formulário (tudo texto; a conversão para o back fica em paraRequest). */
export type ClinicaModelo = { [K in keyof ClinicaRequest]: string };

// Mesmas regras do ClinicaRequest do back (@NotBlank, @Pattern, @Size, @Email).
export const schemaClinica = schema<ClinicaModelo>((c) => {
  required(c.razaoSocial, { message: 'Informe a razão social' });
  maxLength(c.razaoSocial, 150, { message: 'Use no máximo 150 caracteres' });

  required(c.nomeFantasia, { message: 'Informe o nome fantasia' });
  maxLength(c.nomeFantasia, 150, { message: 'Use no máximo 150 caracteres' });

  required(c.cnpj, { message: 'Informe o CNPJ' });
  validate(c.cnpj, ({ value }) =>
    somenteDigitos(value()).length === 14
      ? null
      : { kind: 'cnpj', message: 'O CNPJ precisa ter 14 dígitos' },
  );

  required(c.nomeResponsavelLegalClinica, { message: 'Informe o responsável legal' });

  required(c.cepClinica, { message: 'Informe o CEP' });
  validate(c.cepClinica, ({ value }) =>
    somenteDigitos(value()).length === 8
      ? null
      : { kind: 'cep', message: 'O CEP precisa ter 8 dígitos' },
  );

  required(c.ruaClinica, { message: 'Informe a rua' });
  maxLength(c.ruaClinica, 150, { message: 'Use no máximo 150 caracteres' });

  required(c.bairroClinica, { message: 'Informe o bairro' });
  maxLength(c.bairroClinica, 100, { message: 'Use no máximo 100 caracteres' });

  required(c.cidadeClinica, { message: 'Informe a cidade' });
  maxLength(c.cidadeClinica, 100, { message: 'Use no máximo 100 caracteres' });

  required(c.estadoClinica, { message: 'Informe a UF' });
  maxLength(c.estadoClinica, 2, { message: 'Use a sigla do estado, ex.: BA' });
  pattern(c.estadoClinica, /^[A-Za-z]{2}$/, { message: 'Use a sigla do estado, ex.: BA' });

  required(c.paisClinica, { message: 'Informe o país' });

  email(c.emailClinica, { message: 'E-mail inválido' });
  maxLength(c.telefoneClinica, 20, { message: 'Use no máximo 20 caracteres' });
});

export function valoresIniciais(clinica: ClinicaResponse | null): ClinicaModelo {
  const v = (campo: string | null | undefined) => campo ?? '';

  return {
    razaoSocial: v(clinica?.razaoSocial),
    nomeFantasia: v(clinica?.nomeFantasia),
    cnpj: v(clinica?.cnpj),
    nomeResponsavelLegalClinica: v(clinica?.nomeResponsavelLegalClinica),
    atividadePrincipalClinica: v(clinica?.atividadePrincipalClinica),
    missaoClinica: v(clinica?.missaoClinica),
    cepClinica: v(clinica?.cepClinica),
    ruaClinica: v(clinica?.ruaClinica),
    bairroClinica: v(clinica?.bairroClinica),
    cidadeClinica: v(clinica?.cidadeClinica),
    estadoClinica: v(clinica?.estadoClinica),
    paisClinica: clinica?.paisClinica ?? 'Brasil',
    emailClinica: v(clinica?.emailClinica),
    telefoneClinica: v(clinica?.telefoneClinica),
    numeroAlvaraFuncionamentoClinica: v(clinica?.numeroAlvaraFuncionamentoClinica),
    numeroAlvaraSanitario: v(clinica?.numeroAlvaraSanitario),
    registroCrmClinica: v(clinica?.registroCrmClinica),
    diretorTecnicoClinica: v(clinica?.diretorTecnicoClinica),
    crmDiretorTecnicoClinica: v(clinica?.crmDiretorTecnicoClinica),
  };
}

/** Converte o formulário no corpo esperado pelo back: CNPJ/CEP só dígitos, UF maiúscula, vazio vira null. */
export function paraRequest(m: ClinicaModelo): ClinicaRequest {
  const texto = (valor: string) => valor.trim();
  const opcional = (valor: string) => valor.trim() || null;

  return {
    razaoSocial: texto(m.razaoSocial),
    nomeFantasia: texto(m.nomeFantasia),
    cnpj: somenteDigitos(m.cnpj),
    nomeResponsavelLegalClinica: texto(m.nomeResponsavelLegalClinica),
    atividadePrincipalClinica: opcional(m.atividadePrincipalClinica),
    missaoClinica: opcional(m.missaoClinica),
    cepClinica: somenteDigitos(m.cepClinica),
    ruaClinica: texto(m.ruaClinica),
    bairroClinica: texto(m.bairroClinica),
    cidadeClinica: texto(m.cidadeClinica),
    estadoClinica: texto(m.estadoClinica).toUpperCase(),
    paisClinica: texto(m.paisClinica),
    emailClinica: opcional(m.emailClinica),
    telefoneClinica: opcional(m.telefoneClinica),
    numeroAlvaraFuncionamentoClinica: opcional(m.numeroAlvaraFuncionamentoClinica),
    numeroAlvaraSanitario: opcional(m.numeroAlvaraSanitario),
    registroCrmClinica: opcional(m.registroCrmClinica),
    diretorTecnicoClinica: opcional(m.diretorTecnicoClinica),
    crmDiretorTecnicoClinica: opcional(m.crmDiretorTecnicoClinica),
  };
}
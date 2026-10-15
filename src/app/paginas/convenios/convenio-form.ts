import { email, maxLength, required, schema, validate } from '@angular/forms/signals';
import { ConvenioRequest, ConvenioResponse } from '../../core/api/modelos';
import { somenteDigitos } from '../../core/formatacao';

export type ConvenioModelo = { [K in keyof ConvenioRequest]: string };
export const schemaConvenio = schema<ConvenioModelo>((c) => {
  required(c.razaoSocialConvenio, { message: 'Informe a razão social' });
  maxLength(c.razaoSocialConvenio, 150, { message: 'Use no máximo 150 caracteres' });
  maxLength(c.nomeFantasiaConvenio, 150, { message: 'Use no máximo 150 caracteres' });
  required(c.registroAnsConvenio, { message: 'Informe o registro ANS' });
  validate(c.registroAnsConvenio, ({ value }) => somenteDigitos(value()).length === 6 ? null : { kind: 'ans', message: 'O registro ANS precisa ter 6 dígitos' });
  required(c.cnpjConvenio, { message: 'Informe o CNPJ' });
  validate(c.cnpjConvenio, ({ value }) => somenteDigitos(value()).length === 14 ? null : { kind: 'cnpj', message: 'O CNPJ precisa ter 14 dígitos' });
  maxLength(c.inscricaoMunicipalConvenio, 30, { message: 'Use no máximo 30 caracteres' });
  maxLength(c.codigoPrestadoraConvenio, 30, { message: 'Use no máximo 30 caracteres' });
  email(c.emailConvenio, { message: 'E-mail inválido' });
  maxLength(c.telefoneConvenio, 20, { message: 'Use no máximo 20 caracteres' });
});

export function valoresIniciais(convenio: ConvenioResponse | null): ConvenioModelo {
  const valor = (campo: string | null | undefined) => campo ?? '';
  return {
    razaoSocialConvenio: valor(convenio?.razaoSocialConvenio), nomeFantasiaConvenio: valor(convenio?.nomeFantasiaConvenio),
    registroAnsConvenio: valor(convenio?.registroAnsConvenio), cnpjConvenio: valor(convenio?.cnpjConvenio),
    inscricaoMunicipalConvenio: valor(convenio?.inscricaoMunicipalConvenio), codigoPrestadoraConvenio: valor(convenio?.codigoPrestadoraConvenio),
    emailConvenio: valor(convenio?.emailConvenio), telefoneConvenio: valor(convenio?.telefoneConvenio),
  };
}
export function paraRequest(modelo: ConvenioModelo): ConvenioRequest {
  const opcional = (valor: string) => valor.trim() || null;
  return {
    razaoSocialConvenio: modelo.razaoSocialConvenio.trim(), nomeFantasiaConvenio: opcional(modelo.nomeFantasiaConvenio),
    registroAnsConvenio: somenteDigitos(modelo.registroAnsConvenio), cnpjConvenio: somenteDigitos(modelo.cnpjConvenio),
    inscricaoMunicipalConvenio: opcional(modelo.inscricaoMunicipalConvenio), codigoPrestadoraConvenio: opcional(modelo.codigoPrestadoraConvenio),
    emailConvenio: opcional(modelo.emailConvenio), telefoneConvenio: opcional(modelo.telefoneConvenio),
  };
}

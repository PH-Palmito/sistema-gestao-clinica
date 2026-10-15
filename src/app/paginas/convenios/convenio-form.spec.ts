import { describe, expect, it } from 'vitest';
import { ConvenioResponse } from '../../core/api/modelos';
import { paraRequest, valoresIniciais } from './convenio-form';

describe('formulário de convênio', () => {
  it('normaliza documentos e campos opcionais antes de enviar ao back-end', () => {
    expect(paraRequest({
      razaoSocialConvenio: '  Saúde Total Ltda  ',
      nomeFantasiaConvenio: ' Saúde Total ',
      registroAnsConvenio: '123.456',
      cnpjConvenio: '12.345.678/0001-90',
      inscricaoMunicipalConvenio: ' ',
      codigoPrestadoraConvenio: ' 998 ',
      emailConvenio: ' contato@saudetotal.com ',
      telefoneConvenio: ' ',
    })).toEqual({
      razaoSocialConvenio: 'Saúde Total Ltda', nomeFantasiaConvenio: 'Saúde Total', registroAnsConvenio: '123456',
      cnpjConvenio: '12345678000190', inscricaoMunicipalConvenio: null, codigoPrestadoraConvenio: '998',
      emailConvenio: 'contato@saudetotal.com', telefoneConvenio: null,
    });
  });

  it('preenche valores vazios ao cadastrar um novo convênio', () => {
    expect(valoresIniciais(null)).toEqual({
      razaoSocialConvenio: '', nomeFantasiaConvenio: '', registroAnsConvenio: '', cnpjConvenio: '',
      inscricaoMunicipalConvenio: '', codigoPrestadoraConvenio: '', emailConvenio: '', telefoneConvenio: '',
    });
  });

  it('recupera os dados de um convênio durante a edição', () => {
    const convenio: ConvenioResponse = {
      idConvenio: 2, razaoSocialConvenio: 'Saúde Total Ltda', nomeFantasiaConvenio: null, registroAnsConvenio: '123456',
      cnpjConvenio: '12345678000190', inscricaoMunicipalConvenio: null, codigoPrestadoraConvenio: null,
      emailConvenio: null, telefoneConvenio: null, dataCadastroConvenio: '2026-10-15', statusConvenio: true,
    };
    expect(valoresIniciais(convenio).cnpjConvenio).toBe('12345678000190');
  });
});

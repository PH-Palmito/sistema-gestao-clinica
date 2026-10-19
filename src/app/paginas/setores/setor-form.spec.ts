import { paraRequest, valoresIniciais } from './setor-form';

describe('formulário de setores', () => {
  it('converte os campos opcionais vazios em null e o id da clínica em número', () => {
    expect(
      paraRequest({
        nomeSetor: '  Recepção  ',
        emailSetor: ' ',
        telefoneSetor: ' (71) 99999-0000 ',
        idClinica: '12',
        idUsuarioResponsavel: '',
      }),
    ).toEqual({
      nomeSetor: 'Recepção',
      emailSetor: null,
      telefoneSetor: '(71) 99999-0000',
      idClinica: 12,
      idUsuarioResponsavel: null,
    });
  });

  it('preenche o formulário de edição com os dados existentes', () => {
    expect(
      valoresIniciais({
        idSetor: 3,
        nomeSetor: 'Triagem',
        emailSetor: null,
        telefoneSetor: null,
        dataCadastroSetor: '2026-10-15',
        statusSetor: true,
        idClinica: 8,
        razaoSocialClinica: 'Clínica Escola',
        idUsuarioResponsavel: null,
        nomeUsuarioResponsavel: null,
      }),
    ).toEqual({
      nomeSetor: 'Triagem',
      emailSetor: '',
      telefoneSetor: '',
      idClinica: '8',
      idUsuarioResponsavel: '',
    });
  });
});

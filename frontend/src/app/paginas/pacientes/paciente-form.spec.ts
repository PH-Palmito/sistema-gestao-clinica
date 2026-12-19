import { paraRequest, valoresIniciais } from './paciente-form';

describe('contrato do formulário de paciente', () => {
  it('envia CPF e telefone sem máscara e campos opcionais vazios como null', () => {
    expect(
      paraRequest({
        nomePaciente: ' Ana Santos ',
        cpfPaciente: '123.456.789-01',
        telefonePaciente: '(71) 99999-0001',
        dataNascimentoPaciente: '',
        emailPaciente: ' ',
      }),
    ).toEqual({
      nomePaciente: 'Ana Santos',
      cpfPaciente: '12345678901',
      telefonePaciente: '71999990001',
      dataNascimentoPaciente: null,
      emailPaciente: null,
    });
  });

  it('preenche a edição sem enviar identificador, status ou data de cadastro no PUT', () => {
    const modelo = valoresIniciais({
      idPaciente: 8,
      nomePaciente: 'Ana',
      cpfPaciente: '12345678901',
      telefonePaciente: null,
      emailPaciente: 'ana@example.com',
      dataNascimentoPaciente: '2000-01-01',
      dataCadastroPaciente: '2026-10-19',
      statusPaciente: false,
    });
    expect(modelo.telefonePaciente).toBe('');
    const request = paraRequest(modelo);
    expect(request).not.toHaveProperty('idPaciente');
    expect(request).not.toHaveProperty('statusPaciente');
    expect(request).not.toHaveProperty('dataCadastroPaciente');
    expect(request.dataNascimentoPaciente).toBe('2000-01-01');
  });
});

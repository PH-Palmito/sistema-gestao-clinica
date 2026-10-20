import { UsuarioResponse } from '../../core/api/modelos';
import { paraAtualizacao, paraCadastro, valoresIniciais } from './usuario-form';

const enfermeira: UsuarioResponse = {
  idUsuario: 4,
  nomeUsuario: 'ENFERMEIRA TESTE',
  cpfUsuario: '44444444444',
  emailUsuario: 'enfermeira@clinica.com',
  telefoneUsuario: null,
  funcaoUsuario: 'ENFERMEIRA',
  dataCadastroUsuario: '2026-10-19',
  statusUsuario: true,
  idClinica: 1,
  razaoSocialClinica: 'CLINICA TESTE',
  idSetor: null,
  nomeSetor: null,
  perfis: ['COLABORADOR'],
  colaborador: { numeroConselho: '654321', especialidade: 'ENFERMAGEM', tipoConselho: 'COREN', cargaHorariaSemanal: 30 },
};

describe('formulário de usuário', () => {
  it('cadastro envia CPF só com dígitos, senha e dados do conselho', () => {
    const modelo = {
      ...valoresIniciais(null),
      nomeUsuario: ' Ana ',
      cpfUsuario: '123.456.789-01',
      emailUsuario: 'ana@clinica.com',
      senha: 'Senha@123',
      idClinica: '1',
      perfis: ['COLABORADOR' as const],
      numeroConselho: '1234',
      especialidade: 'Clínico geral',
      tipoConselho: 'CRM',
      cargaHorariaSemanal: '20',
    };
    expect(paraCadastro(modelo)).toEqual({
      nomeUsuario: 'Ana',
      cpfUsuario: '12345678901',
      emailUsuario: 'ana@clinica.com',
      telefoneUsuario: null,
      funcaoUsuario: null,
      senha: 'Senha@123',
      perfis: ['COLABORADOR'],
      idClinica: 1,
      idSetor: null,
      colaborador: { numeroConselho: '1234', especialidade: 'Clínico geral', tipoConselho: 'CRM', cargaHorariaSemanal: 20 },
    });
  });

  it('edição não envia CPF nem senha e mantém o conselho do colaborador', () => {
    const dados = paraAtualizacao(valoresIniciais(enfermeira));
    expect(dados).not.toHaveProperty('cpfUsuario');
    expect(dados).not.toHaveProperty('senha');
    expect(dados.colaborador).toEqual(enfermeira.colaborador);
  });

  it('quem não é colaborador vai sem dados de conselho', () => {
    const modelo = { ...valoresIniciais(enfermeira), perfis: ['ATENDENTE' as const] };
    expect(paraAtualizacao(modelo).colaborador).toBeNull();
  });
});

import { email, maxLength, minLength, required, schema, validate } from '@angular/forms/signals';
import {
  ColaboradorDados,
  PerfilNome,
  UsuarioAtualizacaoRequest,
  UsuarioRequest,
  UsuarioResponse,
} from '../../core/api/modelos';
import { somenteDigitos } from '../../core/formatacao';

/** Valores do formulário (texto, exceto perfis). A conversão para o back fica em paraRequest. */
export type UsuarioModelo = {
  nomeUsuario: string;
  cpfUsuario: string;
  emailUsuario: string;
  telefoneUsuario: string;
  funcaoUsuario: string;
  senha: string;
  confirmacaoSenha: string;
  idClinica: string;
  idSetor: string;
  perfis: PerfilNome[];
  numeroConselho: string;
  especialidade: string;
  tipoConselho: string;
  cargaHorariaSemanal: string;
};

export const PERFIS: { valor: PerfilNome; rotulo: string; descricao: string }[] = [
  { valor: 'ADMINISTRADOR', rotulo: 'Administrador', descricao: 'Cadastros, usuários e histórico' },
  { valor: 'ATENDENTE', rotulo: 'Atendente', descricao: 'Recepção: pacientes e agenda' },
  { valor: 'COLABORADOR', rotulo: 'Profissional de saúde', descricao: 'Atendimentos e prontuário (exige conselho)' },
];

export const CONSELHOS = ['CRM', 'COREN', 'CRO', 'CRP', 'CRF', 'CREFITO', 'CRN', 'CRFa'];

const ehColaborador = (perfis: readonly PerfilNome[]) => perfis.includes('COLABORADOR');

/**
 * Mesmas regras do back (UsuarioRequest / UsuarioAtualizacaoRequest / ColaboradorRequest).
 * ehEdicao: CPF e senha só existem no cadastro.
 */
export function schemaUsuario(ehEdicao: () => boolean) {
  const noCadastro = { when: () => !ehEdicao() };
  return schema<UsuarioModelo>((u) => {
    required(u.nomeUsuario, { message: 'Informe o nome' });
    maxLength(u.nomeUsuario, 150, { message: 'Use no máximo 150 caracteres' });

    required(u.cpfUsuario, { message: 'Informe o CPF', ...noCadastro });
    validate(u.cpfUsuario, ({ value }) =>
      ehEdicao() || somenteDigitos(value()).length === 11
        ? null
        : { kind: 'cpf', message: 'O CPF precisa ter 11 dígitos' },
    );

    required(u.emailUsuario, { message: 'Informe o e-mail' });
    email(u.emailUsuario, { message: 'E-mail inválido' });
    maxLength(u.telefoneUsuario, 20, { message: 'Use no máximo 20 caracteres' });

    required(u.senha, { message: 'Informe a senha inicial', ...noCadastro });
    minLength(u.senha, 8, { message: 'A senha precisa ter pelo menos 8 caracteres', ...noCadastro });
    validate(u.confirmacaoSenha, ({ value, valueOf }) =>
      ehEdicao() || value() === valueOf(u.senha) ? null : { kind: 'confirmacao', message: 'As senhas não são iguais' },
    );

    required(u.idClinica, { message: 'Selecione a clínica' });
    validate(u.perfis, ({ value }) =>
      value().length ? null : { kind: 'perfis', message: 'Escolha pelo menos um perfil' },
    );

    // Dados do conselho: obrigatórios para quem tem o perfil COLABORADOR.
    required(u.tipoConselho, {
      message: 'Selecione o conselho',
      when: ({ valueOf }) => ehColaborador(valueOf(u.perfis)),
    });
    required(u.numeroConselho, {
      message: 'Informe o número do conselho',
      when: ({ valueOf }) => ehColaborador(valueOf(u.perfis)),
    });
    required(u.especialidade, {
      message: 'Informe a especialidade',
      when: ({ valueOf }) => ehColaborador(valueOf(u.perfis)),
    });
    validate(u.cargaHorariaSemanal, ({ value }) => {
      const texto = value().trim();
      if (!texto) return null;
      const horas = Number(texto);
      return Number.isInteger(horas) && horas >= 1 && horas <= 168
        ? null
        : { kind: 'carga', message: 'Use um número inteiro de 1 a 168' };
    });
  });
}

export function valoresIniciais(usuario: UsuarioResponse | null): UsuarioModelo {
  const v = (campo: string | number | null | undefined) => (campo === null || campo === undefined ? '' : String(campo));
  const c = usuario?.colaborador;
  return {
    nomeUsuario: v(usuario?.nomeUsuario),
    cpfUsuario: v(usuario?.cpfUsuario),
    emailUsuario: v(usuario?.emailUsuario),
    telefoneUsuario: v(usuario?.telefoneUsuario),
    funcaoUsuario: v(usuario?.funcaoUsuario),
    senha: '',
    confirmacaoSenha: '',
    idClinica: v(usuario?.idClinica),
    idSetor: v(usuario?.idSetor),
    perfis: usuario ? [...usuario.perfis] : [],
    numeroConselho: v(c?.numeroConselho),
    especialidade: v(c?.especialidade),
    tipoConselho: v(c?.tipoConselho),
    cargaHorariaSemanal: v(c?.cargaHorariaSemanal),
  };
}

function dadosColaborador(m: UsuarioModelo): ColaboradorDados | null {
  if (!ehColaborador(m.perfis)) return null;
  const carga = m.cargaHorariaSemanal.trim();
  return {
    numeroConselho: m.numeroConselho.trim(),
    especialidade: m.especialidade.trim(),
    tipoConselho: m.tipoConselho,
    cargaHorariaSemanal: carga ? Number(carga) : null,
  };
}

export function paraAtualizacao(m: UsuarioModelo): UsuarioAtualizacaoRequest {
  return {
    nomeUsuario: m.nomeUsuario.trim(),
    emailUsuario: m.emailUsuario.trim(),
    telefoneUsuario: m.telefoneUsuario.trim() || null,
    funcaoUsuario: m.funcaoUsuario.trim() || null,
    perfis: m.perfis,
    idClinica: Number(m.idClinica),
    idSetor: m.idSetor ? Number(m.idSetor) : null,
    colaborador: dadosColaborador(m),
  };
}

export function paraCadastro(m: UsuarioModelo): UsuarioRequest {
  return { ...paraAtualizacao(m), cpfUsuario: somenteDigitos(m.cpfUsuario), senha: m.senha };
}

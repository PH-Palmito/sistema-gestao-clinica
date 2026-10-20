import { PerfilNome } from '../api/modelos';

/**
 * ÚNICO lugar com as regras de acesso do front.
 *
 * TELAS: chave = caminho da rota em app.routes.ts; valor = perfis que podem abrir.
 * As rotas usam perfisGuard(...TELAS.x) e o menu (layout/shell.ts) esconde o que o perfil não acessa.
 *
 * Para uma tela nova: inclua aqui, use canActivate: [perfisGuard(...TELAS.nova)] na rota
 * e, se for para o menu, adicione o item em MENU (shell.ts).
 *
 * Lembrete: esconder tela/botão é só usabilidade. Quem bloqueia de verdade é o back (403),
 * por isso as telas continuam tratando o erro 403 ("acesso negado", sem deslogar).
 */
const TODOS: PerfilNome[] = ['ADMINISTRADOR', 'ATENDENTE', 'COLABORADOR'];

export const TELAS = {
  painel: ['ADMINISTRADOR'],
  clinicas: ['ADMINISTRADOR'],
  setores: ['ADMINISTRADOR'],
  convenios: ['ADMINISTRADOR'],
  logs: ['ADMINISTRADOR'],
  usuarios: ['ADMINISTRADOR'],
  medicamentos: ['ADMINISTRADOR'], // gestão do estoque; os demais perfis só listam pela API
  'solicitacoes-medicamentos': TODOS,
  agendamentos: TODOS, // colaborador vê só a própria agenda (o back filtra)
  atendimentos: ['ADMINISTRADOR', 'COLABORADOR'],
  pacientes: TODOS,
  prontuario: TODOS, // conteúdo clínico só para ACOES.verConteudoClinico
  orientacoes: ['ADMINISTRADOR', 'COLABORADOR'],
  'meus-dados': TODOS,
  'minha-escala': ['COLABORADOR'],
} satisfies Record<string, PerfilNome[]>;

/** AÇÕES dentro das telas (botões e seções). */
export const ACOES = {
  gerenciarAgenda: ['ADMINISTRADOR', 'ATENDENTE'], // criar e cancelar agendamentos
  gerenciarPacientes: ['ADMINISTRADOR', 'ATENDENTE'],
  vincularConvenioProntuario: ['ADMINISTRADOR', 'ATENDENTE'],
  alterarStatusProntuario: ['ADMINISTRADOR'],
  verConteudoClinico: ['ADMINISTRADOR', 'COLABORADOR'], // histórico clínico e orientações
  conduzirAtendimento: ['COLABORADOR'], // iniciar e finalizar atendimento
  registrarOrientacao: ['COLABORADOR'], // e tipoConselho = COREN (ver podeRegistrarOrientacao)
  inativarQualquerOrientacao: ['ADMINISTRADOR'], // além de quem registrou
  gerenciarEscala: ['ADMINISTRADOR'],
} satisfies Record<string, PerfilNome[]>;

export type Tela = keyof typeof TELAS;

/** Ordem de preferência da tela inicial depois do login. */
const TELAS_INICIAIS: Tela[] = ['painel', 'agendamentos', 'meus-dados'];

/** true se o usuário tem PELO MENOS UM dos perfis exigidos (um usuário pode ter vários). */
export function temAlgumPerfil(perfisDoUsuario: readonly string[], exigidos: readonly PerfilNome[]): boolean {
  return exigidos.some((perfil) => perfisDoUsuario.includes(perfil));
}

export function podeAbrir(perfisDoUsuario: readonly string[], tela: string): boolean {
  const regra = (TELAS as Record<string, PerfilNome[]>)[tela];
  return regra !== undefined && temAlgumPerfil(perfisDoUsuario, regra);
}

export function rotaInicial(perfisDoUsuario: readonly string[]): string {
  return `/${TELAS_INICIAIS.find((t) => podeAbrir(perfisDoUsuario, t)) ?? 'meus-dados'}`;
}

/** Só profissional de enfermagem (colaborador com conselho COREN) registra orientação. */
export function podeRegistrarOrientacao(perfisDoUsuario: readonly string[], tipoConselho: string | null): boolean {
  return temAlgumPerfil(perfisDoUsuario, ACOES.registrarOrientacao) && tipoConselho === 'COREN';
}

/**
 * Atalho para as telas: permite(sessao, ACOES.gerenciarAgenda).
 * Depende só de temPerfil, então funciona com o Sessao real e com os mocks dos testes.
 */
export function permite(sessao: { temPerfil(perfil: string): boolean }, perfis: readonly PerfilNome[]): boolean {
  return perfis.some((perfil) => sessao.temPerfil(perfil));
}


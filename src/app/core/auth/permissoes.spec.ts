import { ACOES, TELAS, permite, podeAbrir, podeRegistrarOrientacao, rotaInicial } from './permissoes';
import { decodificarToken } from './sessao';

describe('permissões centralizadas', () => {
  it('telas administrativas só para ADMINISTRADOR', () => {
    for (const tela of ['painel', 'clinicas', 'setores', 'convenios', 'medicamentos', 'logs', 'usuarios']) {
      expect(podeAbrir(['ADMINISTRADOR'], tela)).toBe(true);
      expect(podeAbrir(['ATENDENTE'], tela)).toBe(false);
      expect(podeAbrir(['COLABORADOR'], tela)).toBe(false);
    }
  });

  it('agenda para os três perfis; atendimentos e orientações sem atendente', () => {
    expect(podeAbrir(['ATENDENTE'], 'agendamentos')).toBe(true);
    expect(podeAbrir(['COLABORADOR'], 'agendamentos')).toBe(true);
    expect(podeAbrir(['ATENDENTE'], 'atendimentos')).toBe(false);
    expect(podeAbrir(['ATENDENTE'], 'orientacoes')).toBe(false);
    expect(podeAbrir(['COLABORADOR'], 'orientacoes')).toBe(true);
  });

  it('minha escala só para COLABORADOR; meus dados para todos', () => {
    expect(podeAbrir(['COLABORADOR'], 'minha-escala')).toBe(true);
    expect(podeAbrir(['ADMINISTRADOR'], 'minha-escala')).toBe(false);
    expect(TELAS['meus-dados']).toEqual(['ADMINISTRADOR', 'ATENDENTE', 'COLABORADOR']);
  });

  it('aceita usuário com mais de um perfil', () => {
    expect(podeAbrir(['ATENDENTE', 'COLABORADOR'], 'atendimentos')).toBe(true);
    const sessao = { temPerfil: (p: string) => ['ATENDENTE', 'COLABORADOR'].includes(p) };
    expect(permite(sessao, ACOES.gerenciarAgenda)).toBe(true);
    expect(permite(sessao, ACOES.gerenciarEscala)).toBe(false);
  });

  it('tela sem regra cadastrada fica bloqueada', () => {
    expect(podeAbrir(['ADMINISTRADOR'], 'tela-inexistente')).toBe(false);
  });

  it('tela inicial depende do perfil', () => {
    expect(rotaInicial(['ADMINISTRADOR'])).toBe('/painel');
    expect(rotaInicial(['ATENDENTE'])).toBe('/agendamentos');
    expect(rotaInicial(['COLABORADOR'])).toBe('/agendamentos');
    expect(rotaInicial([])).toBe('/meus-dados');
  });

  it('só colaborador COREN registra orientação de enfermagem', () => {
    expect(podeRegistrarOrientacao(['COLABORADOR'], 'COREN')).toBe(true);
    expect(podeRegistrarOrientacao(['COLABORADOR'], 'CRM')).toBe(false);
    expect(podeRegistrarOrientacao(['ADMINISTRADOR'], 'COREN')).toBe(false);
  });

  it('o token traz os perfis com ROLE_', () => {
    const payload = btoa(JSON.stringify({ sub: '11111111111', perfis: ['ROLE_ATENDENTE'], exp: 2000000000 }));
    expect(decodificarToken(`x.${payload}.y`)?.perfis).toEqual(['ROLE_ATENDENTE']);
  });
});

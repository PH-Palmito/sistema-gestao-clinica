import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { perfisGuard } from './auth.guards';
import { Sessao } from './sessao';

describe('acesso à gestão de pacientes', () => {
  const sessao = { valida: () => true, temPerfil: (_p: string) => false };
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Sessao, useValue: sessao }],
    }),
  );
  const executar = () =>
    TestBed.runInInjectionContext(() =>
      perfisGuard(
        'ADMINISTRADOR',
        'ATENDENTE',
        'COLABORADOR',
      )({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  it('redireciona acesso sem sessão para o login', () => {
    sessao.valida = () => false;
    expect((executar() as UrlTree).toString()).toBe('/login');
  });
  it('permite acesso de colaborador para consulta', () => {
    sessao.valida = () => true;
    sessao.temPerfil = (p) => p === 'COLABORADOR';
    expect(executar()).toBe(true);
  });
  it('bloqueia acesso direto com perfil não autorizado', () => {
    sessao.valida = () => true;
    sessao.temPerfil = () => false;
    expect((executar() as UrlTree).toString()).toBe('/');
  });
});

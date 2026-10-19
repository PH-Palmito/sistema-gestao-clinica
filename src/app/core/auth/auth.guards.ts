import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sessao } from './sessao';
import { PerfilNome } from '../api/modelos';

export function perfisGuard(...perfis: PerfilNome[]): CanActivateFn {
  return () => {
    const sessao = inject(Sessao);
    const router = inject(Router);
    if (!sessao.valida()) return router.createUrlTree(['/login']);
    return perfis.some((perfil) => sessao.temPerfil(perfil)) || router.createUrlTree(['/']);
  };
}

/** Só deixa entrar com token válido; senão manda para /login. */
export const autenticadoGuard: CanActivateFn = () => {
  const sessao = inject(Sessao);
  const router = inject(Router);
  if (sessao.valida()) return true;

  const expirou = sessao.token() !== null;
  sessao.encerrar();
  return router.createUrlTree(['/login'], { queryParams: expirou ? { expirou: 1 } : {} });
};

/** Quem já está logado não precisa ver a tela de login. */
export const convidadoGuard: CanActivateFn = () => {
  const sessao = inject(Sessao);
  return sessao.valida() ? inject(Router).createUrlTree(['/painel']) : true;
};

import { inject } from '@angular/core';
import { CanActivateFn, RedirectFunction, Router } from '@angular/router';
import { PerfilNome } from '../api/modelos';
import { Toaster } from '../toast';
import { rotaInicial } from './permissoes';
import { Sessao } from './sessao';

/**
 * Libera a rota só para os perfis informados (basta ter um deles).
 * Use com o mapa central: canActivate: [perfisGuard(...TELAS.clinicas)] (core/auth/permissoes.ts).
 * Sem permissão: avisa "acesso negado" e volta para o início, sem deslogar.
 */
export function perfisGuard(...perfis: PerfilNome[]): CanActivateFn {
  return () => {
    const sessao = inject(Sessao);
    const router = inject(Router);
    if (!sessao.valida()) return router.createUrlTree(['/login']);
    if (perfis.some((perfil) => sessao.temPerfil(perfil))) return true;

    inject(Toaster).erro('Acesso negado: seu perfil não tem permissão para abrir essa tela.');
    return router.createUrlTree(['/']);
  };
}

/** Só deixa entrar com token válido (e carrega os dados do usuário); senão manda para /login. */
export const autenticadoGuard: CanActivateFn = async () => {
  const sessao = inject(Sessao);
  const router = inject(Router);
  if (!sessao.valida()) {
    const expirou = sessao.token() !== null;
    sessao.encerrar();
    return router.createUrlTree(['/login'], { queryParams: expirou ? { expirou: 1 } : {} });
  }
  await sessao.garantirUsuario();
  return sessao.valida() || router.createUrlTree(['/login'], { queryParams: { expirou: 1 } });
};

/** Quem já está logado não precisa ver a tela de login. */
export const convidadoGuard: CanActivateFn = async () => {
  const sessao = inject(Sessao);
  if (!sessao.valida()) return true;
  await sessao.garantirUsuario();
  return inject(Router).createUrlTree([rotaInicial(sessao.perfis())]);
};

/** Tela inicial por perfil: admin vai ao painel; atendente e colaborador à agenda. */
export const redirecionarParaInicio: RedirectFunction = () => rotaInicial(inject(Sessao).perfis());

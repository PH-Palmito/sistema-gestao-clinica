import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Sessao } from './sessao';

const URL_LOGIN = '/api/auth/login';

/**
 * Ponto central de todas as chamadas ao back:
 * - coloca o token em todas as requisições (Authorization: Bearer ...);
 * - 401 (sessão vencida/inválida): limpa a sessão e volta para o login (exceto no próprio login);
 * - 403 (sem permissão): NÃO desloga; cada tela mostra "acesso negado" via lerErro (core/api/erros.ts).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sessao = inject(Sessao);
  const router = inject(Router);
  const token = sessao.token();
  const ehLogin = req.url.startsWith(URL_LOGIN);

  const requisicao = token && !ehLogin ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(requisicao).pipe(
    catchError((erro: unknown) => {
      if (erro instanceof HttpErrorResponse && erro.status === 401 && token && !ehLogin) {
        sessao.encerrar();
        router.navigate(['/login'], { queryParams: { expirou: 1 } });
      }
      return throwError(() => erro);
    }),
  );
};

import { HttpErrorResponse } from '@angular/common/http';

// Formato de erro padrão do back (GlobalExceptionHandler -> ErroResponse).
export interface ErroResponse {
  timestamp: string;
  status: number;
  mensagem: string;
  campos: Record<string, string>;
}

export interface ErroApi {
  status: number;
  mensagem: string;
  campos: Record<string, string>;
}

function mensagemPadrao(status: number): string {
  if (status === 0) return 'Sem conexão com o servidor. Verifique se o back-end está rodando.';
  if (status === 401) return 'Sua sessão expirou. Entre novamente.';
  if (status === 403) return 'Seu perfil não tem permissão para esta ação.';
  if (status >= 500) return 'O servidor não respondeu. Verifique se o back-end está rodando e tente de novo.';
  return 'Não foi possível concluir a operação.';
}

/** Converte qualquer erro de chamada HTTP em { status, mensagem, campos }. */
export function lerErro(erro: unknown): ErroApi {
  if (!(erro instanceof HttpErrorResponse)) {
    return { status: -1, mensagem: erro instanceof Error ? erro.message : 'Erro inesperado.', campos: {} };
  }

  const corpo: unknown = erro.error;
  if (corpo && typeof corpo === 'object' && 'mensagem' in corpo) {
    const e = corpo as Partial<ErroResponse>;
    return { status: erro.status, mensagem: e.mensagem ?? mensagemPadrao(erro.status), campos: e.campos ?? {} };
  }

  // Alguns endpoints (ex.: login) respondem texto puro.
  const texto = typeof corpo === 'string' && erro.status > 0 && erro.status < 500 ? corpo : '';
  return { status: erro.status, mensagem: texto || mensagemPadrao(erro.status), campos: {} };
}

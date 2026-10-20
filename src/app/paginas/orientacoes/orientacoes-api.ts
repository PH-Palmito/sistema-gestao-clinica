import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { OrientacaoAtualizacaoRequest, OrientacaoRequest, OrientacaoResponse, TipoOrientacao } from '../../core/api/modelos';

export const URL_ORIENTACOES = '/api/enfermagem/orientacoes';

export type FiltroOrientacoes = {
  idPaciente?: number;
  idAtendimento?: number;
  tipo?: TipoOrientacao;
  ativo?: boolean;
};

/** Parâmetros de GET /api/enfermagem/orientacoes sem filtros vazios. */
export function paramsOrientacoes(filtro: FiltroOrientacoes): Record<string, string | number | boolean> {
  const params: Record<string, string | number | boolean> = {};
  for (const [chave, valor] of Object.entries(filtro)) {
    if (valor !== undefined && valor !== null) params[chave] = valor;
  }
  return params;
}

/**
 * Orientações de enfermagem. Regras do back:
 * registrar = colaborador COREN; editar = só quem registrou (enquanto ativa);
 * inativar = quem registrou ou ADMINISTRADOR; atendente não acessa.
 */
@Service()
export class OrientacoesApi {
  private readonly http = inject(HttpClient);

  criar(dados: OrientacaoRequest) {
    return firstValueFrom(this.http.post<OrientacaoResponse>(URL_ORIENTACOES, dados));
  }

  atualizar(id: number, dados: OrientacaoAtualizacaoRequest) {
    return firstValueFrom(this.http.put<OrientacaoResponse>(`${URL_ORIENTACOES}/${id}`, dados));
  }

  // DELETE inativa: o registro continua no histórico.
  inativar(id: number) {
    return firstValueFrom(this.http.delete<OrientacaoResponse>(`${URL_ORIENTACOES}/${id}`));
  }
}

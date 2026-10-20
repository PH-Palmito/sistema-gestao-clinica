import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MedicamentoRequest, MedicamentoResponse } from '../../core/api/modelos';

export const URL_MEDICAMENTOS = '/api/medicamentos';

@Service()
export class MedicamentosApi {
  private readonly http = inject(HttpClient);
  listar(ativo?: boolean) {
    return firstValueFrom(
      this.http.get<MedicamentoResponse[]>(URL_MEDICAMENTOS, {
        params: ativo === undefined ? {} : { ativo },
      }),
    );
  }
  criar(dados: MedicamentoRequest) {
    return firstValueFrom(this.http.post<MedicamentoResponse>(URL_MEDICAMENTOS, dados));
  }
  atualizar(id: number, dados: MedicamentoRequest) {
    return firstValueFrom(this.http.put<MedicamentoResponse>(`${URL_MEDICAMENTOS}/${id}`, dados));
  }
  inativar(id: number) {
    return firstValueFrom(this.http.delete<MedicamentoResponse>(`${URL_MEDICAMENTOS}/${id}`));
  }
  reativar(id: number) {
    return firstValueFrom(
      this.http.patch<MedicamentoResponse>(`${URL_MEDICAMENTOS}/${id}/reativar`, null),
    );
  }
  movimentar(id: number, tipo: 'ENTRADA' | 'SAIDA', quantidade: number, observacao: string) {
    return firstValueFrom(
      this.http.post<MedicamentoResponse>(`${URL_MEDICAMENTOS}/${id}/movimentacoes`, {
        tipo,
        quantidade,
        observacao,
      }),
    );
  }
}

import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { SetorRequest, SetorResponse } from '../../core/api/modelos';

export const URL_SETORES = '/api/admin/setores';

@Service()
export class SetoresApi {
  private readonly http = inject(HttpClient);

  criar(dados: SetorRequest) {
    return firstValueFrom(this.http.post<SetorResponse>(URL_SETORES, dados));
  }

  atualizar(id: number, dados: SetorRequest) {
    return firstValueFrom(this.http.put<SetorResponse>(`${URL_SETORES}/${id}`, dados));
  }

  // DELETE no back é exclusão lógica (status = false).
  inativar(id: number) {
    return firstValueFrom(this.http.delete<SetorResponse>(`${URL_SETORES}/${id}`));
  }

  reativar(id: number) {
    return firstValueFrom(this.http.patch<SetorResponse>(`${URL_SETORES}/${id}/reativar`, null));
  }
}

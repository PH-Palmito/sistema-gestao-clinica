import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ConvenioRequest, ConvenioResponse } from '../../core/api/modelos';

export const URL_CONVENIOS = '/api/admin/convenios';

@Service()
export class ConveniosApi {
  private readonly http = inject(HttpClient);
  criar(dados: ConvenioRequest) { return firstValueFrom(this.http.post<ConvenioResponse>(URL_CONVENIOS, dados)); }
  atualizar(id: number, dados: ConvenioRequest) { return firstValueFrom(this.http.put<ConvenioResponse>(`${URL_CONVENIOS}/${id}`, dados)); }
  inativar(id: number) { return firstValueFrom(this.http.delete<ConvenioResponse>(`${URL_CONVENIOS}/${id}`)); }
  reativar(id: number) { return firstValueFrom(this.http.patch<ConvenioResponse>(`${URL_CONVENIOS}/${id}/reativar`, null)); }
}

import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PacienteRequest, PacienteResponse } from '../../core/api/modelos';

export const URL_PACIENTES = '/api/pacientes';

@Service()
export class PacientesApi {
  private readonly http = inject(HttpClient);

  criar(dados: PacienteRequest) {
    return firstValueFrom(this.http.post<PacienteResponse>(URL_PACIENTES, dados));
  }

  buscarPorId(id: number) {
    return firstValueFrom(this.http.get<PacienteResponse>(`${URL_PACIENTES}/${id}`));
  }

  atualizar(id: number, dados: PacienteRequest) {
    return firstValueFrom(this.http.put<PacienteResponse>(`${URL_PACIENTES}/${id}`, dados));
  }

  inativar(id: number) {
    return firstValueFrom(this.http.delete<PacienteResponse>(`${URL_PACIENTES}/${id}`));
  }

  reativar(id: number) {
    return firstValueFrom(
      this.http.patch<PacienteResponse>(`${URL_PACIENTES}/${id}/reativar`, null),
    );
  }
}

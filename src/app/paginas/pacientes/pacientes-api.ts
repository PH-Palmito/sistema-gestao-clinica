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
}

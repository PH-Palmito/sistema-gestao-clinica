import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ClinicaRequest, ClinicaResponse } from '../../core/api/modelos';

// Serviço de referência: setores e convênios seguem exatamente o mesmo padrão
// (mesmos verbos HTTP e rotas, trocando /clinicas por /setores ou /convenios).
// A listagem é feita direto no componente com httpResource (ver clinicas.ts).
export const URL_CLINICAS = '/api/admin/clinicas';

@Service()
export class ClinicasApi {
  private readonly http = inject(HttpClient);

  criar(dados: ClinicaRequest) {
    return firstValueFrom(
      this.http.post<ClinicaResponse>(URL_CLINICAS, dados),
    );
  }

  atualizar(id: number, dados: ClinicaRequest) {
    return firstValueFrom(
      this.http.put<ClinicaResponse>(
        `${URL_CLINICAS}/${id}`,
        dados,
      ),
    );
  }

  // A inativação exige o motivo informado pelo administrador.
  inativar(id: number, motivo: string) {
    return firstValueFrom(
      this.http.patch<ClinicaResponse>(
        `${URL_CLINICAS}/${id}/inativar`,
        { motivo },
      ),
    );
  }

  reativar(id: number) {
    return firstValueFrom(
      this.http.patch<ClinicaResponse>(
        `${URL_CLINICAS}/${id}/reativar`,
        null,
      ),
    );
  }
}
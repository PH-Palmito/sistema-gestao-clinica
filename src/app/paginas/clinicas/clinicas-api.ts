import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ClinicaRequest, ClinicaResponse } from '../../core/api/modelos';

// Serviço de referência: setores e convênios seguem exatamente o mesmo padrão
// (mesmos verbos HTTP e rotas, trocando /clinicas por /setores ou /convenios).
// A listagem é feita direto no componente com httpResource (ver clinicas.ts).
export const URL_CLINICAS = '/api/admin/clinicas';

// 404 de "rota inexistente" vem do Spring sem o campo "mensagem"; 404 de "clínica não encontrada" vem com ele.
const temCorpoDeErro = (e: HttpErrorResponse) =>
  typeof e.error === 'object' && e.error !== null && 'mensagem' in e.error;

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

  // A inativação exige o motivo informado pelo administrador (PATCH /{id}/inativar).
  // Compatibilidade: enquanto a main do back não tiver essa rota, ele responde 404/405
  // e usamos a exclusão lógica antiga (DELETE /{id}), que não guarda o motivo.
  async inativar(id: number, motivo: string) {
    try {
      return await firstValueFrom(
        this.http.patch<ClinicaResponse>(`${URL_CLINICAS}/${id}/inativar`, { motivo }),
      );
    } catch (e) {
      if (e instanceof HttpErrorResponse && (e.status === 404 || e.status === 405) && !temCorpoDeErro(e)) {
        return firstValueFrom(this.http.delete<ClinicaResponse>(`${URL_CLINICAS}/${id}`));
      }
      throw e;
    }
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
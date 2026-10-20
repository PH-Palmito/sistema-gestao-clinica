import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AtendimentoResponse, PacienteResponse } from '../../core/api/modelos';

export type ProntuarioResponse = {
  idProntuario: number;
  paciente: PacienteResponse;
  dataCadastroProntuario: string;
  statusProntuario: boolean;
  motivoInativacaoProntuario: string | null;
  dataInativacaoProntuario: string | null;
  idConvenio: number | null;
  nomeConvenio: string | null;
  convenioAtivo: boolean | null;
};
export type ConvenioOpcao = { idConvenio: number; razaoSocialConvenio: string };
export type AtendimentoProntuarioResponse = {
  atendimento: AtendimentoResponse;
  classificacao: string | null;
  tratamento: string | null;
};
export const urlProntuario = (id: string | number) =>
  `/api/pacientes/${encodeURIComponent(id)}/prontuario`;

@Service()
export class ProntuarioApi {
  private readonly http = inject(HttpClient);
  convenio(id: string, idConvenio: number | null) {
    return firstValueFrom(
      this.http.put<ProntuarioResponse>(`${urlProntuario(id)}/convenio`, { idConvenio }),
    );
  }
  inativar(id: string, motivo: string) {
    return firstValueFrom(
      this.http.patch<ProntuarioResponse>(`${urlProntuario(id)}/inativar`, {
        motivo: motivo.trim(),
      }),
    );
  }
  reativar(id: string) {
    return firstValueFrom(
      this.http.patch<ProntuarioResponse>(`${urlProntuario(id)}/reativar`, null),
    );
  }
  detalhe(id: string, idAtendimento: number) {
    return firstValueFrom(
      this.http.get<AtendimentoProntuarioResponse>(
        `${urlProntuario(id)}/atendimentos/${idAtendimento}`,
      ),
    );
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SolicitacaoMedicacaoRequest, SolicitacaoMedicacaoResponse } from '../../core/api/modelos';
export const URL_SOLICITACOES_MEDICAMENTOS = '/api/solicitacoes-medicamentos';
@Injectable({providedIn:'root'}) export class SolicitacoesMedicamentosApi { private readonly http=inject(HttpClient); listar(){return firstValueFrom(this.http.get<SolicitacaoMedicacaoResponse[]>(URL_SOLICITACOES_MEDICAMENTOS));} criar(d:SolicitacaoMedicacaoRequest){return firstValueFrom(this.http.post<SolicitacaoMedicacaoResponse>(URL_SOLICITACOES_MEDICAMENTOS,d));} aprovar(id:number){return firstValueFrom(this.http.patch<SolicitacaoMedicacaoResponse>(`${URL_SOLICITACOES_MEDICAMENTOS}/${id}/aprovar`,null));} rejeitar(id:number){return firstValueFrom(this.http.patch<SolicitacaoMedicacaoResponse>(`${URL_SOLICITACOES_MEDICAMENTOS}/${id}/rejeitar`,null));} }

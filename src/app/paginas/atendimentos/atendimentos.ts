import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { lerErro } from '../../core/api/erros';
import { AgendamentoResponse, AtendimentoResponse } from '../../core/api/modelos';
import { formatarDataHora } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { ACOES, permite } from '../../core/auth/permissoes';
import { Sessao } from '../../core/auth/sessao';

@Component({
  selector: 'app-atendimentos',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge],
  templateUrl: './atendimentos.html',
})
export class Atendimentos {
  private readonly http = inject(HttpClient);
  private readonly toaster = inject(Toaster);
  private readonly sessao = inject(Sessao);
  protected readonly podeAtender = computed(() => permite(this.sessao, ACOES.conduzirAtendimento));
  protected readonly salvando = signal(false);
  protected readonly agenda = httpResource<AgendamentoResponse[]>(() => '/api/agendamentos');
  protected readonly lista = httpResource<AtendimentoResponse[]>(() => '/api/atendimentos');
  protected readonly agendados = computed(() =>
    (this.agenda.hasValue() ? this.agenda.value() : []).filter((a) => a.status === 'AGENDADO'),
  );
  protected readonly erro = computed(() =>
    this.lista.error() ? lerErro(this.lista.error()).mensagem : null,
  );
  protected readonly formatarDataHora = formatarDataHora;
  protected idAgendamento = '';
  protected sintomas = '';
  protected diagnostico = '';

  protected async iniciar() {
    if (this.salvando()) return;
    this.salvando.set(true);
    try {
      await firstValueFrom(
        this.http.post('/api/atendimentos', {
          idAgendamento: Number(this.idAgendamento),
          sintomasAtendimento: this.sintomas,
          diagnosticoColaboradorAtendimento: this.diagnostico,
        }),
      );
      this.idAgendamento = '';
      this.sintomas = '';
      this.diagnostico = '';
      this.lista.reload();
      this.agenda.reload();
      this.toaster.sucesso('Atendimento iniciado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
  protected async finalizar(id: number) {
    try {
      await firstValueFrom(this.http.patch(`/api/atendimentos/${id}/finalizar`, null));
      this.lista.reload();
      this.agenda.reload();
      this.toaster.sucesso('Atendimento finalizado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    }
  }
}

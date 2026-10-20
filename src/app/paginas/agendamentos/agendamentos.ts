import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { lerErro } from '../../core/api/erros';
import { AgendamentoResponse, PacienteResponse, ProfissionalResponse } from '../../core/api/modelos';
import { formatarCpf, formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { CabecalhoPagina, EstadoVazio } from '../../shared/ui';
import { ACOES, permite } from '../../core/auth/permissoes';
import { Sessao } from '../../core/auth/sessao';
import { FormsModule } from '@angular/forms';
import { Gaveta } from '../../shared/gaveta';
import { FormPaciente } from '../pacientes/form-paciente';

@Component({
  selector: 'app-agendamentos',
  imports: [CabecalhoPagina, EstadoVazio, FormsModule, Gaveta, FormPaciente],
  templateUrl: './agendamentos.html',
})
export class Agendamentos {
  private readonly http = inject(HttpClient);
  private readonly toaster = inject(Toaster);
  private readonly sessao = inject(Sessao);
  protected readonly podeAgendar = computed(() => permite(this.sessao, ACOES.gerenciarAgenda));
  protected readonly salvando = signal(false);
  protected readonly dia = signal(new Date().toLocaleDateString('en-CA'));
  protected readonly pacientes = httpResource<PacienteResponse[]>(() => ({
    url: '/api/pacientes',
    params: { ativo: true },
  }));
  protected readonly colaboradores = httpResource<ProfissionalResponse[]>(() =>
    this.podeAgendar() ? '/api/agendamentos/profissionais' : undefined,
  );
  protected readonly agenda = httpResource<AgendamentoResponse[]>(() => ({
    url: '/api/agendamentos',
    params: { dia: this.dia() },
  }));
  protected readonly erro = computed(() =>
    this.agenda.error() ? lerErro(this.agenda.error()).mensagem : null,
  );
  protected readonly formatarData = formatarData;
  protected readonly formatarCpf = formatarCpf;
  protected readonly formPacienteAberto = signal(false);
  protected idPaciente = '';
  protected idColaborador = '';
  protected horario = '';

  protected aoCadastrarPaciente(paciente: PacienteResponse) {
    this.pacientes.update((lista) => [
      ...(lista ?? []).filter((p) => p.idPaciente !== paciente.idPaciente),
      paciente,
    ]);
    this.idPaciente = String(paciente.idPaciente);
    this.formPacienteAberto.set(false);
  }
  protected async agendar() {
    if (this.salvando()) return;
    this.salvando.set(true);
    try {
      await firstValueFrom(
        this.http.post('/api/agendamentos', {
          idPaciente: Number(this.idPaciente),
          idColaborador: Number(this.idColaborador),
          diaAgendamento: this.dia(),
          horarioAgendamento: this.horario,
        }),
      );
      this.horario = '';
      this.agenda.reload();
      this.toaster.sucesso('Consulta agendada');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
  protected async cancelar(id: number) {
    try {
      await firstValueFrom(this.http.patch(`/api/agendamentos/${id}/cancelar`, null));
      this.agenda.reload();
      this.toaster.sucesso('Agendamento cancelado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    }
  }
}

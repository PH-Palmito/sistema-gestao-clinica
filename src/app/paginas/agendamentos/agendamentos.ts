import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { lerErro } from '../../core/api/erros';
import { AgendamentoResponse, PacienteResponse, UsuarioResumo } from '../../core/api/modelos';
import { formatarCpf, formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { CabecalhoPagina, EstadoVazio } from '../../shared/ui';
import { Sessao } from '../../core/auth/sessao';

@Component({
  selector: 'app-agendamentos',
  imports: [CabecalhoPagina, EstadoVazio],
  templateUrl: './agendamentos.html',
})
export class Agendamentos {
  private readonly http = inject(HttpClient);
  private readonly toaster = inject(Toaster);
  private readonly sessao = inject(Sessao);
  protected readonly podeAgendar = computed(
    () => this.sessao.temPerfil('ADMINISTRADOR') || this.sessao.temPerfil('ATENDENTE'),
  );
  protected readonly salvando = signal(false);
  protected readonly dia = signal(new Date().toLocaleDateString('en-CA'));
  protected readonly pacientes = httpResource<PacienteResponse[]>(() => ({
    url: '/api/pacientes',
    params: { ativo: true },
  }));
  protected readonly colaboradores = httpResource<UsuarioResumo[]>(() =>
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
  protected pacienteNome = '';
  protected pacienteCpf = '';
  protected idPaciente = '';
  protected idColaborador = '';
  protected horario = '';

  protected async cadastrarPaciente() {
    if (this.salvando()) return;
    this.salvando.set(true);
    try {
      await firstValueFrom(
        this.http.post('/api/pacientes', {
          nomePaciente: this.pacienteNome,
          cpfPaciente: this.pacienteCpf.replace(/\D/g, ''),
        }),
      );
      this.pacienteNome = '';
      this.pacienteCpf = '';
      this.pacientes.reload();
      this.toaster.sucesso('Paciente cadastrado e prontuário criado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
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

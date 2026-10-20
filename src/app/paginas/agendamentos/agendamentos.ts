import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { lerErro } from '../../core/api/erros';
import {
  AgendamentoResponse,
  DisponibilidadeResponse,
  PacienteResponse,
  ProfissionalResponse,
} from '../../core/api/modelos';
import { ROTULO_DIA, ROTULO_TURNO, formatarCpf, formatarData, formatarHora } from '../../core/formatacao';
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
  protected readonly idColaborador = signal('');
  protected readonly horario = signal('');
  protected readonly rotuloDia = ROTULO_DIA;
  protected readonly rotuloTurno = ROTULO_TURNO;
  protected readonly formatarHora = formatarHora;

  /** "Nome — Especialidade (CRM)" no seletor de profissional. */
  protected rotuloProfissional(p: ProfissionalResponse): string {
    const detalhe = [p.especialidade, p.tipoConselho ? `(${p.tipoConselho})` : ''].filter(Boolean).join(' ');
    return detalhe ? `${p.nomeUsuario} — ${detalhe}` : p.nomeUsuario;
  }

  // Disponibilidade do profissional no dia escolhido (horários da escala e já ocupados).
  protected readonly disponibilidade = httpResource<DisponibilidadeResponse>(() =>
    this.podeAgendar() && this.idColaborador() && this.dia()
      ? {
          url: `/api/agendamentos/profissionais/${this.idColaborador()}/disponibilidade`,
          params: { dia: this.dia() },
        }
      : undefined,
  );
  private readonly disp = computed(() => (this.disponibilidade.hasValue() ? this.disponibilidade.value() : null));
  private readonly ocupados = computed(() => new Set((this.disp()?.horariosOcupados ?? []).map(formatarHora)));

  /** Horários livres de 30 em 30 minutos dentro da escala do dia (sem escala: não sugere). */
  protected readonly horariosLivres = computed(() => {
    const d = this.disp();
    if (!d?.possuiEscala || !d.atendeNoDia) return [];
    const livres: string[] = [];
    for (const faixa of d.horarios) {
      const fim = minutos(faixa.horarioFim) || 24 * 60; // "00:00" no fim = meia-noite
      for (let m = minutos(faixa.horarioInicio); m < fim; m += 30) {
        const hora = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
        if (!this.ocupados().has(hora)) livres.push(hora);
      }
    }
    return livres;
  });

  /** Aviso que impede agendar (o back também recusa com 400). */
  protected readonly bloqueio = computed(() => {
    const d = this.disp();
    const horario = this.horario();
    if (!d) return null;
    if (d.possuiEscala && !d.atendeNoDia) {
      return `${d.nomeColaborador} não atende nesse dia (${ROTULO_DIA[d.diaSemana] ?? d.diaSemana}). Escolha outro dia ou profissional.`;
    }
    if (!horario) return null;
    if (this.ocupados().has(horario)) return 'Esse horário já está ocupado. Escolha outro.';
    if (d.possuiEscala) {
      const m = minutos(horario);
      const dentro = d.horarios.some((f) => m >= minutos(f.horarioInicio) && m < (minutos(f.horarioFim) || 24 * 60));
      if (!dentro) return 'Esse horário está fora da escala do profissional.';
    }
    return null;
  });

  protected aoCadastrarPaciente(paciente: PacienteResponse) {
    this.pacientes.update((lista) => [
      ...(lista ?? []).filter((p) => p.idPaciente !== paciente.idPaciente),
      paciente,
    ]);
    this.idPaciente = String(paciente.idPaciente);
    this.formPacienteAberto.set(false);
  }
  protected async agendar() {
    if (this.salvando() || this.bloqueio()) return;
    this.salvando.set(true);
    try {
      await firstValueFrom(
        this.http.post('/api/agendamentos', {
          idPaciente: Number(this.idPaciente),
          idColaborador: Number(this.idColaborador()),
          diaAgendamento: this.dia(),
          horarioAgendamento: this.horario(),
        }),
      );
      this.horario.set('');
      this.agenda.reload();
      this.disponibilidade.reload();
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
      this.disponibilidade.reload();
      this.toaster.sucesso('Agendamento cancelado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    }
  }
}

/** "08:30" ou "08:30:00" -> minutos desde a meia-noite. */
function minutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + (m || 0);
}

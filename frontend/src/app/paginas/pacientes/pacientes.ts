import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { PacienteResponse } from '../../core/api/modelos';
import { formatarCpf, formatarData } from '../../core/formatacao';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { FormPaciente } from './form-paciente';
import { PacientesApi, URL_PACIENTES } from './pacientes-api';
import { ACOES, permite } from '../../core/auth/permissoes';
import { Sessao } from '../../core/auth/sessao';
import { Router, RouterLink } from '@angular/router';
import { Toaster } from '../../core/toast';

@Component({
  selector: 'app-pacientes',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge, Gaveta, Icone, FormPaciente, RouterLink],
  templateUrl: './pacientes.html',
})
export class Pacientes {
  protected readonly rotaPacientes = inject(Router).url.startsWith('/preview/')
    ? '/preview/pacientes'
    : '/pacientes';
  private readonly api = inject(PacientesApi);
  private readonly sessao = inject(Sessao);
  private readonly toaster = inject(Toaster);
  protected readonly podeGerenciar = computed(
    () => permite(this.sessao, ACOES.gerenciarPacientes),
  );
  protected readonly filtro = signal<'todos' | 'ativos' | 'inativos'>('ativos');
  protected readonly busca = signal('');
  protected readonly lista = httpResource<PacienteResponse[]>(() => {
    const params: Record<string, boolean> =
      this.filtro() === 'todos' ? {} : { ativo: this.filtro() === 'ativos' };
    return { url: URL_PACIENTES, params };
  });
  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });
  protected readonly pacientes = computed(() => {
    const todos = this.lista.hasValue() ? this.lista.value() : [];
    const termo = this.busca().trim().toLowerCase();
    if (!termo) return todos;
    const digitos = termo.replace(/\D/g, '');
    return todos.filter(
      (paciente) =>
        paciente.nomePaciente.toLowerCase().includes(termo) ||
        (digitos !== '' && paciente.cpfPaciente.includes(digitos)),
    );
  });
  protected readonly formAberto = signal(false);
  protected readonly emEdicao = signal<PacienteResponse | null>(null);
  protected readonly detalhe = signal<PacienteResponse | null>(null);
  protected readonly carregandoDetalhe = signal<number | null>(null);
  protected readonly confirmando = signal<PacienteResponse | null>(null);
  protected readonly alterandoStatus = signal(false);
  protected readonly formatarCpf = formatarCpf;
  protected readonly formatarData = formatarData;

  protected abrirForm(paciente: PacienteResponse | null = null) {
    if (!this.podeGerenciar()) return;
    this.emEdicao.set(paciente);
    this.formAberto.set(true);
  }

  protected async consultar(id: number) {
    if (this.carregandoDetalhe() !== null) return;
    this.carregandoDetalhe.set(id);
    try {
      this.detalhe.set(await this.api.buscarPorId(id));
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.carregandoDetalhe.set(null);
    }
  }

  protected async confirmarStatus() {
    const paciente = this.confirmando();
    if (!paciente || this.alterandoStatus() || !this.podeGerenciar()) return;
    const estavaAtivo = paciente.statusPaciente;
    this.alterandoStatus.set(true);
    try {
      if (estavaAtivo) await this.api.inativar(paciente.idPaciente);
      else await this.api.reativar(paciente.idPaciente);
      this.toaster.sucesso(estavaAtivo ? 'Paciente inativado' : 'Paciente reativado');
      this.confirmando.set(null);
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.alterandoStatus.set(false);
    }
  }

  protected aoSalvar() {
    this.formAberto.set(false);
    this.lista.reload();
  }
}

import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ACOES, permite } from '../../core/auth/permissoes';
import { Sessao } from '../../core/auth/sessao';
import { Pagina, AtendimentoResponse } from '../../core/api/modelos';
import { lerErro } from '../../core/api/erros';
import { formatarCpf, formatarData, formatarDataHora } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Gaveta } from '../../shared/gaveta';
import { ListaOrientacoes } from '../orientacoes/lista-orientacoes';
import { CabecalhoPagina, StatusBadge, EstadoVazio } from '../../shared/ui';
import {
  ProntuarioApi,
  ProntuarioResponse,
  ConvenioOpcao,
  AtendimentoProntuarioResponse,
  urlProntuario,
} from './prontuario-api';

@Component({
  selector: 'app-prontuario',
  imports: [RouterLink, Gaveta, CabecalhoPagina, StatusBadge, EstadoVazio, ListaOrientacoes],
  templateUrl: './prontuario.html',
})
export class Prontuario {
  readonly idPaciente = input.required<string>();
  /** ?atendimento=ID (atalho vindo da tela de atendimentos): abre direto nas orientações daquele atendimento. */
  readonly atendimento = input<string>();
  protected readonly idPacienteNumero = computed(() => Number(this.idPaciente()));
  protected readonly idAtendimentoAtalho = computed(() => (this.atendimento() ? Number(this.atendimento()) : null));
  private readonly api = inject(ProntuarioApi);
  private readonly sessao = inject(Sessao);
  private readonly toaster = inject(Toaster);
  private readonly router = inject(Router);
  protected readonly voltar = this.router.url.startsWith('/preview/')
    ? '/preview/pacientes'
    : '/pacientes';
  protected readonly administrador = computed(() => permite(this.sessao, ACOES.alterarStatusProntuario));
  protected readonly podeConvenio = computed(
    () => permite(this.sessao, ACOES.vincularConvenioProntuario),
  );
  protected readonly podeClinico = computed(
    () => permite(this.sessao, ACOES.verConteudoClinico),
  );
  protected readonly pagina = signal(0);
  protected readonly prontuario = httpResource<ProntuarioResponse>(() =>
    urlProntuario(this.idPaciente()),
  );
  protected readonly ativo = computed(() =>
    this.prontuario.hasValue() ? this.prontuario.value().statusProntuario : true,
  );
  protected readonly convenios = httpResource<ConvenioOpcao[]>(() =>
    this.podeConvenio() && this.prontuario.hasValue() ? '/api/prontuarios/convenios' : undefined,
  );
  protected readonly historico = httpResource<Pagina<AtendimentoResponse>>(() =>
    this.podeClinico() && this.prontuario.hasValue()
      ? { url: `${urlProntuario(this.idPaciente())}/atendimentos`, params: { page: this.pagina() } }
      : undefined,
  );
  protected readonly selecionado = signal('');
  protected readonly alterouConvenio = computed(
    () =>
      this.prontuario.hasValue() &&
      (this.selecionado() ? Number(this.selecionado()) : null) !==
        this.prontuario.value().idConvenio,
  );
  protected readonly salvando = signal(false);
  protected readonly confirmacao = signal(false);
  protected readonly detalhe = signal<AtendimentoProntuarioResponse | null>(null);
  protected readonly carregandoDetalhe = signal(false);
  protected motivo = '';
  protected readonly erro = lerErro;
  protected readonly formatarCpf = formatarCpf;
  protected readonly formatarData = formatarData;
  protected readonly formatarDataHora = formatarDataHora;

  constructor() {
    // Atalho do atendimento: depois de carregar o prontuário, rola até as orientações.
    let rolou = false;
    effect(() => {
      if (!rolou && this.idAtendimentoAtalho() && this.prontuario.hasValue() && this.podeClinico()) {
        rolou = true;
        setTimeout(() => document.getElementById('orientacoes')?.scrollIntoView({ behavior: 'smooth' }), 150);
      }
    });
    effect(() => {
      this.idPaciente();
      this.pagina.set(0);
      this.detalhe.set(null);
      this.confirmacao.set(false);
    });
    effect(() => {
      const p = this.prontuario.hasValue() ? this.prontuario.value() : undefined;
      if (p) this.selecionado.set(p.idConvenio === null ? '' : String(p.idConvenio));
    });
  }
  protected paginar(delta: number) {
    this.pagina.update((v) => Math.max(0, v + delta));
  }
  protected async salvarConvenio() {
    if (!this.podeConvenio() || this.salvando() || !this.alterouConvenio()) return;
    this.salvando.set(true);
    try {
      await this.api.convenio(
        this.idPaciente(),
        this.selecionado() ? Number(this.selecionado()) : null,
      );
      this.prontuario.reload();
      this.toaster.sucesso('Convênio do prontuário atualizado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
  protected abrirStatus() {
    this.motivo = '';
    this.confirmacao.set(true);
  }
  protected async confirmarStatus() {
    if (!this.administrador() || this.salvando() || !this.prontuario.hasValue()) return;
    const ativo = this.prontuario.value().statusProntuario;
    if (ativo && !this.motivo.trim()) return;
    this.salvando.set(true);
    try {
      if (ativo) await this.api.inativar(this.idPaciente(), this.motivo);
      else await this.api.reativar(this.idPaciente());
      this.prontuario.reload();
      this.confirmacao.set(false);
      this.toaster.sucesso(ativo ? 'Prontuário inativado' : 'Prontuário reativado');
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
  protected async abrirAtendimento(id: number) {
    if (!this.podeClinico() || this.carregandoDetalhe()) return;
    this.carregandoDetalhe.set(true);
    const idPaciente = this.idPaciente();
    try {
      const detalhe = await this.api.detalhe(idPaciente, id);
      if (this.idPaciente() === idPaciente) this.detalhe.set(detalhe);
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.carregandoDetalhe.set(false);
    }
  }
}

import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { OrientacaoResponse, PacienteResponse, TipoOrientacao } from '../../core/api/modelos';
import { ACOES, permite, podeRegistrarOrientacao } from '../../core/auth/permissoes';
import { Sessao } from '../../core/auth/sessao';
import { ROTULO_TIPO_ORIENTACAO, formatarCpf, formatarDataHora } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { StatusBadge } from '../../shared/ui';
import { OrientacoesApi, URL_ORIENTACOES, paramsOrientacoes } from './orientacoes-api';

const LIMITE_DESCRICAO = 2000;

/**
 * Lista de orientações de enfermagem (mais recentes primeiro) com filtro por tipo e registro/edição.
 * - No prontuário: [idPaciente] fixo (e [idAtendimento] quando vem do atalho do atendimento).
 * - Na tela "Orientações de enfermagem": sem idPaciente, mostra todas e pede o paciente ao registrar.
 */
@Component({
  selector: 'app-lista-orientacoes',
  imports: [Gaveta, Icone, StatusBadge],
  templateUrl: './lista-orientacoes.html',
})
export class ListaOrientacoes {
  private readonly api = inject(OrientacoesApi);
  private readonly sessao = inject(Sessao);
  private readonly toaster = inject(Toaster);

  readonly idPaciente = input<number | null>(null);
  readonly idAtendimento = input<number | null>(null);

  protected readonly tipos = Object.entries(ROTULO_TIPO_ORIENTACAO).map(([valor, rotulo]) => ({
    valor: valor as TipoOrientacao,
    rotulo,
  }));
  protected readonly rotuloTipo = ROTULO_TIPO_ORIENTACAO;
  protected readonly formatarDataHora = formatarDataHora;
  protected readonly formatarCpf = formatarCpf;
  protected readonly limite = LIMITE_DESCRICAO;

  // ---------- Filtros ----------
  protected readonly tipo = signal<TipoOrientacao | ''>('');
  protected readonly incluirInativas = signal(false);
  protected readonly somenteDoAtendimento = signal(true);

  protected readonly lista = httpResource<OrientacaoResponse[]>(() => ({
    url: URL_ORIENTACOES,
    params: paramsOrientacoes({
      idPaciente: this.idPaciente() ?? undefined,
      idAtendimento: this.idAtendimento() && this.somenteDoAtendimento() ? (this.idAtendimento() ?? undefined) : undefined,
      tipo: this.tipo() || undefined,
      ativo: this.incluirInativas() ? undefined : true,
    }),
  }));
  protected readonly orientacoes = computed(() => (this.lista.hasValue() ? this.lista.value() : []));
  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });

  // ---------- Permissões (botões; quem bloqueia de verdade é o back) ----------
  private readonly idUsuarioLogado = computed(() => this.sessao.usuario?.()?.idUsuario ?? null);
  protected readonly podeRegistrar = computed(() =>
    podeRegistrarOrientacao(
      ['ADMINISTRADOR', 'ATENDENTE', 'COLABORADOR'].filter((p) => this.sessao.temPerfil(p)),
      this.sessao.tipoConselho?.() ?? null,
    ),
  );
  protected podeEditar(o: OrientacaoResponse) {
    return o.statusOrientacao && o.idColaborador === this.idUsuarioLogado();
  }
  protected podeInativar(o: OrientacaoResponse) {
    return (
      o.statusOrientacao &&
      (o.idColaborador === this.idUsuarioLogado() || permite(this.sessao, ACOES.inativarQualquerOrientacao))
    );
  }

  /** "ENFERMEIRA TESTE, COREN 654321" (só profissional COREN registra orientação). */
  protected autoria(o: OrientacaoResponse) {
    return o.numeroConselhoColaborador ? `${o.nomeColaborador}, COREN ${o.numeroConselhoColaborador}` : o.nomeColaborador;
  }

  // ---------- Formulário (gaveta) ----------
  protected readonly formAberto = signal(false);
  protected readonly emEdicao = signal<OrientacaoResponse | null>(null);
  protected readonly formTipo = signal<TipoOrientacao | ''>('');
  protected readonly formDescricao = signal('');
  protected readonly formPaciente = signal('');
  protected readonly vincularAtendimento = signal(true);
  protected readonly erroForm = signal<string | null>(null);
  protected readonly salvando = signal(false);

  // Pacientes só são buscados quando é preciso escolher (tela geral, ao registrar).
  protected readonly pacientes = httpResource<PacienteResponse[]>(() =>
    this.formAberto() && !this.emEdicao() && this.idPaciente() === null
      ? { url: '/api/pacientes', params: { ativo: true } }
      : undefined,
  );

  protected abrirNova() {
    this.emEdicao.set(null);
    this.formTipo.set('');
    this.formDescricao.set('');
    this.formPaciente.set('');
    this.vincularAtendimento.set(true);
    this.erroForm.set(null);
    this.formAberto.set(true);
  }

  protected abrirEdicao(o: OrientacaoResponse) {
    this.emEdicao.set(o);
    this.formTipo.set(o.tipoOrientacao);
    this.formDescricao.set(o.descricaoOrientacao);
    this.erroForm.set(null);
    this.formAberto.set(true);
  }

  protected async salvar(evento: Event) {
    evento.preventDefault();
    const tipo = this.formTipo();
    const descricao = this.formDescricao().trim();
    const idPaciente = this.idPaciente() ?? (this.formPaciente() ? Number(this.formPaciente()) : null);
    const editando = this.emEdicao();

    if (!editando && !idPaciente) return this.erroForm.set('Selecione o paciente.');
    if (!tipo) return this.erroForm.set('Selecione o tipo de orientação.');
    if (!descricao) return this.erroForm.set('Descreva a orientação.');
    if (descricao.length > LIMITE_DESCRICAO) return this.erroForm.set(`Use no máximo ${LIMITE_DESCRICAO} caracteres.`);

    this.salvando.set(true);
    this.erroForm.set(null);
    try {
      if (editando) {
        await this.api.atualizar(editando.idOrientacaoEnfermagem, { tipoOrientacao: tipo, descricaoOrientacao: descricao });
        this.toaster.sucesso('Orientação atualizada');
      } else {
        await this.api.criar({
          idPaciente: idPaciente!,
          idAtendimento: this.vincularAtendimento() ? this.idAtendimento() : null,
          tipoOrientacao: tipo,
          descricaoOrientacao: descricao,
        });
        this.toaster.sucesso('Orientação registrada');
      }
      this.formAberto.set(false);
      this.lista.reload();
    } catch (e) {
      const erro = lerErro(e);
      this.erroForm.set(Object.values(erro.campos)[0] ?? erro.mensagem);
    } finally {
      this.salvando.set(false);
    }
  }

  // ---------- Inativação ----------
  protected readonly inativando = signal<OrientacaoResponse | null>(null);

  protected async confirmarInativacao(o: OrientacaoResponse) {
    this.salvando.set(true);
    try {
      await this.api.inativar(o.idOrientacaoEnfermagem);
      this.toaster.sucesso('Orientação inativada');
      this.inativando.set(null);
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
}

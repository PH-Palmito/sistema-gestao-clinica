import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { AcaoAdministrativa, LogAdministrativoResponse, Pagina } from '../../core/api/modelos';
import {
  ROTULO_ACAO,
  ROTULO_ENTIDADE_ITEM,
  formatarCpf,
  rotuloEntidade,
  formatarDataHora,
  somenteDigitos,
} from '../../core/formatacao';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio } from '../../shared/ui';

const TAMANHO_PAGINA = 20;
// Período padrão: últimos 30 dias (o mesmo do resumo do Painel).
const hoje = () => new Date().toLocaleDateString('en-CA');
const trintaDiasAtras = () => new Date(Date.now() - 29 * 86_400_000).toLocaleDateString('en-CA');

/**
 * Histórico administrativo (GET /api/admin/logs, só ADMINISTRADOR): tudo o que foi criado, alterado,
 * inativado ou reativado, com filtros por período, ação, área e CPF de quem fez. Paginado pelo back.
 */
@Component({
  selector: 'app-logs',
  imports: [CabecalhoPagina, EstadoVazio, Icone],
  templateUrl: './logs.html',
})
export class Logs {
  protected readonly acoes = Object.entries(ROTULO_ACAO).map(([valor, rotulo]) => ({ valor, rotulo }));
  protected readonly entidades = Object.entries(ROTULO_ENTIDADE_ITEM).map(([valor, rotulo]) => ({ valor, rotulo }));
  protected readonly rotuloAcao = ROTULO_ACAO;
  protected readonly rotuloEntidade = rotuloEntidade;
  protected readonly formatarCpf = formatarCpf;
  protected readonly formatarDataHora = formatarDataHora;
  protected readonly corAcao: Record<string, string> = {
    CRIACAO: 'bg-pine-wash text-pine',
    ATUALIZACAO: 'bg-surface text-ink border border-line',
    INATIVACAO: 'bg-amber-wash text-amber-ink',
    REATIVACAO: 'bg-pine-wash text-pine-strong',
  };

  // ---------- Filtros ----------
  private readonly inicioPadrao = trintaDiasAtras();
  private readonly fimPadrao = hoje();
  protected readonly inicio = signal(this.inicioPadrao);
  protected readonly fim = signal(this.fimPadrao);
  protected readonly acao = signal<AcaoAdministrativa | ''>('');
  protected readonly entidade = signal('');
  protected readonly cpf = signal('');
  protected readonly pagina = signal(0);

  protected readonly erroPeriodo = computed(() =>
    this.inicio() && this.fim() && this.inicio() > this.fim() ? 'A data inicial precisa ser antes da final.' : null,
  );
  protected readonly filtrando = computed(
    () =>
      this.inicio() !== this.inicioPadrao ||
      this.fim() !== this.fimPadrao ||
      !!(this.acao() || this.entidade() || this.cpf()),
  );

  protected readonly resultado = httpResource<Pagina<LogAdministrativoResponse>>(() => {
    if (this.erroPeriodo()) return undefined;
    const params: Record<string, string | number> = { page: this.pagina(), size: TAMANHO_PAGINA };
    if (this.inicio()) params['inicio'] = this.inicio();
    if (this.fim()) params['fim'] = this.fim();
    if (this.acao()) params['acao'] = this.acao();
    if (this.entidade()) params['entidade'] = this.entidade();
    const cpf = somenteDigitos(this.cpf());
    if (cpf.length === 11) params['cpfUsuario'] = cpf;
    return { url: '/api/admin/logs', params };
  });

  protected readonly logs = computed(() => (this.resultado.hasValue() ? this.resultado.value().content : []));
  protected readonly info = computed(() => (this.resultado.hasValue() ? this.resultado.value().page : null));
  protected readonly erro = computed(() => {
    const erro = this.resultado.error();
    return erro ? lerErro(erro).mensagem : null;
  });

  /** Qualquer mudança de filtro volta para a primeira página. */
  protected filtrar(campo: 'inicio' | 'fim' | 'acao' | 'entidade' | 'cpf', valor: string) {
    if (campo === 'acao') this.acao.set(valor as AcaoAdministrativa | '');
    else this[campo].set(valor);
    this.pagina.set(0);
  }

  protected limparFiltros() {
    this.inicio.set(this.inicioPadrao);
    this.fim.set(this.fimPadrao);
    this.acao.set('');
    this.entidade.set('');
    this.cpf.set('');
    this.pagina.set(0);
  }

  protected paginar(delta: number) {
    const total = this.info()?.totalPages ?? 1;
    this.pagina.update((p) => Math.min(Math.max(0, p + delta), Math.max(0, total - 1)));
  }
}

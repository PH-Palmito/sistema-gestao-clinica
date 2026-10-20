import { httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { lerErro } from '../../core/api/erros';
import { ClinicaResponse, RelatorioLogsResumo } from '../../core/api/modelos';
import { formatarCpf, formatarData, ROTULO_ACAO, ROTULO_ENTIDADE, rotuloEntidade } from '../../core/formatacao';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina } from '../../shared/ui';

interface Linha {
  chave: string;
  rotulo: string;
  total: number;
  percentual: number;
}

/** Lista de barras horizontais (maior valor = 100%). */
@Component({
  selector: 'app-barras',
  host: { class: 'block' },
  template: `
    <h2 class="font-display text-xl font-semibold">{{ titulo() }}</h2>
    @if (linhas().length === 0) {
      <p class="mt-4 text-sm text-ink-soft">Nenhum registro no período.</p>
    } @else {
      <ul class="mt-4 space-y-3">
        @for (linha of linhas(); track linha.chave; let i = $index) {
          <li>
            <div class="flex justify-between text-sm">
              <span>{{ linha.rotulo }}</span>
              <span class="font-bold tabular-nums">{{ linha.total }}</span>
            </div>
            <div class="mt-1 h-2 overflow-hidden rounded-full bg-pine-wash">
              <div
                class="anim-crescer h-full rounded-full bg-pine"
                [style.width.%]="linha.percentual"
                [style.animation-delay.ms]="i * 100"
              ></div>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class Barras {
  readonly titulo = input.required<string>();
  readonly dados = input.required<Record<string, number>>();
  readonly rotulos = input<Record<string, string>>({});
  readonly formatarChave = input<(chave: string) => string>();

  protected readonly linhas = computed<Linha[]>(() => {
    const entradas = Object.entries(this.dados()).sort((a, b) => b[1] - a[1]);
    const maior = entradas[0]?.[1] || 1;
    return entradas.map(([chave, total]) => ({
      chave,
      total,
      rotulo: this.rotulos()[chave] ?? this.formatarChave()?.(chave) ?? chave,
      percentual: (total / maior) * 100,
    }));
  });
}

@Component({
  selector: 'app-painel',
  imports: [RouterLink, CabecalhoPagina, Barras, Icone],
  templateUrl: './painel.html',
})
export class Painel {
  protected readonly resumo = httpResource<RelatorioLogsResumo>(() => '/api/admin/logs/resumo');
  protected readonly clinicas = httpResource<ClinicaResponse[]>(() => '/api/admin/clinicas');

  protected readonly rotuloAcao = ROTULO_ACAO;
  protected readonly rotuloEntidade = ROTULO_ENTIDADE;
  protected readonly rotuloEntidadePlural = (chave: string) => rotuloEntidade(chave, true);
  protected readonly formatarCpf = (cpf: string) => formatarCpf(cpf);

  protected readonly erroResumo = computed(() => {
    const erro = this.resumo.error();
    return erro ? lerErro(erro) : null;
  });

  protected readonly descricao = computed(() => {
    if (this.resumo.hasValue()) {
      const { inicio, fim } = this.resumo.value();
      return `Atividade administrativa de ${formatarData(inicio)} a ${formatarData(fim)}.`;
    }
    return this.resumo.error() ? 'Atividade administrativa dos últimos 30 dias.' : 'Carregando atividade dos últimos 30 dias.';
  });

  protected readonly contagem = computed(() => {
    if (!this.clinicas.hasValue()) return null;
    const lista = this.clinicas.value();
    const ativas = lista.filter((c) => c.statusClinica).length;
    return { ativas, inativas: lista.length - ativas };
  });
}

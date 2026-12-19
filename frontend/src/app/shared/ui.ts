import { Component, input } from '@angular/core';
import { Icone } from './icone';

/** Título da página com descrição e área de ações (botões projetados). */
@Component({
  selector: 'app-cabecalho-pagina',
  host: { class: 'mb-8 flex flex-wrap items-end justify-between gap-4' },
  template: `
    <div class="max-w-2xl">
      <h1 class="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{{ titulo() }}</h1>
      @if (descricao()) {
        <p class="mt-2 text-ink-soft">{{ descricao() }}</p>
      }
    </div>
    <div class="flex flex-wrap gap-2"><ng-content /></div>
  `,
})
export class CabecalhoPagina {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>();
}

/** Selo Ativa / Inativa. */
@Component({
  selector: 'app-status',
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
      [class]="ativo() ? 'bg-pine-wash text-pine' : 'bg-amber-wash text-amber-ink'"
    >
      <span class="size-1.5 rounded-full" [class]="ativo() ? 'bg-pine' : 'bg-amber'"></span>
      {{ ativo() ? rotuloAtivo() : rotuloInativo() }}
    </span>
  `,
})
export class StatusBadge {
  readonly ativo = input.required<boolean | null>();
  readonly rotuloAtivo = input('Ativa');
  readonly rotuloInativo = input('Inativa');
}

/** Lista vazia: explica o que fazer e oferece a ação (projetada). */
@Component({
  selector: 'app-estado-vazio',
  host: { class: 'block rounded-2xl border border-dashed border-line px-6 py-14 text-center' },
  template: `
    <p class="font-display text-xl font-semibold">{{ titulo() }}</p>
    <p class="mx-auto mt-2 max-w-md text-sm text-ink-soft">{{ texto() }}</p>
    <div class="mt-6 flex justify-center empty:hidden"><ng-content /></div>
  `,
})
export class EstadoVazio {
  readonly titulo = input.required<string>();
  readonly texto = input.required<string>();
}

/** Tela provisória dos módulos ainda não implementados. Use paginas/clinicas como modelo. */
@Component({
  selector: 'app-em-construcao',
  imports: [CabecalhoPagina, Icone],
  template: `
    <app-cabecalho-pagina [titulo]="titulo()" [descricao]="descricao()" />
    <div class="rounded-2xl border border-dashed border-line bg-surface p-8">
      <div class="flex items-center gap-3 text-amber-ink">
        <app-icone nome="hammer" class="size-5" />
        <p class="font-bold">Esta tela ainda está sendo construída.</p>
      </div>
      <p class="mt-4 text-sm text-ink-soft">Rotas do back-end que ela vai usar:</p>
      <ul class="mt-2 space-y-1 text-sm">
        @for (rota of endpoints(); track rota) {
          <li><code class="rounded bg-pine-wash px-1.5 py-0.5 text-pine">{{ rota }}</code></li>
        }
      </ul>
    </div>
  `,
})
export class EmConstrucao {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly endpoints = input.required<string[]>();
}

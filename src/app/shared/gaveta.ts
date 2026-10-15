import { Component, input, output } from '@angular/core';
import { Icone } from './icone';

/**
 * Painel que desliza da direita (formulários e confirmações).
 * Uso: <app-gaveta [aberto]="x()" titulo="..." (fechar)="x.set(false)"> conteúdo </app-gaveta>
 */
@Component({
  selector: 'app-gaveta',
  imports: [Icone],
  host: { '(document:keydown.escape)': 'aoTeclarEsc()' },
  template: `
    @if (aberto()) {
      <div class="gaveta fixed inset-0 z-50 flex justify-end" animate.leave="gaveta-sair">
        <div class="gaveta-fundo absolute inset-0 bg-rail/50 backdrop-blur-[2px]" animate.enter="anim-surgir" (click)="fechar.emit()"></div>
        <section
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="titulo()"
          class="gaveta-painel relative flex h-full w-full flex-col bg-paper shadow-2xl"
          [class.max-w-2xl]="largura() === 'lg'"
          [class.max-w-md]="largura() === 'sm'"
          animate.enter="anim-entrar-direita"
        >
          <header class="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <h2 class="font-display text-2xl font-semibold tracking-tight">{{ titulo() }}</h2>
              @if (descricao()) {
                <p class="mt-1 text-sm text-ink-soft">{{ descricao() }}</p>
              }
            </div>
            <button type="button" class="rounded-lg p-2 text-ink-soft hover:bg-pine-wash hover:text-pine" aria-label="Fechar" (click)="fechar.emit()">
              <app-icone nome="x" class="size-5" />
            </button>
          </header>
          <div class="flex-1 overflow-y-auto px-6 py-6">
            <ng-content />
          </div>
        </section>
      </div>
    }
  `,
  styles: `
    @keyframes segurar {
      to { opacity: 1; }
    }
    .gaveta-sair { animation: segurar 240ms; }
    .gaveta-sair > .gaveta-fundo { animation: sumir 200ms ease-in forwards; }
    .gaveta-sair > .gaveta-painel { animation: sair-direita 240ms ease-in forwards; }
  `,
})
export class Gaveta {
  readonly aberto = input.required<boolean>();
  readonly titulo = input.required<string>();
  readonly descricao = input<string>();
  readonly largura = input<'sm' | 'lg'>('lg');
  readonly fechar = output<void>();

  protected aoTeclarEsc() {
    if (this.aberto()) this.fechar.emit();
  }
}

import { Component, inject } from '@angular/core';
import { Toaster } from '../core/toast';
import { Icone } from './icone';

@Component({
  selector: 'app-toasts',
  imports: [Icone],
  template: `
    <div class="fixed right-4 bottom-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" role="status" aria-live="polite">
      @for (t of toaster.toasts(); track t.id) {
        <div
          class="flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg"
          [class]="estilos[t.tipo]"
          animate.enter="anim-toast"
          animate.leave="anim-sumir"
        >
          <app-icone [nome]="icones[t.tipo]" class="mt-0.5 size-4" />
          <p class="flex-1">{{ t.texto }}</p>
          <button type="button" class="opacity-70 hover:opacity-100" aria-label="Fechar aviso" (click)="toaster.fechar(t.id)">
            <app-icone nome="x" class="size-4" />
          </button>
        </div>
      }
    </div>
  `,
})
export class Toasts {
  protected readonly toaster = inject(Toaster);
  protected readonly estilos = {
    sucesso: 'border-pine/30 bg-pine-wash text-pine',
    erro: 'border-danger/30 bg-danger-wash text-danger',
    aviso: 'border-amber/40 bg-amber-wash text-amber-ink',
  } as const;
  protected readonly icones = {
    sucesso: 'circle-check',
    erro: 'circle-x',
    aviso: 'triangle-alert',
  } as const;
}

import { Component, computed, input } from '@angular/core';
import { ICONES, NoIcone, NomeIcone } from './icones';

/** Ícone SVG. Uso: <app-icone nome="plus" class="size-4" /> */
@Component({
  selector: 'app-icone',
  host: { class: 'inline-block shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="block size-full"
    >
      @for (no of nos(); track $index) {
        @switch (no[0]) {
          @case ('path') {
            <svg:path [attr.d]="no[1]['d']" />
          }
          @case ('circle') {
            <svg:circle [attr.cx]="no[1]['cx']" [attr.cy]="no[1]['cy']" [attr.r]="no[1]['r']" />
          }
          @case ('rect') {
            <svg:rect
              [attr.x]="no[1]['x']"
              [attr.y]="no[1]['y']"
              [attr.width]="no[1]['width']"
              [attr.height]="no[1]['height']"
              [attr.rx]="no[1]['rx']"
            />
          }
        }
      }
    </svg>
  `,
})
export class Icone {
  readonly nome = input.required<NomeIcone>();
  protected readonly nos = computed<NoIcone[]>(() => ICONES[this.nome()]);
}

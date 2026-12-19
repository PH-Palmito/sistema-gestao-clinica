import { Component } from '@angular/core';

// Um batimento (onda P, complexo QRS e onda T) em 150px de largura.
function batimento(x: number): string {
  return [
    `L${x + 30},60`,
    `Q${x + 37},48 ${x + 44},60`,
    `L${x + 56},60 L${x + 60},68 L${x + 66},10 L${x + 72},102 L${x + 78},60`,
    `L${x + 92},60`,
    `Q${x + 102},42 ${x + 112},60`,
    `L${x + 150},60`,
  ].join(' ');
}

const BATIMENTOS = 5;
const CAMINHO = `M0,60 ${Array.from({ length: BATIMENTOS }, (_, i) => batimento(i * 150)).join(' ')}`;

/**
 * Traçado de ECG: desenha uma vez ao carregar e depois um pulso âmbar percorre a linha.
 * Com "reduzir animações" ativo no sistema, aparece já desenhado e parado.
 */
@Component({
  selector: 'app-ecg',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg [attr.viewBox]="viewBox" preserveAspectRatio="none" fill="none" class="block size-full">
      <path class="base" [attr.d]="caminho" pathLength="1" />
      <path class="pulso" [attr.d]="caminho" pathLength="1" />
    </svg>
  `,
  styles: `
    path {
      vector-effect: non-scaling-stroke;
      stroke-linejoin: round;
    }
    .base {
      stroke: currentColor;
      stroke-opacity: 0.35;
      stroke-width: 2;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: desenhar 2.4s ease-in-out forwards;
    }
    .pulso {
      stroke: var(--amber);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-dasharray: 0.06 1;
      opacity: 0;
      animation: pulso 3.2s linear 2.4s infinite;
    }
    @keyframes desenhar {
      to { stroke-dashoffset: 0; }
    }
    @keyframes pulso {
      from { stroke-dashoffset: 0.06; opacity: 1; }
      to { stroke-dashoffset: -1; opacity: 1; }
    }
  `,
})
export class Ecg {
  protected readonly caminho = CAMINHO;
  protected readonly viewBox = `0 0 ${BATIMENTOS * 150} 120`;
}

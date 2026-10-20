import { Component, computed, input, output } from '@angular/core';
import { EscalaColaboradorResponse, EscalaTrabalhoResponse } from '../core/api/modelos';
import { DIAS_SEMANA, ROTULO_DIA, ROTULO_TURNO, formatarDuracao, formatarHora } from '../core/formatacao';
import { Icone } from './icone';

/**
 * Semana de trabalho de um colaborador: horas escaladas x carga horária e horários por dia.
 * Usado em "Minha escala" (só leitura) e na escala do usuário (admin, com editar/remover).
 */
@Component({
  selector: 'app-escala-semana',
  imports: [Icone],
  host: { class: 'block' },
  template: `
    <div class="rounded-2xl border border-line bg-surface p-6">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <p class="text-sm text-ink-soft">Horas escaladas na semana</p>
        <p class="font-display text-2xl font-semibold tabular-nums">
          {{ formatarDuracao(escala().minutosEscaladosSemana) }}
          @if (escala().cargaHorariaSemanal; as carga) {
            <span class="text-base font-normal text-ink-soft">de {{ carga }} h contratadas</span>
          } @else {
            <span class="text-base font-normal text-ink-soft">(carga horária não definida)</span>
          }
        </p>
      </div>
      @if (escala().cargaHorariaSemanal) {
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-pine-wash" role="img" [attr.aria-label]="percentual() + '% da carga horária escalada'">
          <div class="anim-crescer h-full rounded-full" [class]="percentual() >= 100 ? 'bg-amber' : 'bg-pine'" [style.width.%]="percentual()"></div>
        </div>
      }
    </div>

    @if (escala().horarios.length === 0) {
      <p class="mt-4 rounded-2xl border border-dashed border-line px-6 py-10 text-center text-sm text-ink-soft">
        {{ textoVazio() }}
      </p>
    } @else {
      <ul class="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        @for (dia of dias(); track dia.dia) {
          <li class="flex flex-wrap items-start gap-x-6 gap-y-2 px-5 py-4">
            <p class="w-36 shrink-0 font-bold">{{ rotuloDia[dia.dia] }}</p>
            <ul class="flex flex-1 flex-col gap-2">
              @for (h of dia.horarios; track h.idEscalaTrabalho) {
                <li class="flex flex-wrap items-center gap-3">
                  <span class="font-bold tabular-nums">{{ formatarHora(h.horarioInicio) }} – {{ formatarHora(h.horarioFim) }}</span>
                  <span class="rounded-full px-2.5 py-0.5 text-xs font-bold" [class]="corTurno[h.turno]">{{ rotuloTurno[h.turno] }}</span>
                  <span class="text-sm text-ink-soft">{{ formatarDuracao(h.duracaoMinutos) }}</span>
                  @if (editavel()) {
                    <span class="ml-auto flex gap-1">
                      <button type="button" class="btn btn-fantasma px-2.5" [attr.aria-label]="'Alterar horário de ' + rotuloDia[dia.dia]" (click)="editar.emit(h)">
                        <app-icone nome="pencil" class="size-4" />
                      </button>
                      <button type="button" class="btn btn-fantasma px-2.5" [attr.aria-label]="'Remover horário de ' + rotuloDia[dia.dia]" (click)="remover.emit(h)">
                        <app-icone nome="trash-2" class="size-4" />
                      </button>
                    </span>
                  }
                </li>
              }
            </ul>
          </li>
        }
      </ul>
    }
  `,
})
export class EscalaSemana {
  readonly escala = input.required<EscalaColaboradorResponse>();
  readonly editavel = input(false);
  readonly textoVazio = input('Nenhum horário cadastrado. Sem escala, a agenda aceita qualquer horário.');
  readonly editar = output<EscalaTrabalhoResponse>();
  readonly remover = output<EscalaTrabalhoResponse>();

  protected readonly rotuloDia = ROTULO_DIA;
  protected readonly rotuloTurno = ROTULO_TURNO;
  protected readonly corTurno: Record<string, string> = {
    MANHA: 'bg-amber-wash text-amber-ink',
    TARDE: 'bg-pine-wash text-pine',
    NOITE: 'bg-rail text-rail-ink',
  };
  protected readonly formatarHora = formatarHora;
  protected readonly formatarDuracao = formatarDuracao;

  /** Dias com horários, na ordem da semana e cada dia ordenado pelo início. */
  protected readonly dias = computed(() =>
    DIAS_SEMANA.map((dia) => ({
      dia,
      horarios: this.escala()
        .horarios.filter((h) => h.diaSemana === dia)
        .sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio)),
    })).filter((d) => d.horarios.length > 0),
  );

  protected readonly percentual = computed(() => {
    const carga = this.escala().cargaHorariaSemanal;
    return carga ? Math.min(100, Math.round((this.escala().minutosEscaladosSemana / (carga * 60)) * 100)) : 0;
  });
}

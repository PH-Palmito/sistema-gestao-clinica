import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { DiaSemana, EscalaColaboradorResponse, EscalaTrabalhoResponse } from '../../core/api/modelos';
import { UsuariosApi, urlEscala } from '../../core/api/usuarios-api';
import { DIAS_SEMANA, ROTULO_DIA, formatarHora } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { EscalaSemana } from '../../shared/escala-semana';
import { Icone } from '../../shared/icone';

/**
 * Escala de trabalho e carga horária de um colaborador (só ADMINISTRADOR).
 * As regras (sobreposição, ultrapassar a carga, colaborador inativo) são do back:
 * a mensagem dele aparece para o usuário.
 */
@Component({
  selector: 'app-escala-colaborador',
  imports: [EscalaSemana, Icone],
  template: `
    @if (erroCarregar(); as mensagem) {
      <p class="rounded-lg bg-danger-wash px-4 py-3 text-sm text-danger">{{ mensagem }}</p>
    } @else if (escala.hasValue()) {
      <app-escala-semana [escala]="escala.value()" [editavel]="true" (editar)="editar($event)" (remover)="pedirRemocao($event)" />
    } @else {
      <div class="h-40 animate-pulse rounded-2xl bg-pine-wash/60" aria-label="Carregando escala"></div>
    }

    @if (removendo(); as h) {
      <div class="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-danger/30 bg-danger-wash px-4 py-3 text-sm text-danger" role="alert" animate.enter="anim-surgir">
        <p class="flex-1">Remover {{ rotuloDia[h.diaSemana] }}, {{ formatarHora(h.horarioInicio) }}–{{ formatarHora(h.horarioFim) }}?</p>
        <button type="button" class="btn btn-secundario" (click)="removendo.set(null)">Manter</button>
        <button type="button" class="btn btn-perigo" [disabled]="ocupado()" (click)="remover(h)">Remover horário</button>
      </div>
    }

    <form class="mt-6 rounded-2xl border border-line bg-surface p-5" (submit)="salvarHorario($event)" novalidate>
      <h3 class="font-display text-lg font-semibold">{{ emEdicao() ? 'Alterar horário' : 'Adicionar horário' }}</h3>
      <p class="mt-1 text-sm text-ink-soft">"00:00" no fim significa meia-noite. Plantão que passa da meia-noite vira dois horários.</p>
      <div class="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
        <label class="block text-sm font-bold">
          Dia da semana
          <select class="campo mt-1.5 font-normal" [value]="dia()" (change)="dia.set($any($event.target).value)">
            @for (d of dias; track d) {
              <option [value]="d">{{ rotuloDia[d] }}</option>
            }
          </select>
        </label>
        <label class="block text-sm font-bold">
          Início
          <input class="campo mt-1.5 font-normal" type="time" [value]="inicio()" (input)="inicio.set($any($event.target).value)" required />
        </label>
        <label class="block text-sm font-bold">
          Fim
          <input class="campo mt-1.5 font-normal" type="time" [value]="fim()" (input)="fim.set($any($event.target).value)" required />
        </label>
      </div>
      @if (erroHorario(); as mensagem) {
        <p class="mt-3 text-sm text-danger" role="alert">{{ mensagem }}</p>
      }
      <div class="mt-4 flex flex-wrap justify-end gap-2">
        @if (emEdicao()) {
          <button type="button" class="btn btn-secundario" (click)="limparHorario()">Cancelar alteração</button>
        }
        <button type="submit" class="btn btn-primario" [disabled]="ocupado()">
          <app-icone [nome]="emEdicao() ? 'pencil' : 'plus'" class="size-4" />
          {{ emEdicao() ? 'Salvar horário' : 'Adicionar horário' }}
        </button>
      </div>
    </form>

    <form class="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-surface p-5" (submit)="salvarCarga($event)" novalidate>
      <label class="block flex-1 text-sm font-bold">
        Carga horária semanal (horas)
        <input class="campo mt-1.5 font-normal" type="number" min="1" max="168" inputmode="numeric" [value]="carga()" (input)="carga.set($any($event.target).value)" />
      </label>
      <button type="submit" class="btn btn-secundario" [disabled]="ocupado()">Salvar carga horária</button>
      @if (erroCarga(); as mensagem) {
        <p class="w-full text-sm text-danger" role="alert">{{ mensagem }}</p>
      }
    </form>
  `,
})
export class EscalaColaborador {
  private readonly api = inject(UsuariosApi);
  private readonly toaster = inject(Toaster);

  readonly idColaborador = input.required<number>();

  protected readonly escala = httpResource<EscalaColaboradorResponse>(() => urlEscala(this.idColaborador()));
  protected readonly erroCarregar = computed(() => {
    const erro = this.escala.error();
    return erro ? lerErro(erro).mensagem : null;
  });

  protected readonly dias = DIAS_SEMANA;
  protected readonly rotuloDia = ROTULO_DIA;
  protected readonly formatarHora = formatarHora;

  protected readonly dia = signal<DiaSemana>('SEGUNDA');
  protected readonly inicio = signal('08:00');
  protected readonly fim = signal('12:00');
  protected readonly emEdicao = signal<EscalaTrabalhoResponse | null>(null);
  protected readonly removendo = signal<EscalaTrabalhoResponse | null>(null);
  protected readonly carga = signal('');
  protected readonly ocupado = signal(false);
  protected readonly erroHorario = signal<string | null>(null);
  protected readonly erroCarga = signal<string | null>(null);

  constructor() {
    // Preenche o campo de carga com o valor atual sempre que a escala recarrega.
    effect(() => {
      if (this.escala.hasValue()) this.carga.set(String(this.escala.value().cargaHorariaSemanal ?? ''));
    });
  }

  protected editar(h: EscalaTrabalhoResponse) {
    this.emEdicao.set(h);
    this.dia.set(h.diaSemana);
    this.inicio.set(formatarHora(h.horarioInicio));
    this.fim.set(formatarHora(h.horarioFim));
    this.erroHorario.set(null);
  }

  protected limparHorario() {
    this.emEdicao.set(null);
    this.erroHorario.set(null);
  }

  protected pedirRemocao(h: EscalaTrabalhoResponse) {
    this.removendo.set(h);
  }

  protected async salvarHorario(evento: Event) {
    evento.preventDefault();
    if (!this.inicio() || !this.fim()) {
      this.erroHorario.set('Informe o início e o fim do horário.');
      return;
    }
    await this.executar(this.erroHorario, async () => {
      const dados = { diaSemana: this.dia(), horarioInicio: this.inicio(), horarioFim: this.fim() };
      const atual = this.emEdicao();
      if (atual) await this.api.alterarHorario(this.idColaborador(), atual.idEscalaTrabalho, dados);
      else await this.api.adicionarHorario(this.idColaborador(), dados);
      this.toaster.sucesso(atual ? 'Horário alterado' : 'Horário adicionado');
      this.emEdicao.set(null);
    });
  }

  protected async remover(h: EscalaTrabalhoResponse) {
    await this.executar(this.erroHorario, async () => {
      await this.api.removerHorario(this.idColaborador(), h.idEscalaTrabalho);
      this.toaster.sucesso('Horário removido');
      this.removendo.set(null);
      if (this.emEdicao()?.idEscalaTrabalho === h.idEscalaTrabalho) this.emEdicao.set(null);
    });
  }

  protected async salvarCarga(evento: Event) {
    evento.preventDefault();
    const horas = Number(this.carga());
    if (!Number.isInteger(horas) || horas < 1 || horas > 168) {
      this.erroCarga.set('Use um número inteiro de 1 a 168.');
      return;
    }
    await this.executar(this.erroCarga, async () => {
      await this.api.definirCargaHoraria(this.idColaborador(), horas);
      this.toaster.sucesso('Carga horária atualizada');
    });
  }

  /** Executa a chamada, mostra o erro do back (sobreposição, carga...) e recarrega a escala. */
  private async executar(erro: typeof this.erroHorario, acao: () => Promise<void>) {
    this.ocupado.set(true);
    erro.set(null);
    try {
      await acao();
      this.escala.reload();
    } catch (e) {
      const mensagem = lerErro(e).mensagem;
      erro.set(mensagem);
      this.toaster.erro(mensagem);
    } finally {
      this.ocupado.set(false);
    }
  }
}

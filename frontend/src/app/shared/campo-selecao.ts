import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';

let contador = 0;

export interface Opcao {
  valor: string | number;
  rotulo: string;
}

/**
 * Lista de seleção (Signal Forms) com rótulo e mensagem de erro, no mesmo padrão do app-campo.
 * Uso: <app-campo-selecao rotulo="Clínica" [campo]="f.idClinica" [opcoes]="opcoes()" vazio="Selecione" />
 */
@Component({
  selector: 'app-campo-selecao',
  imports: [FormField],
  host: { class: 'block' },
  template: `
    <label [for]="id" class="mb-1.5 block text-sm font-bold text-ink">
      {{ rotulo() }}
      @if (estado().required()) {
        <span class="font-normal text-ink-soft"> (obrigatório)</span>
      }
    </label>
    <select
      [id]="id"
      class="campo"
      [formField]="campo()"
      [class.border-danger]="mostrarErro()"
      [attr.aria-invalid]="mostrarErro()"
      [attr.aria-describedby]="mensagem() ? id + '-msg' : null"
    >
      <option value="">{{ vazio() }}</option>
      @for (opcao of opcoes(); track opcao.valor) {
        <option [value]="opcao.valor">{{ opcao.rotulo }}</option>
      }
    </select>
    @if (mensagem(); as texto) {
      <p [id]="id + '-msg'" class="mt-1 text-xs" [class.text-danger]="mostrarErro()" [class.text-ink-soft]="!mostrarErro()">
        {{ texto }}
      </p>
    }
  `,
})
export class CampoSelecao {
  readonly campo = input.required<FieldTree<string>>();
  readonly rotulo = input.required<string>();
  readonly opcoes = input.required<Opcao[]>();
  readonly vazio = input('Selecione');
  readonly dica = input<string>();

  protected readonly id = `selecao-${++contador}`;
  protected readonly estado = computed(() => this.campo()());
  protected readonly mostrarErro = computed(() => this.estado().touched() && this.estado().invalid());
  protected readonly mensagem = computed(() =>
    this.mostrarErro() ? (this.estado().errors()[0]?.message ?? 'Valor inválido') : this.dica(),
  );
}

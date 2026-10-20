import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';

let contador = 0;

/**
 * Campo de formulário (Signal Forms) com rótulo, dica e mensagem de erro.
 * Uso: <app-campo rotulo="CNPJ" [campo]="form.cnpj" dica="Somente números" />
 * Os campos obrigatórios são detectados pelo required() do schema.
 */
@Component({
  selector: 'app-campo',
  imports: [FormField],
  host: { class: 'block' },
  template: `
    <label [for]="id" class="mb-1.5 block text-sm font-bold text-ink">
      {{ rotulo() }}
      @if (estado().required()) {
        <span class="font-normal text-ink-soft"> (obrigatório)</span>
      }
    </label>

    @if (multilinha()) {
      <textarea
        [id]="id"
        [formField]="campo()"
        rows="3"
        class="campo resize-y"
        [class.border-danger]="mostrarErro()"
        [attr.aria-invalid]="mostrarErro()"
        [attr.aria-describedby]="mensagem() ? id + '-msg' : null"
      ></textarea>
    } @else {
      <input
        [id]="id"
        [formField]="campo()"
        [type]="tipo()"
        [attr.inputmode]="modoTeclado()"
        [attr.autocomplete]="autocompletar()"
        [attr.placeholder]="placeholder()"
        class="campo"
        [class.border-danger]="mostrarErro()"
        [attr.aria-invalid]="mostrarErro()"
        [attr.aria-describedby]="mensagem() ? id + '-msg' : null"
      />
    }

    @if (mensagem(); as texto) {
      <p
        [id]="id + '-msg'"
        class="mt-1 text-xs"
        [class.text-danger]="mostrarErro()"
        [class.text-ink-soft]="!mostrarErro()"
      >
        {{ texto }}
      </p>
    }
  `,
})
export class Campo {
  readonly campo = input.required<FieldTree<string>>();
  readonly rotulo = input.required<string>();
  readonly tipo = input<'text' | 'email' | 'tel' | 'password' | 'date'>('text');
  readonly dica = input<string>();
  readonly multilinha = input(false);
  readonly modoTeclado = input<string | null>(null);
  readonly autocompletar = input<string | null>(null);
  readonly placeholder = input<string | null>(null);

  protected readonly id = `campo-${++contador}`;
  protected readonly estado = computed(() => this.campo()());
  protected readonly mostrarErro = computed(
    () => this.estado().touched() && this.estado().invalid(),
  );
  protected readonly mensagem = computed(() =>
    this.mostrarErro() ? (this.estado().errors()[0]?.message ?? 'Valor inválido') : this.dica(),
  );
}

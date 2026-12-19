import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FieldTree, form, submit } from '@angular/forms/signals';
import { lerErro } from '../../core/api/erros';
import { ConvenioResponse } from '../../core/api/modelos';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { Icone } from '../../shared/icone';
import { ConvenioModelo, paraRequest, schemaConvenio, valoresIniciais } from './convenio-form';
import { ConveniosApi } from './convenios-api';

@Component({
  selector: 'app-form-convenio',
  imports: [Campo, Icone],
  templateUrl: './form-convenio.html',
})
export class FormConvenio implements OnInit {
  private readonly api = inject(ConveniosApi);
  private readonly toaster = inject(Toaster);
  readonly convenio = input<ConvenioResponse | null>(null);
  readonly salvo = output<void>();
  readonly cancelado = output<void>();
  private readonly modelo = signal<ConvenioModelo>(valoresIniciais(null));
  protected readonly f = form(this.modelo, schemaConvenio);
  protected readonly salvando = signal(false);

  ngOnInit() { this.modelo.set(valoresIniciais(this.convenio())); }

  protected async salvar(evento: Event) {
    evento.preventDefault();
    this.salvando.set(true);
    await submit(this.f, async () => {
      const convenio = this.convenio();
      try {
        if (convenio) {
          await this.api.atualizar(convenio.idConvenio, paraRequest(this.modelo()));
          this.toaster.sucesso('Convênio atualizado');
        } else {
          await this.api.criar(paraRequest(this.modelo()));
          this.toaster.sucesso('Convênio cadastrado');
        }
        this.salvo.emit();
        return null;
      } catch (e) {
        const erro = lerErro(e);
        this.toaster.erro(erro.mensagem);
        const campos = this.f as unknown as Record<string, FieldTree<string>>;
        return Object.entries(erro.campos)
          .filter(([campo]) => campo in this.modelo())
          .map(([campo, message]) => ({ fieldTree: campos[campo], kind: 'servidor', message }));
      }
    });
    this.salvando.set(false);
  }
}

import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FieldTree, form, submit } from '@angular/forms/signals';
import { lerErro } from '../../core/api/erros';
import { ClinicaResponse } from '../../core/api/modelos';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { Icone } from '../../shared/icone';
import { ClinicaModelo, paraRequest, schemaClinica, valoresIniciais } from './clinica-form';
import { ClinicasApi } from './clinicas-api';

@Component({
  selector: 'app-form-clinica',
  imports: [Campo, Icone],
  templateUrl: './form-clinica.html',
})
export class FormClinica implements OnInit {
  private readonly api = inject(ClinicasApi);
  private readonly toaster = inject(Toaster);

  /** null = cadastro novo. O componente é recriado a cada abertura (ver clinicas.html). */
  readonly clinica = input<ClinicaResponse | null>(null);
  readonly salvo = output<void>();
  readonly cancelado = output<void>();

  private readonly modelo = signal<ClinicaModelo>(valoresIniciais(null));
  protected readonly f = form(this.modelo, schemaClinica);
  protected readonly salvando = signal(false);

  ngOnInit() {
    this.modelo.set(valoresIniciais(this.clinica()));
  }

  protected async salvar(evento: Event) {
    evento.preventDefault();
    this.salvando.set(true);

    await submit(this.f, async () => {
      const clinica = this.clinica();
      const dados = paraRequest(this.modelo());
      try {
        if (clinica) {
          await this.api.atualizar(clinica.idClinica, dados);
          this.toaster.sucesso('Clínica atualizada');
        } else {
          await this.api.criar(dados);
          this.toaster.sucesso('Clínica cadastrada');
        }
        this.salvo.emit();
        return null;
      } catch (e) {
        const erro = lerErro(e);
        this.toaster.erro(erro.mensagem);
        // Erros de validação do back chegam por campo; mostramos em cada input.
        const campos = this.f as unknown as Record<string, FieldTree<string>>;
        return Object.entries(erro.campos)
          .filter(([campo]) => campo in this.modelo())
          .map(([campo, message]) => ({ fieldTree: campos[campo], kind: 'servidor', message }));
      }
    });

    this.salvando.set(false);
  }
}

import { Component, inject, output, signal } from '@angular/core';
import { FieldTree, form, submit } from '@angular/forms/signals';
import { lerErro } from '../../core/api/erros';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { Icone } from '../../shared/icone';
import { PacienteModelo, paraRequest, schemaPaciente, valoresIniciais } from './paciente-form';
import { PacientesApi } from './pacientes-api';

@Component({
  selector: 'app-form-paciente',
  imports: [Campo, Icone],
  templateUrl: './form-paciente.html',
})
export class FormPaciente {
  private readonly api = inject(PacientesApi);
  private readonly toaster = inject(Toaster);
  readonly salvo = output<void>();
  readonly cancelado = output<void>();
  private readonly modelo = signal<PacienteModelo>(valoresIniciais());
  protected readonly f = form(this.modelo, schemaPaciente);
  protected readonly salvando = signal(false);

  protected async salvar(evento: Event) {
    evento.preventDefault();
    this.salvando.set(true);
    await submit(this.f, async () => {
      try {
        await this.api.criar(paraRequest(this.modelo()));
        this.toaster.sucesso('Paciente cadastrado e prontuário criado');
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

import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FieldTree, form, submit } from '@angular/forms/signals';
import { lerErro } from '../../core/api/erros';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { Icone } from '../../shared/icone';
import { PacienteModelo, paraRequest, schemaPaciente, valoresIniciais } from './paciente-form';
import { PacientesApi } from './pacientes-api';
import { PacienteResponse } from '../../core/api/modelos';

@Component({
  selector: 'app-form-paciente',
  imports: [Campo, Icone],
  templateUrl: './form-paciente.html',
})
export class FormPaciente implements OnInit {
  private readonly api = inject(PacientesApi);
  private readonly toaster = inject(Toaster);
  readonly salvo = output<PacienteResponse>();
  readonly cancelado = output<void>();
  readonly paciente = input<PacienteResponse | null>(null);
  private readonly modelo = signal<PacienteModelo>(valoresIniciais());
  protected readonly f = form(this.modelo, schemaPaciente);
  protected readonly salvando = signal(false);

  ngOnInit() {
    this.modelo.set(valoresIniciais(this.paciente()));
  }

  protected async salvar(evento: Event) {
    evento.preventDefault();
    if (this.salvando()) return;
    this.salvando.set(true);
    try {
      await submit(this.f, async () => {
        try {
          const paciente = this.paciente();
          const dados = paraRequest(this.modelo());
          const salvo = paciente
            ? await this.api.atualizar(paciente.idPaciente, dados)
            : await this.api.criar(dados);
          this.toaster.sucesso(
            paciente ? 'Paciente atualizado' : 'Paciente cadastrado e prontuário criado',
          );
          this.salvo.emit(salvo);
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
    } finally {
      this.salvando.set(false);
    }
  }
}

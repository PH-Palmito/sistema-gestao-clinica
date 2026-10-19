import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { PacienteResponse } from '../../core/api/modelos';
import { formatarCpf } from '../../core/formatacao';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio } from '../../shared/ui';
import { FormPaciente } from './form-paciente';
import { URL_PACIENTES } from './pacientes-api';

@Component({
  selector: 'app-pacientes',
  imports: [CabecalhoPagina, EstadoVazio, Gaveta, Icone, FormPaciente],
  templateUrl: './pacientes.html',
})
export class Pacientes {
  protected readonly busca = signal('');
  protected readonly lista = httpResource<PacienteResponse[]>(() => URL_PACIENTES);
  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });
  protected readonly pacientes = computed(() => {
    const todos = this.lista.hasValue() ? this.lista.value() : [];
    const termo = this.busca().trim().toLowerCase();
    if (!termo) return todos;
    const digitos = termo.replace(/\D/g, '');
    return todos.filter((paciente) =>
      paciente.nomePaciente.toLowerCase().includes(termo) || (digitos !== '' && paciente.cpfPaciente.includes(digitos)),
    );
  });
  protected readonly formAberto = signal(false);
  protected readonly formatarCpf = formatarCpf;

  protected aoSalvar() {
    this.formAberto.set(false);
    this.lista.reload();
  }
}

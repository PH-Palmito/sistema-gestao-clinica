import { required, schema, validate } from '@angular/forms/signals';
import { PacienteRequest } from '../../core/api/modelos';
import { somenteDigitos } from '../../core/formatacao';

export type PacienteModelo = PacienteRequest;

export const schemaPaciente = schema<PacienteModelo>((paciente) => {
  required(paciente.nomePaciente, { message: 'Informe o nome do paciente' });
  required(paciente.cpfPaciente, { message: 'Informe o CPF' });
  validate(paciente.cpfPaciente, ({ value }) =>
    somenteDigitos(value()).length === 11 ? null : { kind: 'cpf', message: 'O CPF precisa ter 11 dígitos' },
  );
});

export const valoresIniciais = (): PacienteModelo => ({ nomePaciente: '', cpfPaciente: '' });

export function paraRequest(modelo: PacienteModelo): PacienteRequest {
  return { nomePaciente: modelo.nomePaciente.trim(), cpfPaciente: somenteDigitos(modelo.cpfPaciente) };
}

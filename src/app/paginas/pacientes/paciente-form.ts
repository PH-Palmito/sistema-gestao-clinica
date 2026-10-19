import { email, maxLength, required, schema, validate } from '@angular/forms/signals';
import { PacienteRequest, PacienteResponse } from '../../core/api/modelos';
import { somenteDigitos } from '../../core/formatacao';

export type PacienteModelo = { [K in keyof PacienteRequest]: string };

export const schemaPaciente = schema<PacienteModelo>((paciente) => {
  required(paciente.nomePaciente, { message: 'Informe o nome do paciente' });
  maxLength(paciente.nomePaciente, 150, { message: 'Use no máximo 150 caracteres' });
  validate(paciente.nomePaciente, ({ value }) =>
    value().trim() ? null : { kind: 'nome', message: 'Informe o nome do paciente' },
  );
  required(paciente.cpfPaciente, { message: 'Informe o CPF' });
  validate(paciente.cpfPaciente, ({ value }) =>
    somenteDigitos(value()).length === 11
      ? null
      : { kind: 'cpf', message: 'O CPF precisa ter 11 dígitos' },
  );
  email(paciente.emailPaciente, { message: 'E-mail inválido' });
  maxLength(paciente.emailPaciente, 150, { message: 'Use no máximo 150 caracteres' });
  validate(paciente.telefonePaciente, ({ value }) => {
    const telefone = somenteDigitos(value());
    return !value().trim() || /^\d{10,11}$/.test(telefone)
      ? null
      : { kind: 'telefone', message: 'Informe o DDD e o telefone com 10 ou 11 dígitos' };
  });
  validate(paciente.dataNascimentoPaciente, ({ value }) => {
    if (!value()) return null;
    const hoje = new Date().toLocaleDateString('en-CA');
    return /^\d{4}-\d{2}-\d{2}$/.test(value()) && value() <= hoje
      ? null
      : { kind: 'data', message: 'Informe uma data de nascimento válida, até hoje' };
  });
});

export const valoresIniciais = (paciente: PacienteResponse | null = null): PacienteModelo => ({
  nomePaciente: paciente?.nomePaciente ?? '',
  cpfPaciente: paciente?.cpfPaciente ?? '',
  dataNascimentoPaciente: paciente?.dataNascimentoPaciente ?? '',
  telefonePaciente: paciente?.telefonePaciente ?? '',
  emailPaciente: paciente?.emailPaciente ?? '',
});

export function paraRequest(modelo: PacienteModelo): PacienteRequest {
  return {
    nomePaciente: modelo.nomePaciente.trim(),
    cpfPaciente: somenteDigitos(modelo.cpfPaciente),
    dataNascimentoPaciente: modelo.dataNascimentoPaciente || null,
    telefonePaciente: modelo.telefonePaciente.trim()
      ? somenteDigitos(modelo.telefonePaciente)
      : null,
    emailPaciente: modelo.emailPaciente.trim() || null,
  };
}

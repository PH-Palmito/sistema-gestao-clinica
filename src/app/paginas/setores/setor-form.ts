import { email, maxLength, required, schema } from '@angular/forms/signals';
import { SetorRequest, SetorResponse } from '../../core/api/modelos';

/** O select de clínica é string no HTML e é convertido para número antes de chamar a API. */
export interface SetorModelo {
  nomeSetor: string;
  emailSetor: string;
  telefoneSetor: string;
  idClinica: string;
}

export const schemaSetor = schema<SetorModelo>((c) => {
  required(c.nomeSetor, { message: 'Informe o nome do setor' });
  maxLength(c.nomeSetor, 100, { message: 'Use no máximo 100 caracteres' });
  required(c.idClinica, { message: 'Selecione uma clínica' });
  email(c.emailSetor, { message: 'E-mail inválido' });
  maxLength(c.telefoneSetor, 20, { message: 'Use no máximo 20 caracteres' });
});

export function valoresIniciais(setor: SetorResponse | null): SetorModelo {
  return {
    nomeSetor: setor?.nomeSetor ?? '',
    emailSetor: setor?.emailSetor ?? '',
    telefoneSetor: setor?.telefoneSetor ?? '',
    idClinica: setor ? String(setor.idClinica) : '',
  };
}

export function paraRequest(modelo: SetorModelo): SetorRequest {
  const opcional = (valor: string) => valor.trim() || null;
  return {
    nomeSetor: modelo.nomeSetor.trim(),
    emailSetor: opcional(modelo.emailSetor),
    telefoneSetor: opcional(modelo.telefoneSetor),
    idClinica: Number(modelo.idClinica),
    // O back ainda não oferece endpoint para listar usuários e escolher responsável.
    idUsuarioResponsavel: null,
  };
}

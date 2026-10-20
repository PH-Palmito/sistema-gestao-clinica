import { Component, input } from '@angular/core';
import { Sessao } from '../../core/auth/sessao';
import { Prontuario } from './prontuario';

@Component({
  selector: 'app-preview-prontuario',
  imports: [Prontuario],
  providers: [
    { provide: Sessao, useValue: { temPerfil: (perfil: string) => perfil === 'ADMINISTRADOR' } },
  ],
  template:
    '<main class="mx-auto max-w-7xl p-6 sm:p-10"><p class="mb-5 text-sm text-ink-soft">Demonstração com dados fictícios</p><app-prontuario [idPaciente]="idPaciente()" /></main>',
})
export class PreviewProntuario {
  readonly idPaciente = input.required<string>();
}

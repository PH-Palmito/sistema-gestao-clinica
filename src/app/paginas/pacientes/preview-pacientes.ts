import { Component } from '@angular/core';
import { Pacientes } from './pacientes';
import { Sessao } from '../../core/auth/sessao';

/** Página pública de demonstração local; a rota principal /pacientes continua protegida. */
@Component({
  selector: 'app-preview-pacientes',
  imports: [Pacientes],
  providers: [
    { provide: Sessao, useValue: { temPerfil: (perfil: string) => perfil === 'ADMINISTRADOR' } },
  ],
  template:
    '<main class="mx-auto max-w-7xl p-6 sm:p-10"><p class="mb-5 text-sm text-ink-soft">Demonstração com dados fictícios</p><app-pacientes /></main>',
})
export class PreviewPacientes {}

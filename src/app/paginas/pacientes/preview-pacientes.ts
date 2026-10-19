import { Component } from '@angular/core';
import { Pacientes } from './pacientes';

/** Página pública de demonstração local; a rota principal /pacientes continua protegida. */
@Component({
  selector: 'app-preview-pacientes',
  imports: [Pacientes],
  template: '<app-pacientes />',
})
export class PreviewPacientes {}

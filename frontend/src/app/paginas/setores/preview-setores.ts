import { Component } from '@angular/core';
import { Setores } from './setores';

/** Página pública de demonstração local; a rota principal /setores continua protegida. */
@Component({
  selector: 'app-preview-setores',
  imports: [Setores],
  template: '<app-setores />',
})
export class PreviewSetores {}

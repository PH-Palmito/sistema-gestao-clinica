import { Component } from '@angular/core';
import { Convenios } from './convenios';

/** Página pública de demonstração local; a rota principal /convenios continua protegida. */
@Component({
  selector: 'app-preview-convenios',
  imports: [Convenios],
  template: '<app-convenios />',
})
export class PreviewConvenios {}

import { Component } from '@angular/core';
import { EmConstrucao } from '../../shared/ui';

// TODO (Rafael): implementar seguindo o modelo de paginas/clinicas.
@Component({
  selector: 'app-convenios',
  imports: [EmConstrucao],
  template: `
    <app-em-construcao
      titulo="Convênios"
      descricao="Operadoras de saúde aceitas pela clínica."
      [endpoints]="endpoints"
    />
  `,
})
export class Convenios {
  protected readonly endpoints = [
    'GET /api/admin/convenios?ativo=',
    'POST /api/admin/convenios',
    'PUT /api/admin/convenios/{id}',
    'DELETE /api/admin/convenios/{id}',
    'PATCH /api/admin/convenios/{id}/reativar',
  ];
}

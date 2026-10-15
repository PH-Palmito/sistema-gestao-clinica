import { Component } from '@angular/core';
import { EmConstrucao } from '../../shared/ui';

// TODO (Rafael): implementar seguindo o modelo de paginas/clinicas.
// O formulário precisa de um select de clínica (GET /api/admin/clinicas?ativo=true).
@Component({
  selector: 'app-setores',
  imports: [EmConstrucao],
  template: `
    <app-em-construcao
      titulo="Setores"
      descricao="Áreas de cada clínica, com contato e responsável."
      [endpoints]="endpoints"
    />
  `,
})
export class Setores {
  protected readonly endpoints = [
    'GET /api/admin/setores?ativo=',
    'POST /api/admin/setores',
    'PUT /api/admin/setores/{id}',
    'DELETE /api/admin/setores/{id}',
    'PATCH /api/admin/setores/{id}/reativar',
  ];
}

import { Component } from '@angular/core';
import { EmConstrucao } from '../../shared/ui';

// TODO (Rafael): tabela paginada com filtros (período, ação, entidade, CPF).
// A resposta paginada usa o tipo Pagina<LogAdministrativoResponse> de core/api/modelos.ts.
@Component({
  selector: 'app-logs',
  imports: [EmConstrucao],
  template: `
    <app-em-construcao
      titulo="Histórico"
      descricao="Tudo o que foi criado, alterado, inativado ou reativado, e por quem."
      [endpoints]="endpoints"
    />
  `,
})
export class Logs {
  protected readonly endpoints = ['GET /api/admin/logs?inicio=&fim=&acao=&entidade=&cpfUsuario=&page=&size='];
}

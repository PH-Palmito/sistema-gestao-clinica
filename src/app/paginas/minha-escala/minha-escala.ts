import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { EscalaColaboradorResponse } from '../../core/api/modelos';
import { EscalaSemana } from '../../shared/escala-semana';
import { CabecalhoPagina } from '../../shared/ui';

/** Escala do colaborador logado (GET /api/usuarios/me/escala). Só leitura: quem altera é a administração. */
@Component({
  selector: 'app-minha-escala',
  imports: [CabecalhoPagina, EscalaSemana],
  template: `
    <app-cabecalho-pagina
      titulo="Minha escala"
      descricao="Seus horários de atendimento na semana. Para mudar algum horário, fale com a administração."
    />
    @if (erro(); as mensagem) {
      <p class="rounded-lg bg-danger-wash px-4 py-3 text-sm text-danger">{{ mensagem }}</p>
    } @else if (escala.hasValue()) {
      <app-escala-semana
        [escala]="escala.value()"
        textoVazio="Você ainda não tem horários cadastrados. Enquanto isso, a agenda aceita consultas em qualquer horário."
      />
    } @else {
      <div class="h-40 animate-pulse rounded-2xl bg-pine-wash/60" aria-label="Carregando escala"></div>
    }
  `,
})
export class MinhaEscala {
  protected readonly escala = httpResource<EscalaColaboradorResponse>(() => '/api/usuarios/me/escala');
  protected readonly erro = computed(() => {
    const erro = this.escala.error();
    return erro ? lerErro(erro).mensagem : null;
  });
}

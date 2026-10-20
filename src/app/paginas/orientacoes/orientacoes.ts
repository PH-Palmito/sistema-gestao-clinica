import { Component } from '@angular/core';
import { CabecalhoPagina } from '../../shared/ui';
import { ListaOrientacoes } from './lista-orientacoes';

/**
 * Todas as orientações de enfermagem (ADMINISTRADOR e COLABORADOR).
 * Por paciente, elas também aparecem no prontuário.
 */
@Component({
  selector: 'app-orientacoes',
  imports: [CabecalhoPagina, ListaOrientacoes],
  template: `
    <app-cabecalho-pagina
      titulo="Orientações de enfermagem"
      descricao="Cuidados orientados aos pacientes pela equipe de enfermagem, dos mais recentes aos mais antigos."
    />
    <app-lista-orientacoes />
  `,
})
export class Orientacoes {}

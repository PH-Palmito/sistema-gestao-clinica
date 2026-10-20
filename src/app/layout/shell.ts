import { NgTemplateOutlet } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Sessao } from '../core/auth/sessao';
import { formatarCpf } from '../core/formatacao';
import { Toaster } from '../core/toast';
import { Icone } from '../shared/icone';
import { NomeIcone } from '../shared/icones';

interface ItemMenu {
  rota: string;
  rotulo: string;
  icone: NomeIcone;
}

// Para adicionar uma tela nova ao menu, basta incluir aqui (e a rota em app.routes.ts).
const MENU: ItemMenu[] = [
  { rota: '/painel', rotulo: 'Painel', icone: 'layout-dashboard' },
  { rota: '/clinicas', rotulo: 'Clínicas', icone: 'building-2' },
  { rota: '/setores', rotulo: 'Setores', icone: 'network' },
  { rota: '/convenios', rotulo: 'Convênios', icone: 'handshake' },
  { rota: '/agendamentos', rotulo: 'Agendamentos', icone: 'layout-dashboard' },
  { rota: '/atendimentos', rotulo: 'Atendimentos', icone: 'heart-pulse' },
  { rota: '/pacientes', rotulo: 'Pacientes', icone: 'user-round' },
  { rota: '/logs', rotulo: 'Histórico', icone: 'scroll-text' },
  { rota: '/medicamentos', rotulo: 'Medicamentos', icone: 'heart-pulse' },
  { rota: '/solicitacoes-medicamentos', rotulo: 'Solicitações', icone: 'heart-pulse' },
];

const ROTULO_PERFIL: Record<string, string> = {
  ROLE_ADMINISTRADOR: 'Administrador',
  ROLE_COLABORADOR: 'Colaborador',
  ROLE_ATENDENTE: 'Atendente',
};

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgTemplateOutlet, Icone],
  templateUrl: './shell.html',
  styles: `
    .item-menu.ativo {
      background: rgb(255 255 255 / 0.1);
      color: #fff;
      font-weight: 700;
    }
    .item-menu.ativo app-icone {
      color: var(--amber);
    }
    @keyframes segurar {
      to {
        opacity: 1;
      }
    }
    .menu-sair {
      animation: segurar 240ms;
    }
    .menu-sair > .menu-fundo {
      animation: sumir 200ms ease-in forwards;
    }
    .menu-sair > .menu-painel {
      animation: sair-esquerda 240ms ease-in forwards;
    }
  `,
})
export class Shell {
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);
  private readonly toaster = inject(Toaster);

  protected readonly menu = MENU;
  protected readonly menuAberto = signal(false);
  protected readonly dados = this.sessao.dados;

  constructor() {
    // O JWT dura 15 minutos: avisa 1 minuto antes e encerra a sessão ao vencer.
    effect((onCleanup) => {
      const expiraEm = this.dados()?.expiraEm;
      if (!expiraEm) return;
      const restante = expiraEm - Date.now();
      const aviso = setTimeout(
        () => this.toaster.aviso('Sua sessão expira em 1 minuto. Salve o que estiver editando.'),
        Math.max(0, restante - 60_000),
      );
      const fim = setTimeout(
        () => {
          this.sessao.encerrar();
          this.router.navigate(['/login'], { queryParams: { expirou: 1 } });
        },
        Math.max(0, restante),
      );
      onCleanup(() => {
        clearTimeout(aviso);
        clearTimeout(fim);
      });
    });
  }

  protected cpf(): string {
    return formatarCpf(this.dados()?.cpf);
  }

  protected perfis(): string {
    const perfis = this.dados()?.perfis ?? [];
    return perfis.map((p) => ROTULO_PERFIL[p] ?? p).join(', ') || 'Sem perfil';
  }

  protected exibirItem(item: ItemMenu) {
    return item.rota !== '/logs' || this.sessao.temPerfil('ADMINISTRADOR');
  }

  protected sair() {
    this.sessao.encerrar();
    this.router.navigate(['/login']);
  }
}



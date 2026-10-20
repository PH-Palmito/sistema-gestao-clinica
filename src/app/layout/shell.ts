import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Tela, podeAbrir } from '../core/auth/permissoes';
import { Sessao } from '../core/auth/sessao';
import { ROTULO_PERFIL, formatarCpf } from '../core/formatacao';
import { Toaster } from '../core/toast';
import { Icone } from '../shared/icone';
import { NomeIcone } from '../shared/icones';

interface ItemMenu {
  rota: Tela; // mesma chave do mapa TELAS (core/auth/permissoes.ts)
  rotulo: string;
  icone: NomeIcone;
}

// Itens do menu. Cada um só aparece para quem pode abrir a tela (mapa TELAS).
const MENU: ItemMenu[] = [
  { rota: 'painel', rotulo: 'Painel', icone: 'layout-dashboard' },
  { rota: 'agendamentos', rotulo: 'Agendamentos', icone: 'calendar-days' },
  { rota: 'atendimentos', rotulo: 'Atendimentos', icone: 'stethoscope' },
  { rota: 'pacientes', rotulo: 'Pacientes', icone: 'user-round' },
  { rota: 'orientacoes', rotulo: 'Orientações de enfermagem', icone: 'clipboard-list' },
  { rota: 'usuarios', rotulo: 'Usuários', icone: 'users' },
  { rota: 'medicamentos', rotulo: 'Medicamentos', icone: 'pill' },
  { rota: 'solicitacoes-medicamentos', rotulo: 'Solicitações', icone: 'clipboard-list' },
  { rota: 'clinicas', rotulo: 'Clínicas', icone: 'building-2' },
  { rota: 'setores', rotulo: 'Setores', icone: 'network' },
  { rota: 'convenios', rotulo: 'Convênios', icone: 'handshake' },
  { rota: 'logs', rotulo: 'Histórico', icone: 'scroll-text' },
  { rota: 'minha-escala', rotulo: 'Minha escala', icone: 'calendar-clock' },
  { rota: 'meus-dados', rotulo: 'Meus dados', icone: 'key-round' },
];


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

  protected readonly menu = computed(() => MENU.filter((item) => podeAbrir(this.sessao.perfis(), item.rota)));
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

  /** Nome (de /api/usuarios/me) ou, enquanto não carregou, o CPF do token. */
  protected nome(): string {
    return this.sessao.usuario()?.nomeUsuario ?? formatarCpf(this.dados()?.cpf);
  }

  protected perfis(): string {
    return this.sessao.perfis().map((p) => ROTULO_PERFIL[p] ?? p).join(', ') || 'Sem perfil';
  }

  protected sair() {
    this.sessao.encerrar();
    this.router.navigate(['/login']);
  }
}




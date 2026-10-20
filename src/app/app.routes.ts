import { Routes } from '@angular/router';
import { autenticadoGuard, convidadoGuard, perfisGuard, redirecionarParaInicio } from './core/auth/auth.guards';
import { TELAS } from './core/auth/permissoes';
import { isDevMode } from '@angular/core';

// Cada página é carregada sob demanda (lazy loading) com loadComponent.
// Quem abre cada tela está no mapa TELAS (core/auth/permissoes.ts): não repita perfis aqui.
export const routes: Routes = [
  {
    path: 'preview/pacientes/:idPaciente/prontuario',
    canMatch: [() => isDevMode()],
    title: 'Prévia do prontuário | Gestão Clínica',
    loadComponent: () =>
      import('./paginas/prontuario/preview-prontuario').then((m) => m.PreviewProntuario),
  },
  {
    // Prévia local sem back-end; a tela real de Setores abaixo continua protegida.
    path: 'preview/setores',
    title: 'Prévia de Setores | Gestão Clínica',
    loadComponent: () => import('./paginas/setores/preview-setores').then((m) => m.PreviewSetores),
  },
  {
    // Prévia local sem back-end; a tela real de Convênios abaixo continua protegida.
    path: 'preview/convenios',
    title: 'Prévia de Convênios | Gestão Clínica',
    loadComponent: () =>
      import('./paginas/convenios/preview-convenios').then((m) => m.PreviewConvenios),
  },
  {
    // Prévia local sem back-end; a tela real de Pacientes abaixo continua protegida.
    path: 'preview/pacientes',
    canMatch: [() => isDevMode()],
    title: 'Prévia de Pacientes | Gestão Clínica',
    loadComponent: () =>
      import('./paginas/pacientes/preview-pacientes').then((m) => m.PreviewPacientes),
  },
  {
    path: 'login',
    title: 'Entrar | Gestão Clínica',
    canActivate: [convidadoGuard],
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login),
  },
  {
    // Telas internas: exigem login e usam o menu lateral (Shell).
    path: '',
    canActivate: [autenticadoGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      {
        path: 'pacientes/:idPaciente/prontuario',
        canActivate: [perfisGuard(...TELAS.prontuario)],
        title: 'Prontuário | Gestão Clínica',
        loadComponent: () => import('./paginas/prontuario/prontuario').then((m) => m.Prontuario),
      },
      { path: '', pathMatch: 'full', redirectTo: redirecionarParaInicio },
      {
        path: 'painel',
        canActivate: [perfisGuard(...TELAS.painel)],
        title: 'Painel | Gestão Clínica',
        loadComponent: () => import('./paginas/painel/painel').then((m) => m.Painel),
      },
      {
        path: 'clinicas',
        canActivate: [perfisGuard(...TELAS.clinicas)],
        title: 'Clínicas | Gestão Clínica',
        loadComponent: () => import('./paginas/clinicas/clinicas').then((m) => m.Clinicas),
      },
      {
        path: 'setores',
        canActivate: [perfisGuard(...TELAS.setores)],
        title: 'Setores | Gestão Clínica',
        loadComponent: () => import('./paginas/setores/setores').then((m) => m.Setores),
      },
      {
        path: 'convenios',
        canActivate: [perfisGuard(...TELAS.convenios)],
        title: 'Convênios | Gestão Clínica',
        loadComponent: () => import('./paginas/convenios/convenios').then((m) => m.Convenios),
      },
      {
        path: 'pacientes',
        canActivate: [perfisGuard(...TELAS.pacientes)],
        title: 'Pacientes | Gestão Clínica',
        loadComponent: () => import('./paginas/pacientes/pacientes').then((m) => m.Pacientes),
      },
      {
        path: 'logs',
        canActivate: [perfisGuard(...TELAS.logs)],
        title: 'Histórico | Gestão Clínica',
        loadComponent: () => import('./paginas/logs/logs').then((m) => m.Logs),
      },
      {
        path: 'solicitacoes-medicamentos',
        canActivate: [perfisGuard('ADMINISTRADOR', 'ATENDENTE', 'COLABORADOR')],
        title: 'Solicitações de medicamentos | Gestão Clínica',
        loadComponent: () => import('./paginas/medicamentos/solicitacoes').then((m) => m.SolicitacoesMedicamentos),
      },
      {
        path: 'medicamentos',
        canActivate: [perfisGuard(...TELAS.medicamentos)],
        title: 'Medicamentos | Gestão Clínica',
        loadComponent: () => import('./paginas/medicamentos/medicamentos').then((m) => m.Medicamentos),
      },
      {
        path: 'agendamentos',
        canActivate: [perfisGuard(...TELAS.agendamentos)],
        title: 'Agendamentos | Gestão Clínica',
        loadComponent: () =>
          import('./paginas/agendamentos/agendamentos').then((m) => m.Agendamentos),
      },
      {
        path: 'atendimentos',
        canActivate: [perfisGuard(...TELAS.atendimentos)],
        title: 'Atendimentos | Gestão Clínica',
        loadComponent: () =>
          import('./paginas/atendimentos/atendimentos').then((m) => m.Atendimentos),
      },
      {
        path: 'meus-dados',
        canActivate: [perfisGuard(...TELAS['meus-dados'])],
        title: 'Meus dados | Gestão Clínica',
        loadComponent: () => import('./paginas/meus-dados/meus-dados').then((m) => m.MeusDados),
      },
      {
        path: 'minha-escala',
        canActivate: [perfisGuard(...TELAS['minha-escala'])],
        title: 'Minha escala | Gestão Clínica',
        loadComponent: () => import('./paginas/minha-escala/minha-escala').then((m) => m.MinhaEscala),
      },
      {
        path: 'usuarios',
        canActivate: [perfisGuard(...TELAS.usuarios)],
        title: 'Usuários | Gestão Clínica',
        loadComponent: () => import('./paginas/usuarios/usuarios').then((m) => m.Usuarios),
      },
      {
        path: 'orientacoes',
        canActivate: [perfisGuard(...TELAS.orientacoes)],
        title: 'Orientações de enfermagem | Gestão Clínica',
        loadComponent: () => import('./paginas/orientacoes/orientacoes').then((m) => m.Orientacoes),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];



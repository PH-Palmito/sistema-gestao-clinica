import { Routes } from '@angular/router';
import { autenticadoGuard, convidadoGuard, perfisGuard } from './core/auth/auth.guards';
import { isDevMode } from '@angular/core';

// Cada página é carregada sob demanda (lazy loading) com loadComponent.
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
        canActivate: [perfisGuard('ADMINISTRADOR', 'ATENDENTE', 'COLABORADOR')],
        title: 'Prontuário | Gestão Clínica',
        loadComponent: () => import('./paginas/prontuario/prontuario').then((m) => m.Prontuario),
      },
      { path: '', pathMatch: 'full', redirectTo: 'painel' },
      {
        path: 'painel',
        title: 'Painel | Gestão Clínica',
        loadComponent: () => import('./paginas/painel/painel').then((m) => m.Painel),
      },
      {
        path: 'clinicas',
        title: 'Clínicas | Gestão Clínica',
        loadComponent: () => import('./paginas/clinicas/clinicas').then((m) => m.Clinicas),
      },
      {
        path: 'setores',
        title: 'Setores | Gestão Clínica',
        loadComponent: () => import('./paginas/setores/setores').then((m) => m.Setores),
      },
      {
        path: 'convenios',
        title: 'Convênios | Gestão Clínica',
        loadComponent: () => import('./paginas/convenios/convenios').then((m) => m.Convenios),
      },
      {
        path: 'pacientes',
        canActivate: [perfisGuard('ADMINISTRADOR', 'ATENDENTE', 'COLABORADOR')],
        title: 'Pacientes | Gestão Clínica',
        loadComponent: () => import('./paginas/pacientes/pacientes').then((m) => m.Pacientes),
      },
      {
        path: 'logs',
        canActivate: [perfisGuard('ADMINISTRADOR')],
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
        canActivate: [perfisGuard('ADMINISTRADOR')],
        title: 'Medicamentos | Gestão Clínica',
        loadComponent: () => import('./paginas/medicamentos/medicamentos').then((m) => m.Medicamentos),
      },
      {
        path: 'agendamentos',
        title: 'Agendamentos | Gestão Clínica',
        loadComponent: () =>
          import('./paginas/agendamentos/agendamentos').then((m) => m.Agendamentos),
      },
      {
        path: 'atendimentos',
        title: 'Atendimentos | Gestão Clínica',
        loadComponent: () =>
          import('./paginas/atendimentos/atendimentos').then((m) => m.Atendimentos),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];



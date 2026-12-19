import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { Agendamentos } from './agendamentos';
import { Sessao } from '../../core/auth/sessao';
import { Toaster } from '../../core/toast';

describe('cadastro de paciente durante o agendamento', () => {
  let fixture: ComponentFixture<Agendamentos>;
  let http: HttpTestingController;

  function botao(texto: string): HTMLButtonElement {
    return Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.trim() === texto)!;
  }
  function preencher(seletor: string, valor: string, evento = 'input') {
    const campo = fixture.nativeElement.querySelector(seletor);
    campo.value = valor;
    campo.dispatchEvent(new Event(evento));
    fixture.detectChanges();
  }
  async function estabilizar() {
    await fixture.whenStable();
    fixture.detectChanges();
  }
  // Resposta de GET /api/agendamentos/profissionais/{id}/disponibilidade
  function disponibilidade(extra: Record<string, unknown> = {}) {
    return {
      idColaborador: 3,
      nomeColaborador: 'Profissional',
      dia: '2026-10-20',
      diaSemana: 'TERCA',
      possuiEscala: false,
      atendeNoDia: true,
      horarios: [],
      horariosOcupados: [],
      ...extra,
    };
  }
  function responderDisponibilidade(extra: Record<string, unknown> = {}) {
    TestBed.tick();
    http
      .match((r) => r.url === '/api/agendamentos/profissionais/3/disponibilidade')
      .forEach((r) => r.flush(disponibilidade(extra)));
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Agendamentos],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Sessao, useValue: { temPerfil: (p: string) => p === 'ADMINISTRADOR' } },
        { provide: Toaster, useValue: { sucesso: vi.fn(), erro: vi.fn() } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Agendamentos);
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne((r) => r.url === '/api/pacientes').flush([]);
    http
      .expectOne('/api/agendamentos/profissionais')
      .flush([{ idUsuario: 3, nomeUsuario: 'Profissional' }]);
    http.expectOne((r) => r.url === '/api/agendamentos').flush([]);
    await estabilizar();
  });
  afterEach(() => {
    http.verify();
    fixture.destroy();
  });

  it('usa o cadastro compartilhado, seleciona o paciente criado e preserva os dados da consulta', async () => {
    preencher('select[aria-label="Profissional"]', '3', 'change');
    responderDisponibilidade();
    await estabilizar();
    preencher('input[type="time"]', '09:30');
    botao('+ Novo paciente').click();
    fixture.detectChanges();
    preencher('input[autocomplete="name"]', 'Ana Santos');
    preencher('input[inputmode="numeric"]', '123.456.789-01');
    fixture.nativeElement
      .querySelector('[role="dialog"] form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await Promise.resolve();
    const cadastro = http.expectOne((r) => r.url === '/api/pacientes' && r.method === 'POST');
    expect(cadastro.request.body).toEqual({
      nomePaciente: 'Ana Santos',
      cpfPaciente: '12345678901',
      dataNascimentoPaciente: null,
      telefonePaciente: null,
      emailPaciente: null,
    });
    cadastro.flush({
      idPaciente: 42,
      nomePaciente: 'Ana Santos',
      cpfPaciente: '12345678901',
      statusPaciente: true,
    });
    await estabilizar();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('select[aria-label="Paciente"]').value).toBe('42');
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
    const consulta = http.expectOne((r) => r.url === '/api/agendamentos' && r.method === 'POST');
    expect(consulta.request.body).toMatchObject({
      idPaciente: 42,
      idColaborador: 3,
      horarioAgendamento: '09:30',
    });
    consulta.flush({});
    await Promise.resolve();
    TestBed.tick();
    http.expectOne((r) => r.url === '/api/agendamentos').flush([]);
    responderDisponibilidade();
    await estabilizar();
  });

  it('mostra que o profissional não atende no dia e bloqueia o agendamento', async () => {
    preencher('select[aria-label="Profissional"]', '3', 'change');
    responderDisponibilidade({ possuiEscala: true, atendeNoDia: false });
    await estabilizar();
    expect(fixture.nativeElement.textContent).toContain('não atende nesse dia');
    expect(botao('Agendar consulta').disabled).toBe(true);
  });

  it('sugere só os horários livres da escala', async () => {
    preencher('select[aria-label="Profissional"]', '3', 'change');
    responderDisponibilidade({
      possuiEscala: true,
      diaSemana: 'SEGUNDA',
      horarios: [{ idEscalaTrabalho: 1, diaSemana: 'SEGUNDA', horarioInicio: '08:00:00', horarioFim: '09:30:00', turno: 'MANHA', duracaoMinutos: 90 }],
      horariosOcupados: ['08:30:00'],
    });
    await estabilizar();
    const livres = Array.from(
      fixture.nativeElement.querySelectorAll('[aria-label="Horários livres"] button') as NodeListOf<HTMLButtonElement>,
    ).map((b) => b.textContent?.trim());
    expect(livres).toEqual(['08:00', '09:00']);
  });

  it('cancela sem cadastrar e reabre um formulário vazio', async () => {
    botao('+ Novo paciente').click();
    fixture.detectChanges();
    preencher('input[autocomplete="name"]', 'Rascunho');
    botao('Cancelar').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    http.expectNone((r) => r.method === 'POST');
    botao('+ Novo paciente').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[autocomplete="name"]').value).toBe('');
  });
});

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
    await estabilizar();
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

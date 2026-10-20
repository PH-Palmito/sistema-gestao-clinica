import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { OrientacaoResponse } from '../../core/api/modelos';
import { Sessao } from '../../core/auth/sessao';
import { Toaster } from '../../core/toast';
import { ListaOrientacoes } from './lista-orientacoes';

const orientacao: OrientacaoResponse = {
  idOrientacaoEnfermagem: 1,
  tipoOrientacao: 'CURATIVO',
  descricaoOrientacao: 'Trocar o curativo a cada 12 horas',
  dataHoraOrientacao: '2026-10-19T21:39:00',
  dataAtualizacaoOrientacao: null,
  statusOrientacao: true,
  idPaciente: 1,
  nomePaciente: 'Paciente',
  idProntuario: 1,
  idAtendimento: null,
  idColaborador: 4,
  nomeColaborador: 'ENFERMEIRA TESTE',
  numeroConselhoColaborador: '654321',
};

type Perfil = { perfis: string[]; tipoConselho: string | null; idUsuario: number };

describe('orientações de enfermagem', () => {
  let fixture: ComponentFixture<ListaOrientacoes>;
  let http: HttpTestingController;

  async function abrir(usuario: Perfil) {
    TestBed.configureTestingModule({
      imports: [ListaOrientacoes],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: Sessao,
          useValue: {
            temPerfil: (p: string) => usuario.perfis.includes(p),
            tipoConselho: signal(usuario.tipoConselho),
            usuario: signal({ idUsuario: usuario.idUsuario }),
          },
        },
        { provide: Toaster, useValue: { sucesso: vi.fn(), erro: vi.fn() } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ListaOrientacoes);
    fixture.componentRef.setInput('idPaciente', 1);
    fixture.detectChanges();
    TestBed.tick();
    const lista = http.expectOne((r) => r.url === '/api/enfermagem/orientacoes');
    expect(lista.request.params.get('idPaciente')).toBe('1');
    expect(lista.request.params.get('ativo')).toBe('true');
    lista.flush([orientacao]);
    await fixture.whenStable();
    fixture.detectChanges();
  }
  const texto = () => fixture.nativeElement.textContent as string;
  const temBotao = (rotulo: string) => !!fixture.nativeElement.querySelector(`button[aria-label="${rotulo}"]`);

  afterEach(() => {
    http.verify();
    fixture.destroy();
  });

  it('enfermeira (COREN) registra e altera a própria orientação', async () => {
    await abrir({ perfis: ['COLABORADOR'], tipoConselho: 'COREN', idUsuario: 4 });
    expect(texto()).toContain('Registrar orientação');
    expect(texto()).toContain('ENFERMEIRA TESTE, COREN 654321');
    expect(temBotao('Alterar orientação')).toBe(true);
    expect(temBotao('Inativar orientação')).toBe(true);
  });

  it('médico (CRM) só consulta', async () => {
    await abrir({ perfis: ['COLABORADOR'], tipoConselho: 'CRM', idUsuario: 3 });
    expect(texto()).not.toContain('Registrar orientação');
    expect(temBotao('Alterar orientação')).toBe(false);
    expect(temBotao('Inativar orientação')).toBe(false);
  });

  it('administrador não registra nem altera, mas pode inativar', async () => {
    await abrir({ perfis: ['ADMINISTRADOR'], tipoConselho: null, idUsuario: 1 });
    expect(texto()).not.toContain('Registrar orientação');
    expect(temBotao('Alterar orientação')).toBe(false);
    expect(temBotao('Inativar orientação')).toBe(true);
  });

  it('registra com o paciente do prontuário e o tipo escolhido', async () => {
    await abrir({ perfis: ['COLABORADOR'], tipoConselho: 'COREN', idUsuario: 4 });
    (Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[])
      .find((b) => b.textContent?.includes('Registrar orientação'))!
      .click();
    fixture.detectChanges();
    const dialogo = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    const tipo = dialogo.querySelector('select') as HTMLSelectElement;
    tipo.value = 'MEDICACAO';
    tipo.dispatchEvent(new Event('change'));
    const descricao = dialogo.querySelector('textarea') as HTMLTextAreaElement;
    descricao.value = 'Tomar 1 comprimido a cada 8 horas';
    descricao.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    dialogo.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    const post = http.expectOne((r) => r.method === 'POST');
    expect(post.request.body).toEqual({
      idPaciente: 1,
      idAtendimento: null,
      tipoOrientacao: 'MEDICACAO',
      descricaoOrientacao: 'Tomar 1 comprimido a cada 8 horas',
    });
    post.flush(orientacao);
    await Promise.resolve();
    TestBed.tick();
    http.expectOne((r) => r.url === '/api/enfermagem/orientacoes' && r.method === 'GET').flush([orientacao]);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });
});

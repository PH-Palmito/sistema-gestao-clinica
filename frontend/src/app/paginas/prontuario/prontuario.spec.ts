import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Prontuario } from './prontuario';
import { ProntuarioResponse } from './prontuario-api';
import { Sessao } from '../../core/auth/sessao';
import { Toaster } from '../../core/toast';
import { Component, input } from '@angular/core';
import { ListaOrientacoes } from '../orientacoes/lista-orientacoes';

@Component({ selector: 'app-lista-orientacoes', template: '' })
class ListaOrientacoesFalsa {
  readonly idPaciente = input<number | null>(null);
  readonly idAtendimento = input<number | null>(null);
}

const prontuario: ProntuarioResponse = {
  idProntuario: 9,
  dataCadastroProntuario: '2026-10-19',
  statusProntuario: true,
  motivoInativacaoProntuario: null,
  dataInativacaoProntuario: null,
  idConvenio: null,
  nomeConvenio: null,
  convenioAtivo: null,
  paciente: {
    idPaciente: 1,
    nomePaciente: 'Paciente de teste',
    cpfPaciente: '70000000001',
    telefonePaciente: null,
    emailPaciente: null,
    dataNascimentoPaciente: null,
    dataCadastroPaciente: '2026-10-19',
    statusPaciente: true,
  },
};
const atendimento = {
  idAtendimento: 12,
  idAgendamento: 10,
  nomePaciente: 'Paciente de teste',
  nomeColaborador: 'Profissional de teste',
  inicioAtendimento: '2026-10-19T10:00:00',
  horarioEncerramentoAtendimento: '10:30:00',
  statusAtendimento: false,
  sintomasAtendimento: 'Texto de sintomas fictícios',
  diagnosticoColaboradorAtendimento: 'Texto de diagnóstico fictício',
};
const pagina = {
  content: [atendimento],
  page: { number: 0, size: 10, totalElements: 1, totalPages: 1 },
};

describe('prontuário conectado aos contratos HTTP', () => {
  let fixture: ComponentFixture<Prontuario>;
  let http: HttpTestingController;
  let perfil: string;
  const toast = { sucesso: vi.fn(), erro: vi.fn() };
  beforeEach(() => {
    perfil = 'ADMINISTRADOR';
    TestBed.configureTestingModule({
      imports: [Prontuario],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Sessao, useValue: { temPerfil: (p: string) => p === perfil } },
        { provide: Toaster, useValue: toast },
      ],
    });
    // A seção de orientações de enfermagem tem testes próprios (lista-orientacoes.spec.ts).
    TestBed.overrideComponent(Prontuario, {
      remove: { imports: [ListaOrientacoes] },
      add: { imports: [ListaOrientacoesFalsa] },
    });
    http = TestBed.inject(HttpTestingController);
    vi.clearAllMocks();
  });
  afterEach(() => {
    http.verify();
    fixture?.destroy();
  });
  function criar() {
    fixture = TestBed.createComponent(Prontuario);
    fixture.componentRef.setInput('idPaciente', '1');
    fixture.detectChanges();
    TestBed.tick();
  }
  async function carregar() {
    criar();
    http.expectOne('/api/pacientes/1/prontuario').flush(prontuario);
    await Promise.resolve();
    TestBed.tick();
    if (perfil !== 'COLABORADOR')
      http
        .expectOne('/api/prontuarios/convenios')
        .flush([{ idConvenio: 3, razaoSocialConvenio: 'Convênio de teste' }]);
    if (perfil !== 'ATENDENTE')
      http.expectOne((r) => r.url.endsWith('/prontuario/atendimentos')).flush(pagina);
    await fixture.whenStable();
    fixture.detectChanges();
  }
  function botao(texto: string): HTMLButtonElement {
    const b = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.trim() === texto);
    if (!b) throw new Error('Botão não encontrado: ' + texto);
    return b;
  }
  it('recepção consulta dados administrativos sem buscar o conteúdo clínico', async () => {
    perfil = 'ATENDENTE';
    await carregar();
    expect(fixture.nativeElement.textContent).toContain('Paciente de teste');
    expect(fixture.nativeElement.textContent).not.toContain('Histórico de atendimentos');
    expect(fixture.nativeElement.textContent).not.toContain('Inativar prontuário');
    expect(fixture.nativeElement.textContent).not.toContain(atendimento.sintomasAtendimento);
    http.expectNone((r) => r.url.includes('/prontuario/atendimentos'));
  });
  it('colaborador consulta histórico e detalhe sem receber controles administrativos', async () => {
    perfil = 'COLABORADOR';
    await carregar();
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Inativar prontuário');
    botao('Ver atendimento').click();
    fixture.detectChanges();
    http
      .expectOne('/api/pacientes/1/prontuario/atendimentos/12')
      .flush({ atendimento, classificacao: null, tratamento: null });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]').textContent).toContain(
      atendimento.sintomasAtendimento,
    );
  });
  it('vincula convênio e atualiza os dados sem recriar o prontuário', async () => {
    await carregar();
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    select.value = '3';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    botao('Salvar convênio').click();
    fixture.detectChanges();
    const put = http.expectOne('/api/pacientes/1/prontuario/convenio');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ idConvenio: 3 });
    const alterado = {
      ...prontuario,
      idConvenio: 3,
      nomeConvenio: 'Convênio de teste',
      convenioAtivo: true,
    };
    put.flush(alterado);
    await Promise.resolve();
    TestBed.tick();
    http.expectOne('/api/pacientes/1/prontuario').flush(alterado);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Convênio de teste');
    expect(toast.sucesso).toHaveBeenCalled();
  });
  it('mantém confirmação aberta quando a API bloqueia inativação por atendimento em andamento', async () => {
    await carregar();
    botao('Inativar prontuário').click();
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('[role="dialog"] form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    http.expectNone((r) => r.method === 'PATCH');
    const motivo = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    motivo.value = '  Arquivamento de teste  ';
    motivo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    const patch = http.expectOne('/api/pacientes/1/prontuario/inativar');
    expect(patch.request.body).toEqual({ motivo: 'Arquivamento de teste' });
    patch.flush(
      { mensagem: 'FINALIZE OS ATENDIMENTOS EM ANDAMENTO' },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();
    fixture.detectChanges();
    expect(toast.erro).toHaveBeenCalledWith('FINALIZE OS ATENDIMENTOS EM ANDAMENTO');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();
  });
  it('mostra erro de prontuário inexistente sem consultar endpoints dependentes', async () => {
    criar();
    http
      .expectOne('/api/pacientes/1/prontuario')
      .flush({ mensagem: 'PRONTUÁRIO NÃO ENCONTRADO' }, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'PRONTUÁRIO NÃO ENCONTRADO',
    );
    http.expectNone(
      (r) => r.url.endsWith('/atendimentos') || r.url === '/api/prontuarios/convenios',
    );
  });
  it('não mostra detalhe atrasado do paciente anterior ao navegar para outro prontuário', async () => {
    await carregar();
    botao('Ver atendimento').click();
    fixture.detectChanges();
    const anterior = http.expectOne('/api/pacientes/1/prontuario/atendimentos/12');
    fixture.componentRef.setInput('idPaciente', '2');
    fixture.detectChanges();
    TestBed.tick();
    http
      .expectOne('/api/pacientes/2/prontuario')
      .flush({
        ...prontuario,
        idProntuario: 10,
        paciente: { ...prontuario.paciente, idPaciente: 2, nomePaciente: 'Outro paciente' },
      });
    anterior.flush({ atendimento, classificacao: null, tratamento: null });
    await Promise.resolve();
    TestBed.tick();
    http.match('/api/prontuarios/convenios').forEach((r) => r.flush([]));
    http
      .expectOne((r) => r.url === '/api/pacientes/2/prontuario/atendimentos')
      .flush({ content: [], page: { number: 0, size: 10, totalElements: 0, totalPages: 0 } });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Outro paciente');
    expect(fixture.nativeElement.textContent).not.toContain(atendimento.sintomasAtendimento);
  });

  it('navega pelas páginas do histórico usando o número de página da API', async () => {
    criar();
    http.expectOne('/api/pacientes/1/prontuario').flush(prontuario);
    await Promise.resolve();
    TestBed.tick();
    http.expectOne('/api/prontuarios/convenios').flush([]);
    http
      .expectOne((r) => r.url.endsWith('/prontuario/atendimentos'))
      .flush({ ...pagina, page: { ...pagina.page, totalElements: 12, totalPages: 2 } });
    await fixture.whenStable();
    fixture.detectChanges();
    botao('Próxima').click();
    fixture.detectChanges();
    TestBed.tick();
    const request = http.expectOne((r) => r.url.endsWith('/prontuario/atendimentos'));
    expect(request.request.params.get('page')).toBe('1');
    request.flush({
      ...pagina,
      page: { ...pagina.page, number: 1, totalElements: 12, totalPages: 2 },
    });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(botao('Próxima').disabled).toBe(true);
    expect(botao('Anterior').disabled).toBe(false);
  });
});

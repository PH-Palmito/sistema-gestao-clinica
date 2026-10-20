import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Pacientes } from './pacientes';
import { PacienteResponse } from '../../core/api/modelos';
import { Sessao } from '../../core/auth/sessao';
import { Toaster } from '../../core/toast';
import { vi } from 'vitest';
import { provideRouter } from '@angular/router';

const paciente: PacienteResponse = {
  idPaciente: 7,
  nomePaciente: 'Ana Santos',
  cpfPaciente: '12345678901',
  dataNascimentoPaciente: '2000-01-01',
  telefonePaciente: '71999990001',
  emailPaciente: null,
  dataCadastroPaciente: '2026-10-19',
  statusPaciente: true,
};

describe('gestão de pacientes integrada à API', () => {
  let fixture: ComponentFixture<Pacientes>;
  let http: HttpTestingController;
  let perfil: string;
  const toast = { sucesso: vi.fn(), erro: vi.fn() };

  async function renderizar() {
    fixture = TestBed.createComponent(Pacientes);
    fixture.detectChanges();
    TestBed.tick();
    const consulta = http.expectOne((r) => r.url === '/api/pacientes');
    expect(consulta.request.params.get('ativo')).toBe('true');
    consulta.flush([paciente]);
    await fixture.whenStable();
    fixture.detectChanges();
  }
  function botao(texto: string): HTMLButtonElement {
    const encontrado = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.trim() === texto);
    if (!encontrado) throw new Error(`Botão não encontrado: ${texto}`);
    return encontrado;
  }

  beforeEach(() => {
    perfil = 'ADMINISTRADOR';
    TestBed.configureTestingModule({
      imports: [Pacientes],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Sessao, useValue: { temPerfil: (p: string) => p === perfil } },
        { provide: Toaster, useValue: toast },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    vi.clearAllMocks();
  });
  afterEach(() => {
    http.verify();
    fixture?.destroy();
  });

  it('abre edição preenchida e recria o formulário limpo no próximo cadastro', async () => {
    await renderizar();
    botao('Editar').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[autocomplete="name"]').value).toBe(
      'Ana Santos',
    );
    botao('Cancelar').click();
    fixture.detectChanges();
    botao('Novo paciente').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[autocomplete="name"]').value).toBe('');
  });

  it('colaborador consulta detalhes sem receber ações de cadastro, edição ou inativação', async () => {
    perfil = 'COLABORADOR';
    await renderizar();
    const texto = fixture.nativeElement.textContent;
    expect(texto).not.toContain('Novo paciente');
    expect(texto).not.toContain('Editar');
    expect(texto).not.toContain('Inativar');
    botao('Ver dados').click();
    fixture.detectChanges();
    http.expectOne('/api/pacientes/7').flush(paciente);
    await Promise.resolve();
    TestBed.tick();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain(
      '71999990001',
    );
  });

  it('inativa por exclusão lógica somente após confirmar e recarrega a lista', async () => {
    await renderizar();
    botao('Inativar').click();
    fixture.detectChanges();
    http.expectNone((r) => r.method === 'DELETE');
    botao('Confirmar').click();
    fixture.detectChanges();
    const exclusao = http.expectOne('/api/pacientes/7');
    expect(exclusao.request.method).toBe('DELETE');
    exclusao.flush({ ...paciente, statusPaciente: false });
    await Promise.resolve();
    TestBed.tick();
    fixture.detectChanges();
    http.expectOne((r) => r.url === '/api/pacientes').flush([]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(toast.sucesso).toHaveBeenCalledWith('Paciente inativado');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('consulta inativos com o mesmo contrato e oferece reativação', async () => {
    await renderizar();
    const filtro = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    filtro.value = 'inativos';
    filtro.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
    const consulta = http.expectOne((r) => r.url === '/api/pacientes');
    expect(consulta.request.params.get('ativo')).toBe('false');
    consulta.flush([{ ...paciente, statusPaciente: false }]);
    await fixture.whenStable();
    fixture.detectChanges();
    botao('Reativar').click();
    fixture.detectChanges();
    botao('Confirmar').click();
    fixture.detectChanges();
    const reativacao = http.expectOne('/api/pacientes/7/reativar');
    expect(reativacao.request.method).toBe('PATCH');
    reativacao.flush(paciente);
    await Promise.resolve();
    TestBed.tick();
    fixture.detectChanges();
    http.expectOne((r) => r.url === '/api/pacientes').flush([]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(toast.sucesso).toHaveBeenCalledWith('Paciente reativado');
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Logs } from './logs';

const log = {
  idLog: 46,
  dataHoraLog: '2026-10-19T21:39:04',
  acaoLog: 'ATUALIZACAO',
  entidadeLog: 'ORIENTACAO_ENFERMAGEM',
  idEntidadeLog: 1,
  descricaoLog: 'Orientação de enfermagem alterada',
  idUsuarioExecutante: 4,
  nomeUsuarioExecutante: 'ENFERMEIRA TESTE',
  cpfUsuarioExecutante: '44444444444',
};
const pagina = (number: number, totalPages = 3) => ({
  content: [log],
  page: { size: 20, number, totalElements: 41, totalPages },
});

describe('histórico administrativo', () => {
  let fixture: ComponentFixture<Logs>;
  let http: HttpTestingController;

  async function responder(numero: number) {
    TestBed.tick();
    const req = http.expectOne((r) => r.url === '/api/admin/logs');
    req.flush(pagina(numero));
    await fixture.whenStable();
    fixture.detectChanges();
    return req.request.params;
  }
  function alterar(seletor: string, valor: string, evento: string) {
    const campo = fixture.nativeElement.querySelector(seletor);
    campo.value = valor;
    campo.dispatchEvent(new Event(evento));
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Logs], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Logs);
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('mostra as entidades novas com nome amigável', async () => {
    await responder(0);
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Orientação de enfermagem');
    expect(texto).toContain('Atualização');
    expect(texto).toContain('444.444.444-44');
    expect(texto).toContain('Página 1 de 3');
  });

  it('envia os filtros e volta para a primeira página ao filtrar', async () => {
    await responder(0);
    fixture.nativeElement.querySelector('button[aria-label="Próxima página"]').click();
    fixture.detectChanges();
    expect((await responder(1)).get('page')).toBe('1');

    alterar('select:nth-of-type(1)', 'INATIVACAO', 'change');
    expect((await responder(0)).get('acao')).toBe('INATIVACAO');
    alterar('input[inputmode="numeric"]', '444.444.444-44', 'input');
    const params = await responder(0);
    expect(params.get('page')).toBe('0');
    expect(params.get('acao')).toBe('INATIVACAO');
    expect(params.get('cpfUsuario')).toBe('44444444444');
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ClinicasApi } from './clinicas-api';

describe('inativação de clínica (compatibilidade com o back)', () => {
  let api: ClinicasApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ClinicasApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('usa PATCH /inativar com o motivo quando o back tem a rota', async () => {
    const promessa = api.inativar(2, 'Encerrou as atividades');
    const patch = http.expectOne('/api/admin/clinicas/2/inativar');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ motivo: 'Encerrou as atividades' });
    patch.flush({ idClinica: 2 });
    await expect(promessa).resolves.toEqual({ idClinica: 2 });
  });

  it('cai no DELETE antigo quando a rota ainda não existe no back', async () => {
    const promessa = api.inativar(2, 'Motivo');
    http
      .expectOne('/api/admin/clinicas/2/inativar')
      .flush({ status: 404, error: 'Not Found', path: '/api/admin/clinicas/2/inativar' }, { status: 404, statusText: 'Not Found' });
    await Promise.resolve();
    const del = http.expectOne('/api/admin/clinicas/2');
    expect(del.request.method).toBe('DELETE');
    del.flush({ idClinica: 2, statusClinica: false });
    await expect(promessa).resolves.toMatchObject({ statusClinica: false });
  });

  it('não esconde o 404 de clínica inexistente', async () => {
    const promessa = api.inativar(99, 'Motivo');
    http
      .expectOne('/api/admin/clinicas/99/inativar')
      .flush({ status: 404, mensagem: 'CLÍNICA NÃO ENCONTRADA', campos: {} }, { status: 404, statusText: 'Not Found' });
    await expect(promessa).rejects.toMatchObject({ status: 404 });
  });
});

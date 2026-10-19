import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { of } from 'rxjs';
import { ClinicaResponse, ConvenioRequest, ConvenioResponse, PacienteRequest, PacienteResponse, SetorRequest, SetorResponse } from './modelos';

const CLINICAS: ClinicaResponse[] = [
  {
    idClinica: 1,
    razaoSocial: 'Clínica Escola UCSAL',
    cnpj: '12345678000190',
    ruaClinica: 'Rua Exemplo',
    bairroClinica: 'Federação',
    cidadeClinica: 'Salvador',
    estadoClinica: 'BA',
    paisClinica: 'Brasil',
    cepClinica: '40170110',
    emailClinica: 'contato@clinicaexemplo.com',
    telefoneClinica: null,
    nomeResponsavelLegalClinica: 'Responsável da clínica',
    atividadePrincipalClinica: null,
    missaoClinica: null,
    numeroAlvaraFuncionamentoClinica: null,
    numeroAlvaraSanitario: null,
    registroCrmClinica: null,
    diretorTecnicoClinica: null,
    crmDiretorTecnicoClinica: null,
    dataCadastroClinica: '2026-10-15',
    statusClinica: true,
  },
];

const SETORES: SetorResponse[] = [
  {
    idSetor: 1,
    nomeSetor: 'Recepção e Triagem',
    emailSetor: 'recepcao@clinicaexemplo.com',
    telefoneSetor: '(71) 99999-0001',
    dataCadastroSetor: '2026-10-15',
    statusSetor: true,
    idClinica: 1,
    razaoSocialClinica: 'Clínica Escola UCSAL',
    idUsuarioResponsavel: null,
    nomeUsuarioResponsavel: null,
  },
  {
    idSetor: 2,
    nomeSetor: 'Consultórios Médicos',
    emailSetor: null,
    telefoneSetor: '(71) 99999-0002',
    dataCadastroSetor: '2026-10-14',
    statusSetor: true,
    idClinica: 1,
    razaoSocialClinica: 'Clínica Escola UCSAL',
    idUsuarioResponsavel: null,
    nomeUsuarioResponsavel: null,
  },
  {
    idSetor: 3,
    nomeSetor: 'Farmácia',
    emailSetor: null,
    telefoneSetor: null,
    dataCadastroSetor: '2026-10-10',
    statusSetor: false,
    idClinica: 1,
    razaoSocialClinica: 'Clínica Escola UCSAL',
    idUsuarioResponsavel: null,
    nomeUsuarioResponsavel: null,
  },
];

const CONVENIOS: ConvenioResponse[] = [
  {
    idConvenio: 1,
    razaoSocialConvenio: 'Saúde Total Operadora Ltda',
    nomeFantasiaConvenio: 'Saúde Total',
    registroAnsConvenio: '123456',
    cnpjConvenio: '12345678000190',
    inscricaoMunicipalConvenio: null,
    codigoPrestadoraConvenio: 'ST-001',
    emailConvenio: 'credenciamento@saudetotal.com',
    telefoneConvenio: '(71) 3333-1000',
    dataCadastroConvenio: '2026-10-15',
    statusConvenio: true,
  },
  {
    idConvenio: 2,
    razaoSocialConvenio: 'Bem Estar Assistência Médica S.A.',
    nomeFantasiaConvenio: 'Bem Estar',
    registroAnsConvenio: '654321',
    cnpjConvenio: '98765432000110',
    inscricaoMunicipalConvenio: null,
    codigoPrestadoraConvenio: null,
    emailConvenio: null,
    telefoneConvenio: '(71) 3333-2000',
    dataCadastroConvenio: '2026-10-12',
    statusConvenio: true,
  },
  {
    idConvenio: 3,
    razaoSocialConvenio: 'Vida Plena Saúde Ltda',
    nomeFantasiaConvenio: null,
    registroAnsConvenio: '112233',
    cnpjConvenio: '11222333000144',
    inscricaoMunicipalConvenio: null,
    codigoPrestadoraConvenio: null,
    emailConvenio: null,
    telefoneConvenio: null,
    dataCadastroConvenio: '2026-10-08',
    statusConvenio: false,
  },
];

const PACIENTES: PacienteResponse[] = [
  { idPaciente: 1, nomePaciente: 'Ana Clara Santos', cpfPaciente: '12345678901' },
  { idPaciente: 2, nomePaciente: 'Bruno Oliveira', cpfPaciente: '98765432100' },
  { idPaciente: 3, nomePaciente: 'Carla Souza', cpfPaciente: '45678912300' },
];

/**
 * Dados apenas de demonstração para as rotas /preview durante `ng serve`.
 * Em build de produção, todas as requisições seguem normalmente para o back-end.
 */
export const previewInterceptor: HttpInterceptorFn = (request, next) => {
  const emPreview = window.location.pathname.startsWith('/preview/');
  if (!isDevMode() || !emPreview) return next(request);

  const url = request.url.split('?')[0];
  if (request.method === 'GET' && url === '/api/admin/clinicas') {
    return of(new HttpResponse({ status: 200, body: CLINICAS.filter((clinica) => clinica.statusClinica) }));
  }

  if (request.method === 'GET' && url === '/api/admin/setores') {
    const ativo = request.params.get('ativo');
    const setores = ativo === null ? SETORES : SETORES.filter((setor) => setor.statusSetor === (ativo === 'true'));
    return of(new HttpResponse({ status: 200, body: setores }));
  }

  if (url.startsWith('/api/admin/setores')) {
    const dados = request.body as SetorRequest | null;
    const id = Number(url.split('/').at(-1)) || 99;
    const setor: SetorResponse = {
      idSetor: id,
      nomeSetor: dados?.nomeSetor ?? 'Novo setor',
      emailSetor: dados?.emailSetor ?? null,
      telefoneSetor: dados?.telefoneSetor ?? null,
      dataCadastroSetor: '2026-10-15',
      statusSetor: !url.endsWith('/reativar') && request.method !== 'DELETE',
      idClinica: dados?.idClinica ?? 1,
      razaoSocialClinica: CLINICAS[0].razaoSocial,
      idUsuarioResponsavel: null,
      nomeUsuarioResponsavel: null,
    };
    return of(new HttpResponse({ status: 200, body: setor }));
  }

  if (request.method === 'GET' && url === '/api/admin/convenios') {
    const ativo = request.params.get('ativo');
    const convenios = ativo === null ? CONVENIOS : CONVENIOS.filter((convenio) => convenio.statusConvenio === (ativo === 'true'));
    return of(new HttpResponse({ status: 200, body: convenios }));
  }

  if (url.startsWith('/api/admin/convenios')) {
    const dados = request.body as ConvenioRequest | null;
    const id = Number(url.split('/').at(-1)) || 99;
    const convenio: ConvenioResponse = {
      idConvenio: id,
      razaoSocialConvenio: dados?.razaoSocialConvenio ?? 'Novo convênio',
      nomeFantasiaConvenio: dados?.nomeFantasiaConvenio ?? null,
      registroAnsConvenio: dados?.registroAnsConvenio ?? '000000',
      cnpjConvenio: dados?.cnpjConvenio ?? '00000000000000',
      inscricaoMunicipalConvenio: dados?.inscricaoMunicipalConvenio ?? null,
      codigoPrestadoraConvenio: dados?.codigoPrestadoraConvenio ?? null,
      emailConvenio: dados?.emailConvenio ?? null,
      telefoneConvenio: dados?.telefoneConvenio ?? null,
      dataCadastroConvenio: '2026-10-15',
      statusConvenio: !url.endsWith('/reativar') && request.method !== 'DELETE',
    };
    return of(new HttpResponse({ status: 200, body: convenio }));
  }

  if (request.method === 'GET' && url === '/api/pacientes') {
    return of(new HttpResponse({ status: 200, body: PACIENTES }));
  }

  if (request.method === 'POST' && url === '/api/pacientes') {
    const dados = request.body as PacienteRequest;
    return of(new HttpResponse({ status: 201, body: { idPaciente: 99, ...dados } satisfies PacienteResponse }));
  }

  return next(request);
};

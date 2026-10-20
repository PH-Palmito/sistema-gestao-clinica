import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { of, throwError } from 'rxjs';
import { previewProntuario } from '../../paginas/prontuario/prontuario-preview';
import {
  ClinicaResponse,
  ConvenioRequest,
  ConvenioResponse,
  PacienteRequest,
  PacienteResponse,
  SetorRequest,
  SetorResponse,
} from './modelos';

const CLINICAS: ClinicaResponse[] = [
  {
    idClinica: 1,
    razaoSocial: 'Clínica Escola UCSAL',
    nomeFantasia: 'Clínica Escola UCSAL',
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
    motivoInativacao: null,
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
  {
    idPaciente: 1,
    nomePaciente: 'Ana Clara Santos',
    cpfPaciente: '12345678901',
    dataNascimentoPaciente: '1994-05-18',
    telefonePaciente: '71999990001',
    emailPaciente: 'ana@example.com',
    dataCadastroPaciente: '2026-10-19',
    statusPaciente: true,
  },
  {
    idPaciente: 2,
    nomePaciente: 'Bruno Oliveira',
    cpfPaciente: '98765432100',
    dataNascimentoPaciente: null,
    telefonePaciente: null,
    emailPaciente: null,
    dataCadastroPaciente: '2026-10-18',
    statusPaciente: true,
  },
  {
    idPaciente: 3,
    nomePaciente: 'Carla Souza',
    cpfPaciente: '45678912300',
    dataNascimentoPaciente: null,
    telefonePaciente: null,
    emailPaciente: null,
    dataCadastroPaciente: '2026-10-17',
    statusPaciente: false,
  },
];

/**
 * Dados apenas de demonstração para as rotas /preview durante `ng serve`.
 * Em build de produção, todas as requisições seguem normalmente para o back-end.
 */
export const previewInterceptor: HttpInterceptorFn = (request, next) => {
  const emPreview = window.location.pathname.startsWith('/preview/');
  if (!isDevMode() || !emPreview) return next(request);

  const url = request.url.split('?')[0];
  const prontuario = previewProntuario(request, PACIENTES, CONVENIOS);
  if (prontuario) return prontuario;
  if (request.method === 'GET' && url === '/api/admin/clinicas') {
    return of(
      new HttpResponse({ status: 200, body: CLINICAS.filter((clinica) => clinica.statusClinica) }),
    );
  }

  if (request.method === 'GET' && url === '/api/admin/setores') {
    const ativo = request.params.get('ativo');
    const setores =
      ativo === null
        ? SETORES
        : SETORES.filter((setor) => setor.statusSetor === (ativo === 'true'));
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
    const convenios =
      ativo === null
        ? CONVENIOS
        : CONVENIOS.filter((convenio) => convenio.statusConvenio === (ativo === 'true'));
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
    const ativo = request.params.get('ativo');
    return of(
      new HttpResponse({
        status: 200,
        body: PACIENTES.filter((p) => ativo === null || p.statusPaciente === (ativo === 'true')),
      }),
    );
  }

  if (request.method === 'POST' && url === '/api/pacientes') {
    const dados = request.body as PacienteRequest;
    if (PACIENTES.some((p) => p.cpfPaciente === dados.cpfPaciente))
      return throwError(
        () => new HttpErrorResponse({ status: 400, error: { mensagem: 'CPF JÁ CADASTRADO' } }),
      );
    const paciente: PacienteResponse = {
      ...dados,
      idPaciente: Math.max(0, ...PACIENTES.map((p) => p.idPaciente)) + 1,
      dataCadastroPaciente: new Date().toLocaleDateString('en-CA'),
      statusPaciente: true,
    };
    PACIENTES.push(paciente);
    return of(new HttpResponse({ status: 201, body: { ...paciente } }));
  }

  if (/^\/api\/pacientes\/\d+(\/reativar)?$/.test(url)) {
    const paciente = PACIENTES.find((p) => p.idPaciente === Number(url.split('/')[3]));
    if (!paciente)
      return throwError(
        () =>
          new HttpErrorResponse({ status: 404, error: { mensagem: 'PACIENTE NÃO ENCONTRADO' } }),
      );
    if (request.method === 'PUT') {
      const dados = request.body as PacienteRequest;
      if (
        PACIENTES.some(
          (p) => p.idPaciente !== paciente.idPaciente && p.cpfPaciente === dados.cpfPaciente,
        )
      )
        return throwError(
          () => new HttpErrorResponse({ status: 400, error: { mensagem: 'CPF JÁ CADASTRADO' } }),
        );
      Object.assign(paciente, dados);
    } else if (request.method === 'DELETE') paciente.statusPaciente = false;
    else if (request.method === 'PATCH' && url.endsWith('/reativar'))
      paciente.statusPaciente = true;
    return of(new HttpResponse({ status: 200, body: { ...paciente } }));
  }

  return next(request);
};

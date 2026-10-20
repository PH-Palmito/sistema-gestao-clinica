import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { PacienteResponse, ConvenioResponse, AtendimentoResponse } from '../../core/api/modelos';
import { ProntuarioResponse } from './prontuario-api';

const prontuarios = new Map<number, ProntuarioResponse>();

/** Chamado somente pelo interceptor de preview em desenvolvimento, com dados fictícios. */
export function previewProntuario(
  request: HttpRequest<unknown>,
  pacientes: PacienteResponse[],
  convenios: ConvenioResponse[],
) {
  const url = request.url.split('?')[0];
  const falha = (status: number, mensagem: string) =>
    throwError(() => new HttpErrorResponse({ status, error: { mensagem } }));
  if (url === '/api/prontuarios/convenios' && request.method === 'GET') {
    return of(
      new HttpResponse({
        status: 200,
        body: convenios
          .filter((c) => c.statusConvenio)
          .map((c) => ({ idConvenio: c.idConvenio, razaoSocialConvenio: c.razaoSocialConvenio })),
      }),
    );
  }
  const match = /^\/api\/pacientes\/(\d+)\/prontuario(?:\/(.*))?$/.exec(url);
  if (!match) return null;
  const paciente = pacientes.find((p) => p.idPaciente === Number(match[1]));
  if (!paciente) return falha(404, 'PRONTUÁRIO NÃO ENCONTRADO PARA ESTE PACIENTE');
  let p = prontuarios.get(paciente.idPaciente);
  if (!p) {
    p = {
      idProntuario: paciente.idPaciente + 100,
      paciente,
      dataCadastroProntuario: paciente.dataCadastroPaciente || '2026-10-19',
      statusProntuario: true,
      motivoInativacaoProntuario: null,
      dataInativacaoProntuario: null,
      idConvenio: null,
      nomeConvenio: null,
      convenioAtivo: null,
    };
    prontuarios.set(paciente.idPaciente, p);
  }
  const caminho = match[2] || '';
  const atendimento: AtendimentoResponse = {
    idAtendimento: 9001,
    idAgendamento: 3001,
    nomePaciente: paciente.nomePaciente,
    nomeColaborador: 'Profissional de demonstração',
    inicioAtendimento: '2026-10-19T09:00:00',
    horarioEncerramentoAtendimento: '09:30:00',
    sintomasAtendimento: 'Registro fictício para demonstração do histórico.',
    diagnosticoColaboradorAtendimento: 'Conteúdo de demonstração, sem dados reais.',
    statusAtendimento: false,
  };
  if (request.method === 'GET' && caminho === 'atendimentos') {
    const page = Number(request.params.get('page') || 0);
    return of(
      new HttpResponse({
        status: 200,
        body: {
          content: paciente.idPaciente === 1 && page === 0 ? [atendimento] : [],
          page: {
            number: page,
            size: 10,
            totalElements: paciente.idPaciente === 1 ? 1 : 0,
            totalPages: paciente.idPaciente === 1 ? 1 : 0,
          },
        },
      }),
    );
  }
  if (request.method === 'GET' && caminho === 'atendimentos/9001' && paciente.idPaciente === 1) {
    return of(
      new HttpResponse({
        status: 200,
        body: { atendimento, classificacao: null, tratamento: null },
      }),
    );
  }
  if (request.method === 'PUT' && caminho === 'convenio') {
    const id = (request.body as { idConvenio: number | null }).idConvenio;
    const c = id === null ? null : convenios.find((c) => c.idConvenio === id && c.statusConvenio);
    if (id !== null && !c) return falha(400, 'SELECIONE UM CONVÊNIO ATIVO');
    p.idConvenio = c?.idConvenio ?? null;
    p.nomeConvenio = c?.razaoSocialConvenio ?? null;
    p.convenioAtivo = c?.statusConvenio ?? null;
  } else if (request.method === 'PATCH' && caminho === 'inativar') {
    const motivo = (request.body as { motivo: string }).motivo.trim();
    if (!motivo || motivo.length > 500) return falha(400, 'INFORME O MOTIVO DA INATIVAÇÃO');
    p.statusProntuario = false;
    p.motivoInativacaoProntuario = motivo;
    p.dataInativacaoProntuario = '2026-10-19T10:30:00';
  } else if (request.method === 'PATCH' && caminho === 'reativar') {
    p.statusProntuario = true;
    p.motivoInativacaoProntuario = null;
    p.dataInativacaoProntuario = null;
  } else if (!(request.method === 'GET' && caminho === ''))
    return falha(404, 'REGISTRO NÃO ENCONTRADO');
  return of(new HttpResponse({ status: 200, body: { ...p } }));
}

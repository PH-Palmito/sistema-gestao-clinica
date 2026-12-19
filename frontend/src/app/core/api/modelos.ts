// Tipos espelhando os DTOs do back-end (pacotes */dtos no repositório BACK).
// Datas LocalDate chegam como "yyyy-MM-dd" e LocalDateTime como ISO sem fuso.

export type PerfilNome = 'ADMINISTRADOR' | 'COLABORADOR' | 'ATENDENTE';

// ---------- Auth ----------
export type LoginRequest = { cpf: string; senha: string };
export type LoginResponse = { token: string };

// ---------- Clínica (/api/admin/clinicas) ----------
export type ClinicaRequest = {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string; // 14 dígitos, sem máscara
  ruaClinica: string;
  bairroClinica: string;
  cidadeClinica: string;
  estadoClinica: string; // sigla UF
  paisClinica: string;
  cepClinica: string; // 8 dígitos, sem máscara
  emailClinica: string | null;
  telefoneClinica: string | null;
  nomeResponsavelLegalClinica: string;
  atividadePrincipalClinica: string | null;
  missaoClinica: string | null;
  numeroAlvaraFuncionamentoClinica: string | null;
  numeroAlvaraSanitario: string | null;
  registroCrmClinica: string | null;
  diretorTecnicoClinica: string | null;
  crmDiretorTecnicoClinica: string | null;
};

export type ClinicaResponse = ClinicaRequest & {
  idClinica: number;
  dataCadastroClinica: string;
  statusClinica: boolean;
  motivoInativacao: string | null;
};

// ---------- Usuário (/api/admin/usuarios) ----------
export type UsuarioResponse = {
  idUsuario: number;
  nomeUsuario: string;
  cpfUsuario: string;
  emailUsuario: string | null;
  telefoneUsuario: string | null;
  funcaoUsuario: string | null;
  dataCadastroUsuario: string;
  statusUsuario: boolean;
  idClinica: number | null;
  razaoSocialClinica: string | null;
  idSetor: number | null;
  nomeSetor: string | null;
  perfis: PerfilNome[];
  colaborador: ColaboradorDados | null; // preenchido só para quem tem perfil COLABORADOR
};

/** Dados profissionais do colaborador (médico, enfermeiro...). */
export type ColaboradorDados = {
  numeroConselho: string | null;
  especialidade: string | null;
  tipoConselho: string | null; // ex.: CRM, COREN
  cargaHorariaSemanal: number | null; // 1 a 168
};

// POST /api/admin/usuarios. Se perfis contém COLABORADOR, "colaborador" é obrigatório.
export type UsuarioRequest = {
  nomeUsuario: string;
  cpfUsuario: string; // 11 dígitos
  emailUsuario: string;
  telefoneUsuario: string | null;
  funcaoUsuario: string | null;
  senha: string; // mínimo 8
  perfis: PerfilNome[];
  idClinica: number;
  idSetor: number | null;
  colaborador: ColaboradorDados | null;
};

// PUT /api/admin/usuarios/{id}: sem CPF e senha. O perfil COLABORADOR não pode entrar nem sair.
export type UsuarioAtualizacaoRequest = Omit<UsuarioRequest, 'cpfUsuario' | 'senha'>;

export type UsuarioFiltro = {
  ativo?: boolean;
  perfil?: PerfilNome;
  idClinica?: number;
  idSetor?: number;
  busca?: string;
};

// PATCH /api/usuarios/me/senha (o próprio usuário) e PATCH /api/admin/usuarios/{id}/senha (admin)
export type AlterarSenhaRequest = { senhaAtual: string; novaSenha: string };
export type RedefinirSenhaRequest = { novaSenha: string };

// ---------- Escala de trabalho (/api/admin/colaboradores/{id}/escala e /api/usuarios/me/escala) ----------
export type DiaSemana = 'SEGUNDA' | 'TERCA' | 'QUARTA' | 'QUINTA' | 'SEXTA' | 'SABADO' | 'DOMINGO';
export type TurnoEscala = 'MANHA' | 'TARDE' | 'NOITE';

export type EscalaTrabalhoRequest = {
  diaSemana: DiaSemana;
  horarioInicio: string; // "08:00"
  horarioFim: string; // "12:00"; "00:00" = meia-noite
};

export type EscalaTrabalhoResponse = {
  idEscalaTrabalho: number;
  diaSemana: DiaSemana;
  horarioInicio: string; // "08:00:00"
  horarioFim: string;
  turno: TurnoEscala;
  duracaoMinutos: number;
};

export type EscalaColaboradorResponse = {
  idColaborador: number;
  nomeColaborador: string;
  tipoConselho: string | null;
  especialidade: string | null;
  cargaHorariaSemanal: number | null;
  minutosEscaladosSemana: number;
  horasEscaladasSemana: number;
  horarios: EscalaTrabalhoResponse[];
};

// ---------- Setor (/api/admin/setores) ----------
export type SetorRequest = {
  nomeSetor: string;
  emailSetor: string | null;
  telefoneSetor: string | null;
  idClinica: number;
  idUsuarioResponsavel: number | null;
};

export type SetorResponse = {
  idSetor: number;
  nomeSetor: string;
  emailSetor: string | null;
  telefoneSetor: string | null;
  dataCadastroSetor: string;
  statusSetor: boolean;
  idClinica: number;
  razaoSocialClinica: string;
  idUsuarioResponsavel: number | null;
  nomeUsuarioResponsavel: string | null;
};

// ---------- Convênio (/api/admin/convenios) ----------
export type ConvenioRequest = {
  razaoSocialConvenio: string;
  nomeFantasiaConvenio: string | null;
  registroAnsConvenio: string; // 6 dígitos
  cnpjConvenio: string;
  inscricaoMunicipalConvenio: string | null;
  codigoPrestadoraConvenio: string | null;
  emailConvenio: string | null;
  telefoneConvenio: string | null;
};

export type ConvenioResponse = ConvenioRequest & {
  idConvenio: number;
  dataCadastroConvenio: string;
  statusConvenio: boolean;
};

// ---------- Paciente (/api/pacientes) ----------
export type PacienteRequest = {
  nomePaciente: string;
  cpfPaciente: string;
  dataNascimentoPaciente: string | null;
  telefonePaciente: string | null;
  emailPaciente: string | null;
};

export type PacienteResponse = PacienteRequest & {
  idPaciente: number;
  dataCadastroPaciente: string | null;
  statusPaciente: boolean;
};

// ---------- Log administrativo (/api/admin/logs) ----------
export type AcaoAdministrativa = 'CRIACAO' | 'ATUALIZACAO' | 'INATIVACAO' | 'REATIVACAO';

export type LogAdministrativoResponse = {
  idLog: number;
  dataHoraLog: string;
  acaoLog: AcaoAdministrativa;
  entidadeLog: string;
  idEntidadeLog: number;
  descricaoLog: string;
  idUsuarioExecutante: number;
  nomeUsuarioExecutante: string;
  cpfUsuarioExecutante: string;
};

export type LogFiltro = {
  inicio?: string; // yyyy-MM-dd
  fim?: string;
  acao?: AcaoAdministrativa;
  entidade?: string;
  idEntidade?: number;
  cpfUsuario?: string;
  page?: number;
  size?: number;
};

export type RelatorioLogsResumo = {
  inicio: string;
  fim: string;
  totalAcoes: number;
  porAcao: Record<string, number>;
  porEntidade: Record<string, number>;
  porUsuario: Record<string, number>;
};

// ---------- Agenda (/api/agendamentos) ----------
// GET /api/agendamentos/profissionais (só ADMINISTRADOR e ATENDENTE)
export type ProfissionalResponse = {
  idUsuario: number;
  nomeUsuario: string;
  especialidade: string | null;
  tipoConselho: string | null;
};

// GET /api/agendamentos/profissionais/{id}/disponibilidade?dia=AAAA-MM-DD
export type DisponibilidadeResponse = {
  idColaborador: number;
  nomeColaborador: string;
  dia: string;
  diaSemana: DiaSemana;
  possuiEscala: boolean; // false = sem escala cadastrada: qualquer horário é aceito
  atendeNoDia: boolean;
  horarios: EscalaTrabalhoResponse[];
  horariosOcupados: string[]; // "09:00:00"
};

// ---------- Medicamentos (/api/medicamentos) ----------
export type MedicamentoRequest = {
  nomeMedicamento: string;
  estoqueMedicamento: number;
  dosagemMedicamento: string;
  validadeMedicamento: string;
  fabricanteMedicamento: string;
};
export type MedicamentoResponse = MedicamentoRequest & {
  idMedicamento: number;
  cadastroMedicamento: string;
  statusMedicamento: boolean;
};
export type AgendamentoRequest = {
  idPaciente: number;
  idColaborador: number;
  diaAgendamento: string;
  horarioAgendamento: string;
};

export type AgendamentoResponse = AgendamentoRequest & {
  idAgendamento: number;
  status: string;
  nomePaciente: string;
  nomeColaborador: string;
};

export type AtendimentoResponse = {
  idAtendimento: number;
  idAgendamento: number;
  nomePaciente: string;
  nomeColaborador: string;
  inicioAtendimento: string;
  horarioEncerramentoAtendimento: string | null;
  sintomasAtendimento: string;
  diagnosticoColaboradorAtendimento: string;
  statusAtendimento: boolean;
};

// ---------- Orientações de enfermagem (/api/enfermagem/orientacoes) ----------
export type TipoOrientacao =
  | 'MEDICACAO'
  | 'CURATIVO'
  | 'ALIMENTACAO'
  | 'HIGIENE'
  | 'REPOUSO_E_ATIVIDADE'
  | 'SINAIS_DE_ALERTA'
  | 'RETORNO'
  | 'OUTRA';

export type OrientacaoRequest = {
  idPaciente: number;
  idAtendimento: number | null;
  tipoOrientacao: TipoOrientacao;
  descricaoOrientacao: string; // até 2000 caracteres
};

export type OrientacaoAtualizacaoRequest = Pick<OrientacaoRequest, 'tipoOrientacao' | 'descricaoOrientacao'>;

export type OrientacaoResponse = {
  idOrientacaoEnfermagem: number;
  tipoOrientacao: TipoOrientacao;
  descricaoOrientacao: string;
  dataHoraOrientacao: string;
  dataAtualizacaoOrientacao: string | null;
  statusOrientacao: boolean;
  idPaciente: number;
  nomePaciente: string;
  idProntuario: number;
  idAtendimento: number | null;
  idColaborador: number;
  nomeColaborador: string;
  numeroConselhoColaborador: string | null;
};

// Formato do PagedModel do Spring (resposta paginada).
export type Pagina<T> = {
  content: T[];
  page: { size: number; number: number; totalElements: number; totalPages: number };
};
export type SolicitacaoMedicacaoRequest = { idMedicamento: number; idAtendimento?: number; quantidadeMedicamento: number; justificativaMedicamento: string };
export type SolicitacaoMedicacaoResponse = SolicitacaoMedicacaoRequest & { idSolicitacaoMedicacao: number; nomeMedicamento: string; dataCadastro: string; status: string; colaboradorExecutor?: string | null };

package clinica.sistemaGestao.agendamento.service;

import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.agendamento.dtos.*;
import clinica.sistemaGestao.agendamento.repository.*;
import clinica.sistemaGestao.domain.entity.*;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.paciente.service.PacienteService;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.usuario.dto.EscalaTrabalhoResponse;
import clinica.sistemaGestao.usuario.service.EscalaTrabalhoService;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AgendamentoService {
    private final AgendamentoRepository agendamentos;
    private final StatusAgendamentoRepository status;
    private final PacienteService pacientes;
    private final UsuarioRepository usuarioRepository;
    private final UsuarioAutenticadoService usuarioAutenticado;
    private final EscalaTrabalhoService escalaTrabalho;

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public AgendamentoResponse criar(AgendamentoRequest dto) {
        if (LocalDateTime.of(dto.diaAgendamento(), dto.horarioAgendamento()).isBefore(LocalDateTime.now()))
            throw new IllegalArgumentException("ESCOLHA UMA DATA E HORÁRIO FUTUROS");
        Usuario usuario = usuarioRepository.findById(dto.idColaborador()).orElseThrow(() -> new RecursoNaoEncontradoException("COLABORADOR NÃO ENCONTRADO"));
        if (agendamentos.existsByColaborador_IdUsuarioAndDiaAgendamentoAndHorarioAgendamentoAndStatusAgendamento_NomeStatusNotIgnoreCase(dto.idColaborador(), dto.diaAgendamento(), dto.horarioAgendamento(), "CANCELADO"))
            throw new IllegalArgumentException("COLABORADOR JÁ POSSUI AGENDAMENTO NESSE HORÁRIO");
        if (!(usuario instanceof Colaborador colaborador)) throw new IllegalArgumentException("SELECIONE UM COLABORADOR DE SAÚDE");
        if (!Boolean.TRUE.equals(colaborador.getStatusUsuario())) throw new IllegalArgumentException("COLABORADOR INATIVO");
        if (!escalaTrabalho.atendeNoHorario(colaborador.getIdUsuario(), dto.diaAgendamento(), dto.horarioAgendamento()))
            throw new IllegalArgumentException("COLABORADOR NÃO ATENDE NESSE DIA E HORÁRIO DE ACORDO COM A ESCALA");
        Agendamento a = new Agendamento();
        a.setPaciente(pacientes.obterAtivo(dto.idPaciente()));
        a.setColaborador(colaborador);
        a.setDiaAgendamento(dto.diaAgendamento());
        a.setHorarioAgendamento(dto.horarioAgendamento());
        a.setDataCadastroAgendamento(LocalDate.now());
        a.setStatusAgendamento(status("AGENDADO"));
        return AgendamentoResponse.from(agendamentos.save(a));
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<AgendamentoResponse> listar(LocalDate dia) {
        List<Agendamento> lista = dia == null ? agendamentos.findAll() : agendamentos.findByDiaAgendamentoOrderByHorarioAgendamento(dia);
        Usuario logado = usuarioAutenticado.obterUsuario();
        boolean administradorOuAtendente = logado.getPerfis().stream().anyMatch(p -> "ADMINISTRADOR".equals(p.getNomePerfil()) || "ATENDENTE".equals(p.getNomePerfil()));
        return lista.stream().filter(a -> administradorOuAtendente || a.getColaborador().getIdUsuario().equals(logado.getIdUsuario()))
            .sorted(java.util.Comparator.comparing(Agendamento::getDiaAgendamento).thenComparing(Agendamento::getHorarioAgendamento))
            .map(AgendamentoResponse::from).toList();
    }

    public record ProfissionalResponse(Long idUsuario, String nomeUsuario, String especialidade, String tipoConselho) {}

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    public List<ProfissionalResponse> profissionais() {
        return usuarioRepository.findAll().stream().filter(u -> u instanceof Colaborador && Boolean.TRUE.equals(u.getStatusUsuario()))
            .map(u -> (Colaborador) u)
            .map(c -> new ProfissionalResponse(c.getIdUsuario(), c.getNomeUsuario(), c.getEspecialidade(), c.getTipoConselho())).toList();
    }

    // horários de atendimento do colaborador no dia e horários já reservados (exceto cancelados)
    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public DisponibilidadeResponse disponibilidade(Long idColaborador, LocalDate dia) {
        Usuario usuario = usuarioRepository.findById(idColaborador).orElseThrow(() -> new RecursoNaoEncontradoException("COLABORADOR NÃO ENCONTRADO"));
        if (!(usuario instanceof Colaborador colaborador)) throw new IllegalArgumentException("SELECIONE UM COLABORADOR DE SAÚDE");
        List<EscalaTrabalhoResponse> horarios = escalaTrabalho.horariosDoDia(idColaborador, dia).stream().map(EscalaTrabalhoResponse::from).toList();
        List<java.time.LocalTime> ocupados = agendamentos.findByDiaAgendamentoOrderByHorarioAgendamento(dia).stream()
            .filter(a -> a.getColaborador().getIdUsuario().equals(idColaborador))
            .filter(a -> !"CANCELADO".equalsIgnoreCase(a.getStatusAgendamento().getNomeStatus()))
            .map(Agendamento::getHorarioAgendamento).toList();
        boolean possuiEscala = escalaTrabalho.possuiEscala(idColaborador);
        return new DisponibilidadeResponse(colaborador.getIdUsuario(), colaborador.getNomeUsuario(), dia, DiaSemana.de(dia),
            possuiEscala, !possuiEscala || !horarios.isEmpty(), horarios, ocupados);
    }

    public Agendamento obterParaAtualizar(Long id) {
        return agendamentos.buscarParaAtualizar(id).orElseThrow(() -> new RecursoNaoEncontradoException("AGENDAMENTO NÃO ENCONTRADO"));
    }

    public Agendamento obter(Long id) { return agendamentos.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("AGENDAMENTO NÃO ENCONTRADO")); }
    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public AgendamentoResponse cancelar(Long id) {
        Agendamento a = obterParaAtualizar(id);
        if (!"AGENDADO".equalsIgnoreCase(a.getStatusAgendamento().getNomeStatus())) throw new IllegalArgumentException("APENAS AGENDAMENTOS PENDENTES PODEM SER CANCELADOS");
        a.setStatusAgendamento(status("CANCELADO"));
        return AgendamentoResponse.from(agendamentos.save(a));
    }
    @Transactional public void finalizar(Agendamento a) { a.setStatusAgendamento(status("FINALIZADO")); agendamentos.save(a); }
    @Transactional public void marcarEmAtendimento(Agendamento a) { a.setStatusAgendamento(status("EM_ATENDIMENTO")); agendamentos.save(a); }
    private StatusAgendamento status(String nome) { return status.findByNomeStatusIgnoreCase(nome).orElseGet(() -> { StatusAgendamento s = new StatusAgendamento(); s.setNomeStatus(nome); return status.save(s); }); }
}

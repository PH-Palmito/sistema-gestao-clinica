package clinica.sistemaGestao.atendimento.service;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.agendamento.service.AgendamentoService;
import clinica.sistemaGestao.atendimento.dtos.*;
import clinica.sistemaGestao.atendimento.repository.AtendimentoRepository;
import clinica.sistemaGestao.domain.entity.*;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.prontuario.repository.ProntuarioRepository;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import org.springframework.security.access.AccessDeniedException;

@Service
@RequiredArgsConstructor
public class AtendimentoService {
    private final AtendimentoRepository atendimentos;
    private final AgendamentoService agendamentos;
    private final ProntuarioRepository prontuarios;
    private final UsuarioAutenticadoService usuarioAutenticado;

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR})
    @Transactional
    public AtendimentoResponse iniciar(AtendimentoRequest dto) {
        Agendamento agendamento = agendamentos.obterParaAtualizar(dto.idAgendamento());
        Usuario logado = usuarioAutenticado.obterUsuario();
        if (!(logado instanceof Colaborador colaborador)) throw new IllegalArgumentException("APENAS COLABORADORES PODEM REALIZAR ATENDIMENTOS");
        if (!agendamento.getColaborador().getIdUsuario().equals(colaborador.getIdUsuario())) throw new IllegalArgumentException("AGENDAMENTO NÃO PERTENCE AO COLABORADOR LOGADO");
        if (!"AGENDADO".equalsIgnoreCase(agendamento.getStatusAgendamento().getNomeStatus())) throw new IllegalArgumentException("AGENDAMENTO NÃO ESTÁ DISPONÍVEL PARA ATENDIMENTO");
        if (atendimentos.existsByAgendamento_IdAgendamento(dto.idAgendamento())) throw new IllegalArgumentException("AGENDAMENTO JÁ POSSUI ATENDIMENTO");
        Prontuario prontuario = prontuarios.buscarPorPacienteParaAtualizar(agendamento.getPaciente().getIdPaciente()).orElseThrow(() -> new RecursoNaoEncontradoException("PRONTUÁRIO NÃO ENCONTRADO"));
        if (!Boolean.TRUE.equals(prontuario.getStatusProntuario())) throw new IllegalArgumentException("PRONTUÁRIO INATIVO");
        Atendimento atendimento = new Atendimento();
        atendimento.setAgendamento(agendamento); atendimento.setPaciente(agendamento.getPaciente()); atendimento.setColaborador(colaborador);
        atendimento.setProntuario(prontuario); atendimento.setInicioAtendimento(LocalDateTime.now()); atendimento.setDataCadastroAtendimento(java.time.LocalDate.now());
        atendimento.setSintomasAtendimento(dto.sintomasAtendimento().trim()); atendimento.setDiagnosticoColaboradorAtendimento(dto.diagnosticoColaboradorAtendimento().trim()); atendimento.setStatusAtendimento(true);
        Atendimento salvo = atendimentos.save(atendimento);
        agendamentos.marcarEmAtendimento(agendamento);
        return AtendimentoResponse.from(salvo);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR})
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<AtendimentoResponse> listar() {
        Usuario logado = usuarioAutenticado.obterUsuario();
        List<Atendimento> lista = logado instanceof Colaborador
            ? atendimentos.findByColaborador_IdUsuarioOrderByInicioAtendimentoDesc(logado.getIdUsuario())
            : atendimentos.findAll();
        return lista.stream().map(AtendimentoResponse::from).toList();
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR})
    @Transactional
    public AtendimentoResponse finalizar(Long id) {
        Atendimento a = atendimentos.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("ATENDIMENTO NÃO ENCONTRADO"));
        Usuario logado = usuarioAutenticado.obterUsuario();
        if (!a.getColaborador().getIdUsuario().equals(logado.getIdUsuario())) throw new AccessDeniedException("ATENDIMENTO NÃO PERTENCE AO COLABORADOR LOGADO");
        if (!Boolean.TRUE.equals(a.getStatusAtendimento())) throw new IllegalArgumentException("ATENDIMENTO JÁ ESTÁ FINALIZADO");
        a.setHorarioEncerramentoAtendimento(LocalTime.now()); a.setStatusAtendimento(false); agendamentos.finalizar(a.getAgendamento());
        return AtendimentoResponse.from(atendimentos.save(a));
    }
}

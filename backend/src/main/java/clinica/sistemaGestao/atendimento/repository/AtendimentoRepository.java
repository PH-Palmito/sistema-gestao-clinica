package clinica.sistemaGestao.atendimento.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.Atendimento;

public interface AtendimentoRepository extends JpaRepository<Atendimento, Long> {
    boolean existsByAgendamento_IdAgendamento(Long idAgendamento);
    List<Atendimento> findByColaborador_IdUsuarioOrderByInicioAtendimentoDesc(Long idColaborador);
    boolean existsByProntuario_IdProntuarioAndStatusAtendimentoTrue(Long idProntuario);
    org.springframework.data.domain.Page<Atendimento> findByProntuario_IdProntuario(Long idProntuario, org.springframework.data.domain.Pageable pageable);
    org.springframework.data.domain.Page<Atendimento> findByProntuario_IdProntuarioAndColaborador_IdUsuario(Long idProntuario, Long idColaborador, org.springframework.data.domain.Pageable pageable);
    java.util.Optional<Atendimento> findByIdAtendimentoAndProntuario_IdProntuario(Long idAtendimento, Long idProntuario);
}

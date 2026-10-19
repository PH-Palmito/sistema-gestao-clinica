package clinica.sistemaGestao.atendimento.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.Atendimento;

public interface AtendimentoRepository extends JpaRepository<Atendimento, Long> {
    boolean existsByAgendamento_IdAgendamento(Long idAgendamento);
    List<Atendimento> findByColaborador_IdUsuarioOrderByInicioAtendimentoDesc(Long idColaborador);
}

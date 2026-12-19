package clinica.sistemaGestao.agendamento.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.StatusAgendamento;

public interface StatusAgendamentoRepository extends JpaRepository<StatusAgendamento, Long> {
    Optional<StatusAgendamento> findByNomeStatusIgnoreCase(String nomeStatus);
}

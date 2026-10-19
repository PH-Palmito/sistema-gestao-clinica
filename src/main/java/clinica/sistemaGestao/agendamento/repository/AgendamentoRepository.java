package clinica.sistemaGestao.agendamento.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import clinica.sistemaGestao.domain.entity.Agendamento;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {
    List<Agendamento> findByDiaAgendamentoOrderByHorarioAgendamento(LocalDate diaAgendamento);
    boolean existsByColaborador_IdUsuarioAndDiaAgendamentoAndHorarioAgendamento(Long idColaborador, LocalDate dia, java.time.LocalTime horario);
    boolean existsByColaborador_IdUsuarioAndDiaAgendamentoAndHorarioAgendamentoAndStatusAgendamento_NomeStatusNotIgnoreCase(Long idColaborador, LocalDate dia, java.time.LocalTime horario, String status);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Agendamento a where a.idAgendamento = :id")
    Optional<Agendamento> buscarParaAtualizar(Long id);
}

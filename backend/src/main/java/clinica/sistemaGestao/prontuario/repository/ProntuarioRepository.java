package clinica.sistemaGestao.prontuario.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.Prontuario;

public interface ProntuarioRepository extends JpaRepository<Prontuario, Long> {
    Optional<Prontuario> findByPaciente_IdPaciente(Long idPaciente);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select p from Prontuario p where p.paciente.idPaciente = :idPaciente")
    Optional<Prontuario> buscarPorPacienteParaAtualizar(Long idPaciente);
}

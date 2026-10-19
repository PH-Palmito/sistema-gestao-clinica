package clinica.sistemaGestao.prontuario.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.Prontuario;

public interface ProntuarioRepository extends JpaRepository<Prontuario, Long> {
    Optional<Prontuario> findByPaciente_IdPaciente(Long idPaciente);
}

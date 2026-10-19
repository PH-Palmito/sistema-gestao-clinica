package clinica.sistemaGestao.paciente.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.Paciente;

public interface PacienteRepository extends JpaRepository<Paciente, Long> {
    Optional<Paciente> findByCpfPaciente(String cpfPaciente);
    boolean existsByCpfPaciente(String cpfPaciente);
}

package clinica.sistemaGestao.paciente.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import clinica.sistemaGestao.domain.entity.Paciente;

public interface PacienteRepository extends JpaRepository<Paciente, Long>, JpaSpecificationExecutor<Paciente> {
    Optional<Paciente> findByCpfPaciente(String cpfPaciente);
    boolean existsByCpfPaciente(String cpfPaciente);
    boolean existsByCpfPacienteAndIdPacienteNot(String cpfPaciente, Long idPaciente);
}

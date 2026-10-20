package clinica.sistemaGestao.medicamento.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.Medicamento;

public interface MedicamentoRepository extends JpaRepository<Medicamento, Long> {
    List<Medicamento> findByStatusMedicamento(Boolean ativo);
    boolean existsByNomeMedicamentoIgnoreCaseAndDosagemMedicamento(String nome, String dosagem);
}

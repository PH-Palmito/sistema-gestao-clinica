package clinica.sistemaGestao.medicamento.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.MovimentacaoEstoque;

public interface MovimentacaoEstoqueRepository extends JpaRepository<MovimentacaoEstoque, Long> {}

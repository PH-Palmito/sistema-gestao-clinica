package clinica.sistemaGestao.medicamento.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import clinica.sistemaGestao.domain.entity.TipoMovimentacao;

public interface TipoMovimentacaoRepository extends JpaRepository<TipoMovimentacao, Long> {
    Optional<TipoMovimentacao> findByNomeTipoMovimentacao(String nome);
}

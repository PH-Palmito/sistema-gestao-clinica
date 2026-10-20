package clinica.sistemaGestao.solicitacao.repository;
import java.util.*; import org.springframework.data.jpa.repository.JpaRepository; import clinica.sistemaGestao.domain.entity.SolicitacaoMedicacao;
public interface SolicitacaoMedicacaoRepository extends JpaRepository<SolicitacaoMedicacao, Long> { List<SolicitacaoMedicacao> findAllByOrderByDataCadastroDesc(); List<SolicitacaoMedicacao> findByAtendimento_Colaborador_IdUsuarioOrderByDataCadastroDesc(Long id); }

package clinica.sistemaGestao.solicitacao.dto;
import java.time.LocalDate;
import clinica.sistemaGestao.domain.entity.SolicitacaoMedicacao;
public record SolicitacaoMedicacaoResponse(Long idSolicitacaoMedicacao, Long idMedicamento, String nomeMedicamento, Integer quantidadeMedicamento, String justificativaMedicamento, LocalDate dataCadastro, String status, Long idAtendimento, String colaboradorExecutor) {
 public static SolicitacaoMedicacaoResponse from(SolicitacaoMedicacao s) { return new SolicitacaoMedicacaoResponse(s.getIdSolicitacaoMedicacao(), s.getMedicamento().getIdMedicamento(), s.getNomeMedicamento(), s.getQuantidadeMedicamento(), s.getJustificativaMedicamento(), s.getDataCadastro(), s.getStatusSolicitacao(), s.getAtendimento()==null?null:s.getAtendimento().getIdAtendimento(), s.getColaboradorExecutor()==null?null:s.getColaboradorExecutor().getNomeUsuario()); }
}

package clinica.sistemaGestao.solicitacao.dto;
import jakarta.validation.constraints.*;
public record SolicitacaoMedicacaoRequest(@NotNull Long idMedicamento, Long idAtendimento, @NotNull @Min(1) Integer quantidadeMedicamento, @NotBlank String justificativaMedicamento) {}

package clinica.sistemaGestao.medicamento.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MovimentacaoEstoqueRequest(@NotNull @Min(1) Integer quantidade,
        @NotBlank String tipo, String observacao) {}

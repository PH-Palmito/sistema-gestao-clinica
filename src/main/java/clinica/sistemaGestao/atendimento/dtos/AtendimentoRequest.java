package clinica.sistemaGestao.atendimento.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AtendimentoRequest(@NotNull Long idAgendamento, @NotBlank String sintomasAtendimento, @NotBlank String diagnosticoColaboradorAtendimento) {}

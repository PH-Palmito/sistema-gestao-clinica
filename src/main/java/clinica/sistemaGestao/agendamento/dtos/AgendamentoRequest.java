package clinica.sistemaGestao.agendamento.dtos;

import java.time.LocalDate;
import java.time.LocalTime;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;

public record AgendamentoRequest(
    @NotNull Long idPaciente,
    @NotNull Long idColaborador,
    @NotNull @FutureOrPresent LocalDate diaAgendamento,
    @NotNull LocalTime horarioAgendamento
) {}

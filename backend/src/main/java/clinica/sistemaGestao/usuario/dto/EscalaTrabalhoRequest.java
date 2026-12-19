package clinica.sistemaGestao.usuario.dto;

import java.time.LocalTime;

import clinica.sistemaGestao.domain.entity.DiaSemana;
import jakarta.validation.constraints.NotNull;

// horarioFim = "00:00" significa até a meia-noite
public record EscalaTrabalhoRequest(

    @NotNull
    DiaSemana diaSemana,

    @NotNull
    LocalTime horarioInicio,

    @NotNull
    LocalTime horarioFim

) {}

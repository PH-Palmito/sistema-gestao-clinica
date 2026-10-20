package clinica.sistemaGestao.agendamento.dtos;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import clinica.sistemaGestao.domain.entity.DiaSemana;
import clinica.sistemaGestao.usuario.dto.EscalaTrabalhoResponse;

// usado pela agenda: em quais horários o colaborador atende naquele dia e o que já está ocupado
public record DisponibilidadeResponse(

    Long idColaborador,
    String nomeColaborador,
    LocalDate dia,
    DiaSemana diaSemana,
    // false = colaborador ainda sem escala cadastrada; a agenda aceita qualquer horário
    boolean possuiEscala,
    boolean atendeNoDia,
    List<EscalaTrabalhoResponse> horarios,
    List<LocalTime> horariosOcupados

) {}

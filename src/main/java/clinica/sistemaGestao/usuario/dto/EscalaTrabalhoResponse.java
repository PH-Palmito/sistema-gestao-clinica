package clinica.sistemaGestao.usuario.dto;

import java.time.LocalTime;

import clinica.sistemaGestao.domain.entity.DiaSemana;
import clinica.sistemaGestao.domain.entity.EscalaTrabalho;
import clinica.sistemaGestao.domain.entity.TurnoEscala;

public record EscalaTrabalhoResponse(

    Long idEscalaTrabalho,
    DiaSemana diaSemana,
    LocalTime horarioInicio,
    LocalTime horarioFim,
    TurnoEscala turno,
    long duracaoMinutos

) {

	public static EscalaTrabalhoResponse from(EscalaTrabalho escala) {
		return new EscalaTrabalhoResponse(escala.getIdEscalaTrabalho(), escala.getDiaSemanaEscala(),
				escala.getHorarioInicioEscala(), escala.getHorarioFimEscala(), escala.getTurnoEscala(),
				escala.duracaoMinutos());
	}
}

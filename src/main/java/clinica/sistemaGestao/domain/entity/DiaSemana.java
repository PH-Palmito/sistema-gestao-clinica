package clinica.sistemaGestao.domain.entity;

import java.time.DayOfWeek;
import java.time.LocalDate;

public enum DiaSemana {
	SEGUNDA,
	TERCA,
	QUARTA,
	QUINTA,
	SEXTA,
	SABADO,
	DOMINGO;

	// a ordem do enum segue DayOfWeek (segunda = 1)
	public static DiaSemana de(LocalDate data) {
		return de(data.getDayOfWeek());
	}

	public static DiaSemana de(DayOfWeek dia) {
		return values()[dia.getValue() - 1];
	}
}

package clinica.sistemaGestao.domain.entity;

import java.time.LocalTime;

public enum TurnoEscala {
	MANHA,
	TARDE,
	NOITE;

	// o turno é definido pelo horário de início do expediente
	public static TurnoEscala de(LocalTime inicio) {
		if (inicio.isBefore(LocalTime.NOON)) {
			return MANHA;
		}
		return inicio.isBefore(LocalTime.of(18, 0)) ? TARDE : NOITE;
	}
}

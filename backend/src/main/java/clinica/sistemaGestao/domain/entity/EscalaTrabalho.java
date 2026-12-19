package clinica.sistemaGestao.domain.entity;

import java.time.Duration;
import java.time.LocalTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// Um horário de disponibilidade semanal do colaborador (ex.: SEGUNDA das 08:00 às 12:00).
// Um colaborador pode ter vários horários no mesmo dia, desde que não se sobreponham.
@Getter
@Setter
@NoArgsConstructor
@Entity
public class EscalaTrabalho {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long idEscalaTrabalho;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private DiaSemana diaSemanaEscala;

	@Column(nullable = false)
	private LocalTime horarioInicioEscala;

	// 00:00 representa o fim do dia (meia-noite)
	@Column(nullable = false)
	private LocalTime horarioFimEscala;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private TurnoEscala turnoEscala;

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_colaborador", nullable = false)
	private Colaborador colaborador;

	public long duracaoMinutos() {
		return minutosAteFim() - horarioInicioEscala.toSecondOfDay() / 60;
	}

	// fim em minutos do dia, tratando 00:00 como 24:00
	public long minutosAteFim() {
		return LocalTime.MIDNIGHT.equals(horarioFimEscala) ? Duration.ofDays(1).toMinutes()
				: horarioFimEscala.toSecondOfDay() / 60;
	}

	public boolean cobre(LocalTime horario) {
		long minuto = horario.toSecondOfDay() / 60;
		return minuto >= horarioInicioEscala.toSecondOfDay() / 60 && minuto < minutosAteFim();
	}
}

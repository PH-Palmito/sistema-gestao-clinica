package clinica.sistemaGestao.usuario.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record ColaboradorRequest(

		String numeroConselho,

		String especialidade,

		String tipoConselho,

		// opcional; horas contratadas por semana
		@Min(1) @Max(168) Integer cargaHorariaSemanal

) {
}

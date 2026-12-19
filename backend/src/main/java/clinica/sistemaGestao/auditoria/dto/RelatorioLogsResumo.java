package clinica.sistemaGestao.auditoria.dto;

import java.time.LocalDate;
import java.util.Map;

public record RelatorioLogsResumo(
		LocalDate inicio,
		LocalDate fim,
		long totalAcoes,
		Map<String, Long> porAcao,
		Map<String, Long> porEntidade,
		Map<String, Long> porUsuario
	) {}

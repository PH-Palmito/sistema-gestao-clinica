package clinica.sistemaGestao.dtos;

import java.time.LocalDateTime;

import clinica.sistemaGestao.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.entitys.LogAdministrativo;

public record LogAdministrativoResponse(
		Long idLog,
		LocalDateTime dataHoraLog,
		AcaoAdministrativa acaoLog,
		String entidadeLog,
		Long idEntidadeLog,
		String descricaoLog,
		Long idUsuarioExecutante,
		String nomeUsuarioExecutante,
		String cpfUsuarioExecutante
	) {

	public static LogAdministrativoResponse from(LogAdministrativo log) {
		return new LogAdministrativoResponse(log.getIdLog(), log.getDataHoraLog(), log.getAcaoLog(),
				log.getEntidadeLog(), log.getIdEntidadeLog(), log.getDescricaoLog(),
				log.getUsuarioExecutante().getIdUsuario(), log.getUsuarioExecutante().getNomeUsuario(),
				log.getUsuarioExecutante().getCpfUsuario());
	}
}

package clinica.sistemaGestao.logadministrativo.dtos;

import java.time.LocalDate;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;


// todos os campos são opcionais; datas inclusivas
public record LogFiltro(
		LocalDate inicio,
		LocalDate fim,
		AcaoAdministrativa acao,
		String entidade,
		Long idEntidade,
		String cpfUsuario
	) {}

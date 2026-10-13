package clinica.sistemaGestao.logadministrativo.controller;

import java.time.LocalDate;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PagedModel;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.logadministrativo.dtos.LogAdministrativoResponse;
import clinica.sistemaGestao.logadministrativo.dtos.LogFiltro;
import clinica.sistemaGestao.logadministrativo.dtos.RelatorioLogsResumo;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;

@RestController
@RequestMapping("/api/admin/logs")
@RequiredArgsConstructor
public class LogAdministrativoController {

	private final LogAdministrativoService logService;

	// ex.: /api/admin/logs?inicio=2026-10-01&fim=2026-10-13&entidade=SETOR&acao=CRIACAO&page=0&size=20
	@GetMapping
	public PagedModel<LogAdministrativoResponse> buscar(
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
			@RequestParam(required = false) AcaoAdministrativa acao,
			@RequestParam(required = false) String entidade,
			@RequestParam(required = false) Long idEntidade,
			@RequestParam(required = false) String cpfUsuario,
			@PageableDefault(size = 20, sort = "dataHoraLog", direction = Sort.Direction.DESC) Pageable pageable) {

		return new PagedModel<>(
				logService.buscar(new LogFiltro(inicio, fim, acao, entidade, idEntidade, cpfUsuario), pageable));
	}

	// sem datas: últimos 30 dias
	@GetMapping("/resumo")
	public RelatorioLogsResumo resumo(
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {

		return logService.resumir(inicio, fim);
	}
}

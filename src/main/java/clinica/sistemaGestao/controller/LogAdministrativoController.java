package clinica.sistemaGestao.controller;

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

import clinica.sistemaGestao.dtos.LogAdministrativoResponse;
import clinica.sistemaGestao.dtos.LogFiltro;
import clinica.sistemaGestao.dtos.RelatorioLogsResumo;
import clinica.sistemaGestao.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.service.LogAdministrativoService;
import lombok.RequiredArgsConstructor;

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

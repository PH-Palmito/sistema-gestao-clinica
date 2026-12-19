package clinica.sistemaGestao.clinica.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import clinica.sistemaGestao.clinica.dto.ClinicaRequest;
import clinica.sistemaGestao.clinica.dto.ClinicaResponse;
import clinica.sistemaGestao.clinica.dto.InativarClinicaRequest;
import clinica.sistemaGestao.clinica.service.ClinicaService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/clinicas")
@RequiredArgsConstructor
public class ClinicaController {

	private final ClinicaService clinicaService;

	// CADASTRAR CLÍNICA
	@PostMapping
	public ResponseEntity<ClinicaResponse> criar(
			@RequestBody @Valid ClinicaRequest dto) {

		ClinicaResponse clinica = clinicaService.criar(dto);

		return ResponseEntity
				.created(URI.create(
						"/api/admin/clinicas/" + clinica.idClinica()))
				.body(clinica);
	}

	// LISTAR CLÍNICAS
	@GetMapping
	public List<ClinicaResponse> listar(
			@RequestParam(required = false) Boolean ativo) {

		return clinicaService.listar(ativo);
	}

	// BUSCAR CLÍNICA POR ID
	@GetMapping("/{id}")
	public ClinicaResponse buscarPorId(
			@PathVariable Long id) {

		return clinicaService.buscarPorId(id);
	}

	// ATUALIZAR CLÍNICA
	@PutMapping("/{id}")
	public ClinicaResponse atualizar(
			@PathVariable Long id,
			@RequestBody @Valid ClinicaRequest dto) {

		return clinicaService.atualizar(id, dto);
	}

	// INATIVAR CLÍNICA
	@PatchMapping("/{id}/inativar")
	public ClinicaResponse inativar(
			@PathVariable Long id,
			@RequestBody @Valid InativarClinicaRequest dto) {

		return clinicaService.inativar(
				id,
				dto.motivo()
		);
	}

	// REATIVAR CLÍNICA
	@PatchMapping("/{id}/reativar")
	public ClinicaResponse reativar(
			@PathVariable Long id) {

		return clinicaService.reativar(id);
	}
}
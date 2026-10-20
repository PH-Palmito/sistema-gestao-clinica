package clinica.sistemaGestao.enfermagem.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import clinica.sistemaGestao.domain.entity.TipoOrientacaoEnfermagem;
import clinica.sistemaGestao.enfermagem.dto.OrientacaoEnfermagemAtualizacaoRequest;
import clinica.sistemaGestao.enfermagem.dto.OrientacaoEnfermagemRequest;
import clinica.sistemaGestao.enfermagem.dto.OrientacaoEnfermagemResponse;
import clinica.sistemaGestao.enfermagem.service.OrientacaoEnfermagemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/enfermagem/orientacoes")
@RequiredArgsConstructor
public class OrientacaoEnfermagemController {

	private final OrientacaoEnfermagemService service;

	// REGISTRAR ORIENTAÇÃO (profissional com COREN)
	@PostMapping
	public ResponseEntity<OrientacaoEnfermagemResponse> registrar(@RequestBody @Valid OrientacaoEnfermagemRequest dto) {

		OrientacaoEnfermagemResponse orientacao = service.registrar(dto);

		return ResponseEntity.created(URI.create("/api/enfermagem/orientacoes/" + orientacao.idOrientacaoEnfermagem()))
				.body(orientacao);
	}

	// LISTAR - ex.: /api/enfermagem/orientacoes?idPaciente=1&ativo=true&tipo=MEDICACAO
	@GetMapping
	public List<OrientacaoEnfermagemResponse> listar(@RequestParam(required = false) Long idPaciente,
			@RequestParam(required = false) Long idAtendimento,
			@RequestParam(required = false) TipoOrientacaoEnfermagem tipo,
			@RequestParam(required = false) Boolean ativo) {

		return service.listar(idPaciente, idAtendimento, tipo, ativo);
	}

	// BUSCAR POR ID
	@GetMapping("/{id}")
	public OrientacaoEnfermagemResponse buscarPorId(@PathVariable Long id) {

		return service.buscarPorId(id);
	}

	// ATUALIZAR (apenas quem registrou)
	@PutMapping("/{id}")
	public OrientacaoEnfermagemResponse atualizar(@PathVariable Long id,
			@RequestBody @Valid OrientacaoEnfermagemAtualizacaoRequest dto) {

		return service.atualizar(id, dto);
	}

	// INATIVAR (quem registrou ou administrador)
	@DeleteMapping("/{id}")
	public OrientacaoEnfermagemResponse inativar(@PathVariable Long id) {

		return service.inativar(id);
	}
}

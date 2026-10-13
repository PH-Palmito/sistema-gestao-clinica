package clinica.sistemaGestao.convenio.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.convenio.dtos.ConvenioRequest;
import clinica.sistemaGestao.convenio.dtos.ConvenioResponse;
import clinica.sistemaGestao.convenio.service.ConvenioService;

@RestController
@RequestMapping("/api/admin/convenios")
@RequiredArgsConstructor
public class ConvenioController {

	private final ConvenioService convenioService;

	@PostMapping
	public ResponseEntity<ConvenioResponse> cadastrar(@RequestBody @Valid ConvenioRequest dto) {
		ConvenioResponse convenio = convenioService.cadastrar(dto);
		return ResponseEntity.created(URI.create("/api/admin/convenios/" + convenio.idConvenio())).body(convenio);
	}

	@GetMapping
	public List<ConvenioResponse> listar(@RequestParam(required = false) Boolean ativo) {
		return convenioService.listar(ativo);
	}

	@GetMapping("/{id}")
	public ConvenioResponse buscarPorId(@PathVariable Long id) {
		return convenioService.buscarPorId(id);
	}

	@PutMapping("/{id}")
	public ConvenioResponse atualizar(@PathVariable Long id, @RequestBody @Valid ConvenioRequest dto) {
		return convenioService.atualizar(id, dto);
	}

	// exclusão lógica
	@DeleteMapping("/{id}")
	public ConvenioResponse inativar(@PathVariable Long id) {
		return convenioService.inativar(id);
	}

	@PatchMapping("/{id}/reativar")
	public ConvenioResponse reativar(@PathVariable Long id) {
		return convenioService.reativar(id);
	}
}

package clinica.sistemaGestao.setor.controller;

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
import clinica.sistemaGestao.setor.dtos.SetorRequest;
import clinica.sistemaGestao.setor.dtos.SetorResponse;
import clinica.sistemaGestao.setor.service.SetorService;

@RestController
@RequestMapping("/api/admin/setores")
@RequiredArgsConstructor
public class SetorController {

	private final SetorService setorService;

	@PostMapping
	public ResponseEntity<SetorResponse> criar(@RequestBody @Valid SetorRequest dto) {
		SetorResponse setor = setorService.criar(dto);
		return ResponseEntity.created(URI.create("/api/admin/setores/" + setor.idSetor())).body(setor);
	}

	@GetMapping
	public List<SetorResponse> listar(@RequestParam(required = false) Boolean ativo) {
		return setorService.listar(ativo);
	}

	@GetMapping("/{id}")
	public SetorResponse buscarPorId(@PathVariable Long id) {
		return setorService.buscarPorId(id);
	}

	@PutMapping("/{id}")
	public SetorResponse atualizar(@PathVariable Long id, @RequestBody @Valid SetorRequest dto) {
		return setorService.atualizar(id, dto);
	}

	// exclusão lógica
	@DeleteMapping("/{id}")
	public SetorResponse inativar(@PathVariable Long id) {
		return setorService.inativar(id);
	}

	@PatchMapping("/{id}/reativar")
	public SetorResponse reativar(@PathVariable Long id) {
		return setorService.reativar(id);
	}
}
